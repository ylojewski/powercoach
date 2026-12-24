import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test, type TestContext } from 'node:test'
import { fileURLToPath } from 'node:url'

import { validateRequest, validateResult } from './validate.ts'

const ticket = {
  from: 1,
  id: 'SR-002',
  nonScope: 'Client visibility',
  reason: 'Preserve assignments.',
  scope: 'Keep the original membership. Lines 14-18.',
  spec: 'packages/db/docs/specifications/membership.md',
  to: 2
}
const intent = { kind: 'PM Intent', text: 'Keep assignment history.' }
const proposal = {
  id: 'PQ-001',
  kind: 'Product Questions',
  proposal: ticket,
  text: 'Approve revision 2?'
}
const answer = { approved: true, id: 'PQ-001', kind: 'PM Answers', text: 'Approve revision 2.' }
const spec = { approval: answer.text, kind: 'Specification Ready', ticket }
const path = 'packages/db/test/history.test.ts'
const testReady = {
  contracts: ['UC-001'],
  evidence: 'Red: lost one member in upgrade.',
  impact: 'Membership upgrades',
  kind: 'Test Ready',
  tests: [path],
  ticket
}
const implementation = {
  evidence: 'Membership suite passed.',
  kind: 'Implementation Ready',
  target: 'packages/db/src/lib/schema',
  tests: [path],
  ticket
}
const review = {
  evidence: 'Inspected upgrade and clean SQL.',
  kind: 'Review Go',
  target: implementation.target,
  ticket
}
const qa = { evidence: 'Verified original member ID on upgrade.', kind: 'QA Go', ticket }
const po = { inputs: [intent, proposal, answer], mode: 'authoring', role: 'db-po' as const }
const tdd = { inputs: [spec], mode: 'test', role: 'db-tdd' as const }
const dev = { inputs: [testReady], mode: 'implementation', role: 'db-dev' as const }
const sourceReview = {
  inputs: [testReady, implementation],
  mode: 'source-review',
  role: 'db-review' as const
}
const verification = { inputs: [implementation, review], mode: 'qa', role: 'db-qa' as const }

test('a spec decision is distinct from the original intent and must match its exact ticket', () => {
  validateResult(po, spec)
  assert.throws(() => validateResult({ ...po, inputs: [intent] }, spec))
  assert.throws(() =>
    validateResult({ ...po, inputs: [intent, proposal, { ...answer, approved: false }] }, spec)
  )
  assert.throws(() =>
    validateResult(po, { ...spec, ticket: { ...ticket, scope: 'Delete history.' } })
  )
  assert.throws(() => validateResult(po, { ...spec, ticket: { ...ticket, from: 0 } }))
  assert.throws(() =>
    validateResult(po, {
      ...spec,
      ticket: { ...ticket, spec: 'apps/api/docs/specifications/v1/example.md' }
    })
  )
  assert.throws(() => validateResult({ ...po, assets: ['/a'] }, spec))
})

test('DB tickets fit the journal’s three-digit revision ID', () => {
  function approve(to: number) {
    const next = { ...ticket, from: to - 1, id: 'SR-' + String(to).padStart(3, '0'), to }
    validateResult(
      { ...po, inputs: [intent, { ...proposal, proposal: next }, answer] },
      {
        ...spec,
        ticket: next
      }
    )
  }
  approve(1)
  approve(999)
  assert.throws(() => approve(1000), /SR/)
})

const feedback = {
  correction: 'Preserve ID.',
  file: path,
  id: 'TF-001',
  kind: 'Test Feedback',
  reproduction: 'Seed then upgrade.',
  rule: 'UC-001',
  ticket
}
const keep = {
  ...testReady,
  decision: 'keep',
  feedbackId: feedback.id,
  reason: 'The specified ID is present.'
}

test('only a real Test Feedback can create a decision and keep preserves the test list', () => {
  const ruling = {
    decision: 'keep',
    id: feedback.id,
    kind: 'Feedback Ruling',
    reason: 'The existing assertion is correct.',
    ticket
  }
  const changed = { ...keep, tests: ['packages/db/test/other.test.ts'] }
  for (const inputs of [
    [testReady, feedback],
    [keep, feedback, ruling]
  ]) {
    validateResult({ ...tdd, inputs }, keep)
    assert.throws(() => validateResult({ ...tdd, inputs }, changed), /test list/i)
  }
  validateResult({ ...tdd, inputs: [testReady, feedback] }, { ...changed, decision: 'corrected' })
  assert.throws(() => validateResult(tdd, keep), /feedback/i)
  const correction = { ...tdd, inputs: [keep, failure] }
  const retained = { ...keep, addresses: ['QA-001'] }
  validateResult(correction, retained)
  validateResult(correction, { ...testReady, addresses: ['QA-001'] })
  assert.throws(() => validateResult(correction, { ...retained, feedbackId: 'TF-002' }))
  assert.throws(() => validateResult(correction, { ...retained, decision: 'corrected' }))
})

test('a DB ruling requires a prior TDD decision on the disputed ID', () => {
  const ruling = {
    decision: 'correct',
    id: feedback.id,
    kind: 'Feedback Ruling',
    reason: 'Correct the missing coverage.',
    ticket
  }
  const corrected = { ...keep, decision: 'corrected' }
  const resolve = (previous: typeof testReady) =>
    validateResult({ ...tdd, inputs: [previous, feedback, ruling] }, corrected)
  resolve(keep)
  assert.throws(() => resolve(testReady), /TDD decision/)
  const unrelated = { ...keep, feedbackId: 'TF-002' }
  assert.throws(() => resolve(unrelated), /TDD decision/)
})

test('implementation, independent source review and QA carry the same revision and tests', () => {
  validateResult(tdd, testReady)
  validateResult(dev, implementation)
  validateResult(sourceReview, review)
  validateResult(verification, qa)
  assert.throws(() => validateResult({ ...verification, inputs: [implementation] }, qa))
  assert.throws(() => validateResult(verification, { ...qa, evidence: '' }))
  assert.throws(() =>
    validateResult(
      { ...verification, inputs: [implementation, { ...review, target: 'packages/data-typebox' }] },
      qa
    )
  )
  assert.throws(() => validateResult(sourceReview, qa))
  assert.throws(() =>
    validateResult(dev, { ...implementation, tests: ['packages/db/test/replacement.test.ts'] })
  )
  assert.throws(() =>
    validateResult(tdd, { ...testReady, tests: ['packages/data-react/test/use.test.ts'] })
  )
  assert.throws(() =>
    validateResult(tdd, { ...testReady, tests: ['packages/db/../data-typebox/test/use.test.ts'] })
  )
  assert.throws(() =>
    validateResult(tdd, { ...testReady, tests: ['packages/db/test/fixtures/env.ts'] })
  )
})

test('the reviewer assigns a test defect to TDD and cannot give source approval during arbitration', () => {
  const finding = {
    correction: 'Add member.',
    file: path + ':2',
    id: 'CR-001',
    observed: 'No populated upgrade.',
    owner: 'db-tdd',
    rule: 'UC-001'
  }
  validateResult(sourceReview, { findings: [finding], kind: 'Review Ko', ticket })
  assert.throws(() =>
    validateResult(sourceReview, {
      findings: [{ ...finding, owner: 'db-dev' }],
      kind: 'Review Ko',
      ticket
    })
  )
  validateResult(dev, feedback)
  validateResult({ ...tdd, inputs: [testReady, feedback] }, keep)
  const interrupted = { ...tdd, inputs: [testReady, feedback, failure] }
  validateResult(interrupted, { ...keep, addresses: ['QA-001'] })
  assert.throws(() => validateResult(interrupted, keep))
  assert.throws(() => validateResult(tdd, { ...keep, decision: 'invalid' }))
  assert.throws(() =>
    validateRequest({ ...sourceReview, inputs: [{ ...keep, reason: '' }, implementation] })
  )
  const arbitration = { ...sourceReview, inputs: [keep, feedback] }
  const ruling = {
    decision: 'correct',
    id: feedback.id,
    kind: 'Feedback Ruling',
    reason: 'Spec requires original ID.',
    ticket
  }
  validateResult(arbitration, ruling)
  assert.throws(() => validateResult(arbitration, review))
  assert.throws(() => validateResult({ ...tdd, inputs: [keep, feedback, ruling] }, keep))
})

function typeboxWorkspace(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'db-artifacts-'))
  t.after(() => rmSync(root, { force: true, recursive: true }))
  const cli = fileURLToPath(new URL('./validate.ts', import.meta.url))
  mkdirSync(join(root, 'packages/data-typebox/scripts'), { recursive: true })
  mkdirSync(join(root, 'packages/data-typebox/test'), { recursive: true })
  const save = (name: string, value: unknown) =>
    writeFileSync(join(root, name), JSON.stringify(value))
  function run(...args: string[]) {
    const { status, stderr } = spawnSync(process.execPath, [cli, ...args], {
      cwd: root,
      encoding: 'utf8'
    })
    if (status !== 0) throw new Error(stderr)
  }
  return { run, save }
}

test('a domain ticket cannot add TypeBox tests or fixtures outside the generator directories', (t) => {
  const { run, save } = typeboxWorkspace(t)
  const suite = 'packages/data-typebox/test/feature.test.ts'
  const fixture = 'packages/data-typebox/test/fixture.ts'
  save('request', tdd)
  run('dispatch', 'request', 'before')
  save('result', { ...testReady, tests: [path, suite, fixture] })
  save(suite, 'new suite')
  save(fixture, 'new fixture')
  assert.throws(() => run('receive', 'request', 'result', 'before'), (error: Error) => {
    assert.match(error.message, /Test integrity violation/)
    assert.ok(error.message.includes(suite))
    assert.ok(error.message.includes(fixture))
    return true
  })
})

test('private snapshots enforce generic grants, reporting and Dev integrity even on blockers', (t) => {
  const { run, save } = typeboxWorkspace(t)
  const generic = 'packages/data-typebox/scripts/generate.test.ts'
  assert.throws(() => validateRequest({ ...tdd, grants: [generic] }))
  const cross = { ...ticket, spec: 'packages/db/docs/specifications/transverse/generation.md' }
  save('tdd', { ...tdd, grants: [generic], inputs: [{ ...spec, ticket: cross }] })
  run('dispatch', 'tdd', 'before-tdd')
  save(generic, 'new suite')
  save('ready', { ...testReady, ticket: cross })
  assert.throws(() => run('receive', 'tdd', 'ready', 'before-tdd'), /Unreported generic change/)
  save('ready', { ...testReady, tests: [generic], ticket: cross })
  run('receive', 'tdd', 'ready', 'before-tdd')
  save('dev', dev)
  run('dispatch', 'dev', 'before-dev')
  save(generic, 'skipped suite')
  save('ko', { kind: 'Blocked', reason: 'Missing dependency', resume: 'Install package.' })
  assert.throws(() => run('receive', 'dev', 'ko', 'before-dev'), /integrity violation/)
  assert.throws(() => run('receive', 'dev', 'ko', 'before-tdd'), /different db-dev request/)
})

const original = { ...ticket, from: 0, id: 'SR-001', to: 1 }
const question = {
  id: 'SQ-001',
  kind: 'Spec Questions',
  text: 'Preserve former links too?',
  ticket: original
}
const decision = {
  accepted: true,
  id: question.id,
  kind: 'PM Decision',
  text: 'Yes, preserve them.'
}
const failure = {
  findings: [
    {
      correction: 'Restore the former link.',
      evidence: 'Upgrade log',
      expected: 'Both members',
      id: 'QA-001',
      observed: 'One member'
    }
  ],
  kind: 'QA Ko',
  ticket
}

test('rejection resumes the same QA and cannot authorize a new revision', () => {
  const no = { ...decision, accepted: false, text: 'Keep the current contract.' }
  const pair = [{ ...question, ticket }, no]
  validateResult({ ...verification, inputs: [implementation, review, ...pair] }, qa)
  assert.throws(() =>
    validateRequest({ ...verification, inputs: [implementation, review, question, no] })
  )
  assert.throws(() =>
    validateRequest({
      ...verification,
      inputs: [implementation, review, { ...question, ticket }, decision]
    })
  )
  assert.throws(() => validateRequest({ ...po, inputs: [...po.inputs, question, no] }))
  assert.throws(() =>
    validateRequest({
      ...po,
      inputs: [...po.inputs, question, { ...decision, accepted: undefined }]
    })
  )
})

test('an accepted amendment carries the original SQ and open QA Ko through a separate approval to QA', () => {
  const previous = { ...failure, ticket: original }
  const revision = { ...po, inputs: [...po.inputs, question, decision, previous] }
  const addresses = [question.id, 'QA-001']
  const revised = { ...spec, addresses }
  validateResult(revision, revised)
  assert.throws(() => validateResult(revision, spec))
  const ready = { ...testReady, addresses }
  const built = { ...implementation, addresses }
  const checked = { ...review, addresses }
  validateResult({ ...tdd, inputs: [revised] }, ready)
  validateResult({ ...dev, inputs: [ready] }, built)
  validateResult({ ...sourceReview, inputs: [ready, built] }, checked)
  const resume = { ...verification, inputs: [built, checked, question, decision, previous] }
  validateResult(resume, { ...qa, addresses })
  assert.throws(() =>
    validateRequest({
      ...resume,
      inputs: [
        built,
        checked,
        question,
        decision,
        { ...previous, ticket: { ...original, reason: 'Edited' } }
      ]
    })
  )
  for (const bad of [
    original,
    { ...ticket, spec: 'packages/db/docs/specifications/unrelated.md' },
    { ...ticket, from: 2, id: 'SR-003', to: 3 }
  ]) {
    assert.throws(() =>
      validateRequest({
        ...po,
        inputs: [intent, question, decision, { ...proposal, proposal: bad }, answer]
      })
    )
    assert.throws(() =>
      validateRequest({
        ...resume,
        inputs: [{ ...built, ticket: bad }, { ...checked, ticket: bad }, question, decision]
      })
    )
  }
})

test('the same DB observation retains its ID on another QA or Review pass', () => {
  const addresses = ['QA-001']
  const qaRetry = {
    ...verification,
    inputs: [{ ...implementation, addresses }, { ...review, addresses }, failure]
  }
  validateResult(qaRetry, failure)
  const finding = failure.findings[0]
  assert(finding)
  validateResult(qaRetry, { ...failure, findings: [{ ...finding, correction: 'Restore both.' }] })
  validateResult(qaRetry, {
    ...failure,
    findings: [{ ...finding, id: 'QA-002', observed: 'No members' }]
  })
  assert.throws(
    () => validateResult(qaRetry, { ...failure, findings: [{ ...finding, id: 'QA-002' }] }),
    /retain its ID/
  )
  const item = {
    correction: 'Check the existing membership.',
    file: implementation.target + '/athletes.ts:2',
    id: 'CR-001',
    observed: 'Link was removed.',
    owner: 'db-dev',
    rule: 'UC-001'
  }
  const cr = { findings: [item], kind: 'Review Ko', ticket }
  const reviewRetry = {
    ...sourceReview,
    inputs: [testReady, { ...implementation, addresses: [item.id] }, cr]
  }
  validateResult(reviewRetry, cr)
  assert.throws(
    () => validateResult(reviewRetry, { ...cr, findings: [{ ...item, id: 'CR-002' }] }),
    /retain its ID/
  )
})

test('nested corrections reject missing, invented, stale or misassigned IDs', () => {
  const cr = {
    correction: 'Check former link.',
    file: path + ':2',
    id: 'CR-001',
    observed: 'Missing coverage.',
    owner: 'db-tdd',
    rule: 'UC-001'
  }
  const fix = { findings: [cr], kind: 'Review Ko', ticket }
  const production = {
    ...cr,
    file: 'packages/db/src/lib/schema/athletes.ts:2',
    id: 'CR-002',
    owner: 'db-dev'
  }
  const all = { ...fix, findings: [cr, production] }
  const repeat = { ...tdd, inputs: [testReady, fix, failure] }
  const ready = { ...testReady, addresses: ['CR-001', 'QA-001'] }
  const addresses = [...ready.addresses, 'CR-002']
  const build = { ...dev, inputs: [ready, all, failure] }
  const built = { ...implementation, addresses }
  const check = { ...sourceReview, inputs: [ready, built, all, failure] }
  const checked = { ...review, addresses }
  const verify = { ...verification, inputs: [built, checked, failure] }
  validateResult(repeat, ready)
  validateResult(build, built)
  validateResult(check, checked)
  validateResult(verify, { ...qa, addresses })
  assert.throws(() => validateResult(repeat, testReady))
  assert.throws(() => validateRequest({ ...tdd, inputs: [testReady, all] }))
  assert.throws(() => validateRequest({ ...dev, inputs: [testReady, fix, failure] }))
  assert.throws(() => validateResult(build, { ...implementation, addresses: ['QA-999'] }))
  assert.throws(() => validateRequest({ ...check, inputs: [ready, implementation, all, failure] }))
  assert.throws(() => validateRequest({ ...verify, inputs: [built, review, failure] }))
  assert.throws(() => validateRequest({ ...verify, inputs: [implementation, review, failure] }))
  assert.throws(() => validateResult(verify, { ...qa, addresses: [123] }))
})
