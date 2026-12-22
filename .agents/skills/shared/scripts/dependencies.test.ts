import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import { checkIntent, replay, replayRun } from './dependencies.ts'

const request = {
  acceptance: 'A caller can distinguish a missing value from zero.',
  capability: 'example.contract',
  intent: 'Make the requested value available.\nKeep its optionality.',
  kind: 'Dependency Intent',
  provider: 'api',
  requester: 'manager'
}
const root = {
  checkpoint: 'manager:authoring PQ-001',
  event: 'propose',
  id: 'DEP-001',
  parent: null,
  request
}
const child = {
  checkpoint: 'api:advice-answer TQ-001',
  event: 'propose',
  id: 'DEP-002',
  parent: root.id,
  request: { ...request, capability: 'example.storage', provider: 'db', requester: 'api' }
}
const event = <T extends object>(event: string, fields: T, id = root.id) => ({
  event,
  id,
  revision: 1,
  ...fields
})
const approve = event('approve', { pm: 'reply-1: go' })
const dispatch = event('dispatch', { delivery: 'api-delivery/one' })
const tickets = ['apps/api/docs/specifications/v1/example.md#SR-001'] as const
const spec = event('spec', { pm: 'reply-2: go', tickets })
const deliver = event('deliver', {
  evidence: 'api QA report 1',
  qa: 'QA Go',
  review: 'Review Go',
  tickets
})
const apiVersion = { pm: 'reply-3/api: minor', type: 'minor' }
const versionsApproved = event('approve-versions', {
  build: 'API and React post-QA build log 1',
  changeset: '.changeset/example-contract.md',
  versions: { '@powercoach/api': apiVersion }
})
const handoff = { ...deliver, changeset: versionsApproved.changeset }
const legacyResume = event('resume', {
  evidence: 'Observed the expected cases via the compiled consumer'
})
const working = [root, approve, dispatch]
const ready = [...working, spec, deliver]
const rework = event('rework', {
  evidence: 'An integration failed while using the public contract'
})

test('supplier verdicts resume the interrupted step immediately, including nested work', () => {
  const db = { tickets: ['packages/db/docs/specifications/example.md#SR-001'] }
  const pending = [
    ...working,
    child,
    { ...approve, id: child.id, pm: 'reply-3: confirmed' },
    { ...dispatch, delivery: 'db-delivery/two', id: child.id },
    { ...spec, id: child.id, ...db, pm: 'reply-4: ok' }
  ]
  assert.throws(() => replay([...pending, spec]), /DEP-002/)
  const receipt = { ...deliver, id: child.id, ...db }
  const state = replay([...pending, receipt, spec, deliver])
  assert.equal(state[0]?.state, 'resumed')
  assert.deepEqual(state[0]?.waitingFor, [])
  assert.equal(state[1]?.state, 'resumed')
  assert.equal(state[1]?.checkpoint, child.checkpoint)
  assert.equal(state[0]?.request.intent, request.intent)
  assert.equal(state[1]?.consumerEvidence, undefined)
  assert.throws(
    () => replay([...pending, receipt, spec, deliver], { ...rework, id: child.id }),
    /Reopen the requester/
  )
  const chain = replay([...pending, receipt, spec, deliver, rework], { ...rework, id: child.id })
  assert.deepEqual(chain[0]?.waitingFor, [child.id])

  const returned = [...pending, receipt, spec, { ...rework, id: child.id }]
  assert.deepEqual(replay(returned)[0]?.waitingFor, [child.id])
  assert.throws(() => replay([...returned, deliver]), /DEP-002/)
  assert.equal(replay([...returned, receipt, deliver])[0]?.state, 'resumed')
})

test('prior journals retain their approvals, historical pauses and consumer observations', () => {
  const paused = [...ready, event('block', { reason: 'Missing fixture' })]
  assert.throws(() => replay([...paused, legacyResume]))
  const history = [...paused, event('unblock', { evidence: 'Restored' }), legacyResume]
  const [restored] = replay(history)
  assert.equal(restored?.state, 'resumed')
  assert.equal(restored?.consumerEvidence, legacyResume.evidence)
  assert.equal(restored?.approval, spec.pm)
  assert.throws(() => replay([...history, legacyResume]))
  assert.equal(replay([...ready, rework, deliver, legacyResume])[0]?.state, 'resumed')
})

test('a concrete integration failure reopens the existing supplier with the same scope', () => {
  const [returned] = replay([...ready, rework])
  assert.equal(returned?.state, 'working')
  assert.equal(returned?.delivery, dispatch.delivery)
  assert.equal(returned?.consumerEvidence, rework.evidence)
  assert.equal(returned?.evidence, undefined)
  assert.throws(() => replay([...ready, { ...rework, evidence: ' ' }]))
  assert.throws(() => replay([...ready, rework, rework]))
  assert.throws(() => replay([...ready, { ...rework, revision: 2 }]))
  assert.throws(() => replay([...ready, rework, { ...deliver, qa: 'QA Ko' }]))
  const [fixed] = replay([...ready, rework, { ...deliver, evidence: 'Corrected public contract' }])
  assert.equal(fixed?.state, 'resumed')
  assert.equal(fixed?.consumerEvidence, undefined)
})

test('only a new proposal after feedback can receive a new approval', () => {
  const feedback = event('feedback', { pm: 'reply-0: Make the null case explicit' })
  const revise = event('revise', {
    request: { ...request, intent: 'Return null for a missing value.' }
  })
  assert.throws(() => replay([root, feedback, approve]))
  assert.throws(() => replay([root, feedback, revise, approve]), /revision/)
  assert.throws(() => replay([root, feedback, { ...revise, request }]))
  assert.throws(() =>
    replay([root, feedback, { ...revise, request: { ...request, intent: request.intent + ' ' } }])
  )
  assert.throws(() => replay([root, feedback, { ...revise, request: child.request }]))
  const [updated] = replay([root, feedback, revise, { ...approve, revision: 2 }])
  assert.equal(updated?.state, 'approved')
  assert.equal(updated?.request.intent, revise.request.intent)
  assert.throws(() => replay([root, approve, revise]))
})

test('a refusal returns to the PO and a withdrawal never counts as delivery', () => {
  const rejected = [root, event('reject', { pm: 'reply-1: Do not change this API' })]
  assert.throws(() => replay([...rejected, dispatch]))
  assert.throws(() => replay([...rejected, rework]))
  assert.throws(
    () => replay([...rejected, event('withdraw', { pm: 'reply-1: stop' })]),
    /Separate PM/
  )
  const revise = event('revise', {
    request: { ...request, intent: 'Extend an existing operation instead.' }
  })
  assert.throws(() => replay([...rejected, revise, { ...approve, revision: 2 }]), /Separate PM/)
  const withdrawn = [
    ...rejected,
    event('withdraw', { pm: 'reply-2: Remove the requirement from scope' })
  ]
  assert.equal(replay(withdrawn)[0]?.state, 'withdrawn')
  assert.throws(() => replay([...withdrawn, approve]))
})

test('interruption preserves the original checkpoint, decisions and pending handoff', () => {
  const paused = [...working, event('block', { reason: 'Missing fixture' })]
  assert.throws(() => replay([...paused, spec]))
  assert.throws(() => replay([...paused, child]))
  const [active] = replay([...paused, event('unblock', { evidence: 'Fixture restored' }), spec])
  assert.equal(active?.checkpoint, root.checkpoint)
  assert.equal(active?.delivery, dispatch.delivery)
  assert.equal(active?.state, 'working')
})

test('rejects repeated, out-of-order, unrelated and circular requests', () => {
  assert.throws(() => replay([root, root]))
  assert.throws(() => replay([root, { ...root, id: 'DEP-003' }]), /duplicate/i)
  assert.throws(() => replay([child]))
  assert.throws(() => replay([root, child]))
  assert.throws(() =>
    replay([...working, { ...child, request: { ...child.request, requester: 'ui' } }])
  )
  assert.throws(
    () => replay([...working, { ...child, request: { ...child.request, provider: 'manager' } }]),
    /cycle/i
  )
  assert.throws(() => replay([...working, child, event('withdraw', { pm: 'reply-5: stop' })]))
  assert.throws(() => replay([...working, dispatch]))
  assert.throws(() => replay([...ready, deliver]))
})

test('intent approval, specification, review, QA and supplier evidence remain required', () => {
  assert.throws(() => replay([root, dispatch]))
  assert.throws(() => replay([root, approve, event('withdraw', { pm: approve.pm })]), /Separate PM/)
  assert.throws(() => replay([root, event('approve', { pm: '  ' })]))
  assert.throws(() => replay([...working, { ...spec, pm: approve.pm }]))
  assert.throws(() => replay([...working, { ...spec, pm: 'reply-1: go again' }]))
  assert.throws(() => replay([...working, { ...spec, tickets: ['SR-001'] }]))
  assert.throws(() =>
    replay([...working, { ...spec, tickets: ['packages/db/docs/specifications/x.md#SR-001'] }])
  )
  assert.throws(() => replay([...working, deliver]))
  assert.throws(() => replay([...working, spec, legacyResume]))
  for (const invalid of [
    { review: 'Review Ko' },
    { qa: 'QA Ko' },
    { tickets: [] },
    { evidence: '' }
  ]) {
    assert.throws(() => replay([...working, spec, { ...deliver, ...invalid }]))
  }
  assert.throws(() => replay([...ready, event('resume', { evidence: '' })]))
  assert.throws(() => replay([...working, spec, rework]))
})

test('a nested request needs its own PM approval and supplier delivery', () => {
  const pending = [...working, child]
  assert.throws(() => replay([...pending, { ...approve, id: child.id }]), /Separate PM/)
  const approved = [...pending, { ...approve, id: child.id, pm: 'reply-1/item-2: go' }]
  assert.throws(() => replay([...approved, { ...dispatch, id: child.id }]), /Duplicate supplier/)
})

test('amendments invalidate older tickets and cannot replay an earlier approval', () => {
  const update = { ...spec, pm: 'reply-3: go', tickets: [tickets[0].replace('001', '002')] }
  const updated = [...working, spec, update]
  assert.throws(() => replay([...updated, spec]), /Separate PM/)
  assert.throws(() => replay([...updated, { ...spec, pm: 'reply-4: go' }]), /Superseded/)
  assert.throws(() => replay([...updated, deliver]), /Wrong supplier tickets/)
  assert.equal(replay([...updated, { ...deliver, tickets: update.tickets }])[0]?.state, 'resumed')
  const second = 'apps/api/docs/specifications/v1/other.md#SR-001'
  const linked = [...working, { ...spec, tickets: [...tickets, second] }]
  assert.throws(() => replay([...linked, update]), /Missing active spec/)
  assert.doesNotThrow(() =>
    replay([...linked, { ...update, tickets: [...update.tickets, second] }])
  )
})

test('Manager can wait on independent API and Design System requests in the same run', () => {
  const ui = {
    ...root,
    id: 'DEP-003',
    request: {
      ...request,
      intent: 'Present this state.\n\nPM Visual Assets\n- /tmp/asset with spaces.png',
      provider: 'ui'
    }
  }
  const uiTickets = ['packages/ui/docs/design-system/components/Example.md#SR-001']
  const state = replay([
    ...working,
    ui,
    { ...approve, id: ui.id, pm: 'turn-5: go' },
    { ...dispatch, delivery: 'ui-delivery/one', id: ui.id },
    { ...spec, id: ui.id, pm: 'turn-7: go', tickets: uiTickets },
    { ...deliver, evidence: 'UI verdicts and public example', id: ui.id, tickets: uiTickets }
  ])
  assert.equal(state[1]?.state, 'resumed')
  assert.equal(state[1]?.request.intent, ui.request.intent)
  assert.equal(state[0]?.state, 'working')
})

test('old and new UI names resolve to one capability without altering the source intent', () => {
  const prior = { ...root, request: { ...request, provider: 'design-system' } }
  const normalized = { ...request, provider: 'ui' }
  assert.deepEqual(replay([prior])[0]?.request, normalized)
  assert.equal(prior.request.provider, 'design-system')
  assert.throws(() => replay([prior], { ...root, id: child.id, request: normalized }), /Duplicate/)
  assert.throws(() => checkIntent({ ...normalized, requester: 'design-system' }))
})

test('all four areas can request or provide, with strict separation of roles', () => {
  for (const [requester, provider] of [
    ['ui', 'manager'],
    ['manager', 'ui'],
    ['db', 'api']
  ]) {
    assert.doesNotThrow(() => checkIntent({ ...request, provider, requester }))
  }
  for (const invalid of [
    { requester: 'other' },
    { provider: request.requester },
    { intent: '' },
    { acceptance: null },
    { pm: 'preapproved' },
    { kind: 'Specification Ready' }
  ]) {
    assert.throws(() => checkIntent({ ...request, ...invalid }))
  }
})

test('new deliveries require a fresh build and approved levels for the provider packages', () => {
  const pending = [...working, spec]
  assert.throws(() => replay(pending, deliver))
  assert.throws(() => replay(pending, handoff))
  assert.throws(() => replay(working, versionsApproved))
  for (const invalid of [
    { build: ' ' },
    { changeset: '.changeset/../README.md' },
    { changeset: '.changeset/README.md' },
    { versions: {} },
    { versions: { '@powercoach/ui': apiVersion } },
    { versions: { '@powercoach/api': { pm: 'reply-3: none', type: 'none' } } },
    { versions: { '@powercoach/api': { pm: spec.pm, type: 'patch' } } },
    { versions: { '@powercoach/api': apiVersion, '@powercoach/data-react': apiVersion } }
  ]) {
    assert.throws(() => replay(pending, { ...versionsApproved, ...invalid }))
  }
  const versions = {
    ...versionsApproved.versions,
    '@powercoach/data-react': { pm: 'reply-3/react: minor', type: 'minor' }
  }
  const accepted = { ...versionsApproved, versions }
  assert.equal(replay(pending, accepted)[0]?.state, 'versions-approved')
  assert.throws(() =>
    replay([...pending, accepted], { ...handoff, changeset: '.changeset/other.md' })
  )
  const [delivered] = replay([...pending, accepted], handoff)
  const reopened = [...pending, accepted, handoff, rework]
  const update = { ...versionsApproved, build: 'API and React post-QA build log 2' }
  assert.throws(() => replay(reopened, update), /previously approved/)
  const revised = {
    ...update.versions,
    '@powercoach/data-react': { pm: 'reply-4: retrait validé', type: null }
  }
  assert.deepEqual(replay(reopened, { ...update, versions: revised })[0]?.versions, update.versions)
  assert.deepEqual(delivered?.versions, versions)
  assert.equal(delivered?.changeset, handoff.changeset)
  assert.equal(delivered?.state, 'resumed')
})

test('a nested provider cannot release the parent or share its note', () => {
  const dbTickets = ['packages/db/docs/specifications/example.md#SR-001']
  const pending = [
    ...working,
    spec,
    child,
    { ...approve, id: child.id, pm: 'turn-4: go' },
    { ...dispatch, delivery: 'db-delivery/child', id: child.id },
    { ...spec, id: child.id, pm: 'turn-5: go', tickets: dbTickets },
    {
      ...versionsApproved,
      build: 'DB and TypeBox log',
      id: child.id,
      versions: { '@powercoach/data-typebox': { pm: 'turn-6: patch', type: 'patch' } }
    }
  ]
  assert.throws(() => replay(pending, versionsApproved), /Awaiting dependency/)
  const delivered = [...pending, { ...handoff, id: child.id, tickets: dbTickets }]
  assert.throws(() => replay(delivered, versionsApproved), /already assigned/)
  const changeset = '.changeset/second-contract.md'
  const state = replay([...delivered, { ...versionsApproved, changeset }], {
    ...handoff,
    changeset
  })
  assert.deepEqual(
    state.map((need) => need.state),
    ['resumed', 'resumed']
  )
})

test('a correction rebuilds and keeps unchanged version decisions for the same dependency', () => {
  const reopened = [...working, spec, versionsApproved, handoff, rework]
  assert.throws(() => replay(reopened, versionsApproved))
  const rebuilt = { ...versionsApproved, build: 'API and React post-QA build log 2' }
  assert.equal(replay([...reopened, rebuilt], handoff)[0]?.state, 'resumed')
  assert.throws(() => replay([...reopened, rebuilt, handoff, rework], versionsApproved))
  assert.throws(() => replay(reopened, { ...rebuilt, changeset: '.changeset/unrelated.md' }))
  const changed = { '@powercoach/api': { ...apiVersion, type: 'major' } }
  assert.throws(() => replay(reopened, { ...rebuilt, versions: changed }))
  changed['@powercoach/api'].pm = 'reply-4: major'
  assert.deepEqual(replay(reopened, { ...rebuilt, versions: changed })[0]?.versions, changed)
})

const manager = {
  area: 'manager',
  build: 'manager build 1',
  changeset: '.changeset/navigate-with-rails.md',
  event: 'approve-versions',
  id: 'root',
  qa: 'QA Go',
  review: 'Review Go',
  tickets: ['apps/manager/docs/specs/Home.md#SR-002'],
  versions: { '@powercoach/manager': { pm: 'reply-4/manager: minor', type: 'minor' } }
}
const complete = { changeset: manager.changeset, event: 'complete', id: 'root' }

test('a shared supplier survives withdrawal of its original requester without reviving it', () => {
  const dbTickets = ['packages/db/docs/specifications/membership.md#SR-001']
  const dbApproval = {
    ...versionsApproved,
    build: 'db/build-1',
    changeset: '.changeset/db-membership.md',
    id: child.id,
    versions: { '@powercoach/db': { pm: 'db-version: minor', type: 'minor' } }
  }
  const dbReceipt = {
    ...handoff,
    changeset: dbApproval.changeset,
    id: child.id,
    tickets: dbTickets
  }
  const supplied = [
    ...working,
    child,
    { ...approve, id: child.id, pm: 'db-intent: oui' },
    { ...dispatch, delivery: 'db-delivery/child', id: child.id },
    { ...spec, id: child.id, pm: 'db-spec: oui', tickets: dbTickets },
    dbApproval,
    dbReceipt
  ]
  const withdrawn = [...supplied, event('withdraw', { pm: 'cancel-api: oui' })]
  const defect = { ...rework, evidence: 'Consumer checkpoint and reproduction', id: child.id }
  const retry = { ...defect, consumer: 'root' }
  assert.throws(() => replay(supplied, retry))
  assert.throws(() => replay(withdrawn, defect))
  assert.throws(() => replay(withdrawn, { ...retry, evidence: ' ' }))
  assert.throws(() => replay(withdrawn, { ...retry, consumer: root.id }))
  assert.throws(() => replay(withdrawn, { ...retry, consumer: 'DEP-999' }))
  const reopened = [...withdrawn, manager, complete, retry]
  const state = replayRun(reopened)
  assert.equal(state.root?.state, 'working')
  assert.equal(state.dependencies[0]?.state, 'withdrawn')
  assert.deepEqual(state.dependencies[0]?.waitingFor, [])
  assert.equal(state.dependencies[1]?.state, 'working')
  assert.equal(state.dependencies[1]?.parent, root.id)
  assert.deepEqual(state.dependencies[1]?.tickets, dbTickets)
  assert.equal(state.dependencies[1]?.approval, 'db-spec: oui')
  assert.throws(() => replayRun(reopened, complete), /Awaiting dependency/)
  assert.throws(() => replay(reopened, dbApproval), /Rebuild/)
  const rebuild = { ...dbApproval, build: 'db/build-2' }
  const repaired = [...reopened, rebuild, dbReceipt, { ...manager, build: 'manager build 2' }]
  assert.equal(replayRun(repaired, complete).root?.state, 'completed')

  const ui = { ...root, id: 'DEP-003', request: { ...request, provider: 'ui' } }
  const active = [
    ...withdrawn,
    ui,
    { ...approve, id: ui.id, pm: 'ui-intent: oui' },
    { ...dispatch, delivery: 'ui-delivery/one', id: ui.id }
  ]
  const shared = [...active, { ...retry, consumer: ui.id }]
  assert.deepEqual(replay(shared)[2]?.waitingFor, [child.id])
  assert.throws(() => replay(shared, { ...versionsApproved, id: ui.id }), /Awaiting dependency/)
  assert.throws(
    () =>
      replay(shared, {
        ...child,
        id: 'DEP-004',
        parent: child.id,
        request: { ...request, capability: 'other', provider: 'ui', requester: 'db' }
      }),
    /cycle/
  )
  const drift = [...shared, rebuild, defect]
  assert.deepEqual(replay(drift)[2]?.waitingFor, [child.id])
  assert.throws(() => replay([...shared, rebuild], retry))
  const corrected = [...drift, { ...rebuild, build: 'db/build-3' }, dbReceipt]
  assert.deepEqual(replay(corrected)[2]?.waitingFor, [])
  assert.equal(replay(corrected)[1]?.consumer, undefined)
})

test('reopening a nested supplier checks the current consumer chain for cycles', () => {
  const ui = {
    ...root,
    id: 'DEP-003',
    parent: child.id,
    request: { ...request, provider: 'ui', requester: 'db' }
  }
  const consumer = {
    ...root,
    id: 'DEP-004',
    request: { ...request, capability: 'example.other', provider: 'ui' }
  }
  const uiTickets = ['packages/ui/docs/design-system/components/Example.md#SR-001']
  const dbTickets = ['packages/db/docs/specifications/membership.md#SR-001']
  const reassigned = [
    ...working,
    child,
    { ...approve, id: child.id, pm: 'db-intent: oui' },
    { ...dispatch, delivery: 'db-delivery/child', id: child.id },
    ui,
    { ...approve, id: ui.id, pm: 'ui-intent: oui' },
    { ...dispatch, delivery: 'ui-delivery/nested', id: ui.id },
    { ...spec, id: ui.id, pm: 'ui-spec: oui', tickets: uiTickets },
    { ...deliver, id: ui.id, tickets: uiTickets },
    { ...spec, id: child.id, pm: 'db-spec: oui', tickets: dbTickets },
    { ...deliver, id: child.id, tickets: dbTickets },
    event('withdraw', { pm: 'cancel-api: oui' }),
    consumer,
    { ...approve, id: consumer.id, pm: 'consumer-intent: oui' },
    { ...dispatch, delivery: 'ui-delivery/consumer', id: consumer.id },
    { ...rework, consumer: consumer.id, id: child.id }
  ]
  assert.deepEqual(replay(reassigned)[3]?.waitingFor, [child.id])
  assert.throws(() => replay(reassigned, { ...rework, id: ui.id }), /Dependency cycle at DEP-004/)
})

test('removing the final package requires a scope decision instead of an empty note', () => {
  const undo = {
    ...manager,
    build: 'manager build 2',
    versions: { '@powercoach/manager': { pm: 'remove: oui', type: null } }
  }
  assert.throws(() => replayRun([manager], undo), /last package/)
})

test('a changed supplier candidate after version approval must be rebuilt before release', () => {
  const approved = [...working, spec, versionsApproved]
  const drift = { ...rework, evidence: 'Reviewed output changed before the note was verified' }
  assert.throws(() => replay(approved, { ...drift, evidence: '' }))
  const reopened = [...approved, drift]
  const [supplier] = replay(reopened)
  assert.equal(supplier?.state, 'working')
  assert.equal(supplier?.changeset, versionsApproved.changeset)
  assert.throws(() => replay(reopened, handoff))
  assert.throws(() => replayRun(reopened, manager), /Awaiting dependency/)
  assert.throws(() => replay(reopened, versionsApproved), /Rebuild/)
  const rebuilt = { ...versionsApproved, build: 'API and React post-QA build log 2' }
  const done = replayRun([...reopened, rebuilt, handoff, manager], complete)
  assert.equal(done.dependencies[0]?.state, 'resumed')
  assert.equal(done.root?.state, 'completed')
})

test('the host retains the Manager root when an approved UI request is delivered', () => {
  const ui = { ...root, request: { ...request, provider: 'ui' } }
  const uiTickets = ['packages/ui/docs/design-system/components/Field.md#SR-001']
  const changeset = '.changeset/field.md'
  const pending = [
    ui,
    approve,
    { ...dispatch, delivery: 'ui-delivery/one' },
    { ...spec, tickets: uiTickets },
    {
      ...versionsApproved,
      build: 'UI build 1',
      changeset,
      versions: { '@powercoach/ui': { pm: 'reply-3/ui: patch', type: 'patch' } }
    }
  ]
  assert.throws(() => replayRun(pending, manager), /Awaiting dependency/)
  const supplied = { ...handoff, changeset, evidence: 'UI QA report', tickets: uiTickets }
  const state = replayRun([...pending, supplied, manager], complete)
  assert.equal(state.root?.area, 'manager')
  assert.equal(state.root?.state, 'completed')
  assert.equal(state.dependencies[0]?.delivery, 'ui-delivery/one')
  assert.equal(state.dependencies[0]?.changeset, changeset)
})

test('each root area can approve one note for its own packages without any dependency', () => {
  for (const [area, path, names] of [
    ['manager', 'apps/manager/docs/specs/Home.md', ['manager']],
    ['ui', 'packages/ui/docs/design-system/components/Rails.md', ['ui']],
    ['api', 'apps/api/docs/specifications/v1/example.md', ['api', 'data-react']],
    ['db', 'packages/db/docs/specifications/example.md', ['db', 'data-typebox']]
  ] as const) {
    const versions = Object.fromEntries(
      names.map((name) => [
        '@powercoach/' + name,
        { pm: 'reply-1/' + name + ': patch', type: 'patch' }
      ])
    )
    const approval = { ...manager, area, tickets: [path + '#SR-001'], versions }
    const pending = replayRun([], approval)
    assert.deepEqual(pending.dependencies, [])
    assert.equal(pending.root?.state, 'versions-approved')
    assert.deepEqual(pending.root?.versions, versions)
    assert.equal(replayRun([approval], complete).root?.state, 'completed')
  }
})

test('new approvals require the same spec paths as the owning area, even for one linked member', () => {
  const wrongApi = 'apps/api/docs/specifications/coach.md#SR-001'
  assert.throws(() => replay(working, { ...spec, tickets: [...tickets, wrongApi] }), /ticket/)
  const historical = { ...spec, tickets: [wrongApi] }
  assert.deepEqual(replay([...working, historical])[0]?.tickets, historical.tickets)
  const transverse = 'apps/api/docs/specifications/transverse/client.md#SR-001'
  assert.doesNotThrow(() => replay(working, { ...spec, tickets: [...tickets, transverse] }))
})

test('the root rejects out-of-contract API, DB and UI spec paths before version approval', () => {
  for (const [area, path] of [
    ['api', 'apps/api/docs/specifications/v0/example.md'],
    ['db', 'packages/db/docs/specifications/transverse.md'],
    ['ui', 'packages/ui/docs/design-system/components/sub/Button.md']
  ]) {
    const versions = { ['@powercoach/' + area]: apiVersion }
    const approval = { ...manager, area, tickets: [path + '#SR-001'], versions }
    assert.throws(() => replayRun([], approval), /ticket/)
    assert.equal(replayRun([approval], complete).root?.state, 'completed')
  }
})

test('a root waits for its suppliers and needs separate evidence, choices and a note', () => {
  const pending = [...working, spec, versionsApproved]
  assert.throws(() => replayRun(pending, manager), /Awaiting dependency/)
  const supplied = [...pending, handoff]
  for (const invalid of [
    {
      area: 'api',
      tickets,
      versions: { '@powercoach/api': { pm: 'reply-4: minor', type: 'minor' } }
    },
    { tickets },
    { tickets: [] },
    { review: 'Review Ko' },
    { qa: 'QA Ko' },
    { build: versionsApproved.build },
    { changeset: handoff.changeset },
    { versions: {} },
    { versions: versionsApproved.versions },
    { versions: { '@powercoach/manager': apiVersion } }
  ]) {
    assert.throws(() => replayRun(supplied, { ...manager, ...invalid }))
  }
  assert.throws(() => replayRun(supplied, complete))
  const approved = [...supplied, manager]
  assert.throws(() => replayRun(approved, { ...complete, changeset: handoff.changeset }))
  const state = replayRun(approved, complete)
  assert.equal(state.dependencies[0]?.changeset, handoff.changeset)
  assert.equal(state.root?.changeset, manager.changeset)
  assert.throws(() => replayRun([...approved, complete], complete))
})

test('correcting a root reuses its note and requires a fresh build after supplier rework', () => {
  const before = [...working, spec, versionsApproved, handoff, manager, complete]
  const revised = { ...manager, build: 'manager build 2' }
  assert.throws(() => replayRun(before, manager))
  assert.throws(() => replayRun(before, { ...revised, changeset: '.changeset/new.md' }))
  const promoted = {
    '@powercoach/manager': { ...manager.versions['@powercoach/manager'], type: 'major' }
  }
  assert.throws(() => replayRun(before, { ...revised, versions: promoted }), /Separate PM/)
  const reopened = [...before, rework, { ...versionsApproved, build: 'api rebuild' }, handoff]
  assert.throws(() => replayRun(reopened, complete))
  const updated = replayRun([...reopened, revised], complete)
  assert.equal(updated.root?.state, 'completed')
  assert.deepEqual(updated.root?.versions, manager.versions)
})

test('CLI validates before persisting, replays a run and recovers after a failed command', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'delivery-'))
  t.after(() => rmSync(cwd, { force: true, recursive: true }))
  function run(args: string[], input?: unknown) {
    return spawnSync(process.execPath, [join(import.meta.dirname, 'dependencies.ts'), ...args], {
      cwd,
      encoding: 'utf8',
      input: JSON.stringify(input)
    })
  }
  assert.equal(run(['check'], request).status, 0)
  assert.notEqual(run(['check'], root).status, 0)
  assert.notEqual(run(['record', '../invalid'], root).status, 0)
  assert.equal(run(['record', 'example'], root).status, 0)
  assert.notEqual(run(['record', 'example'], dispatch).status, 0)
  assert.equal(run(['record', 'example'], approve).status, 0)
  const status = run(['status', 'example'])
  assert.equal(status.status, 0)
  assert.deepEqual(JSON.parse(status.stdout), replay([root, approve]))
  for (const step of [dispatch, spec]) {
    assert.equal(run(['record', 'example'], step).status, 0)
  }
  const note = join(cwd, handoff.changeset)
  mkdirSync(join(cwd, '.changeset'))
  writeFileSync(note, 'Unrelated note')
  assert.notEqual(run(['record', 'example'], versionsApproved).status, 0)
  rmSync(note)
  assert.equal(run(['record', 'example'], versionsApproved).status, 0)
  assert.notEqual(run(['record', 'example'], handoff).status, 0)
  writeFileSync(note, '---\n"@powercoach/api": major\n---\n\nContrat public.\n')
  assert.notEqual(run(['record', 'example'], handoff).status, 0)
  writeFileSync(note, '---\n"@powercoach/api": minor\n---\n\nContrat public.\n')
  assert.equal(run(['record', 'example'], handoff).status, 0)
  rmSync(note)
  assert.notEqual(run(['record', 'example'], legacyResume).status, 0)
  assert.deepEqual(
    JSON.parse(run(['status', 'example']).stdout),
    replay([...working, spec, versionsApproved, handoff])
  )
  const rootNote = join(cwd, manager.changeset)
  writeFileSync(rootNote, 'Unrelated note')
  assert.notEqual(run(['record', 'example'], manager).status, 0)
  rmSync(rootNote)
  assert.equal(run(['record', 'example'], manager).status, 0)
  assert.notEqual(run(['record', 'example'], complete).status, 0)
  writeFileSync(rootNote, '---\n"@powercoach/manager": patch\n---\n\nNavigation.\n')
  assert.notEqual(run(['record', 'example'], complete).status, 0)
  writeFileSync(rootNote, '---\n"@powercoach/manager": minor\n---\n\nNavigation.\n')
  assert.equal(run(['record', 'example'], complete).status, 0)
  rmSync(rootNote)
  assert.equal(JSON.parse(run(['status', 'example']).stdout).root.state, 'completed')
})
