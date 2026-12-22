import assert from 'node:assert/strict'
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { specs } from './spec.ts'

export const dependencyId = /^DEP-(?!000)\d{3}$/

type Area = keyof typeof specs
type Fields = Record<string, unknown>
const packages: Record<Area, string[]> = {
  api: ['@powercoach/api', '@powercoach/data-react'],
  db: ['@powercoach/db', '@powercoach/data-typebox'],
  manager: ['@powercoach/manager'],
  ui: ['@powercoach/ui']
}
type Versions = Record<string, { type: string; pm: string }>
interface Journal {
  decisions: Set<string>
  builds: Set<string>
  paths: Set<string>
}
interface ChangesetApproval {
  build: string
  changeset: string
  versions: Versions
}
interface RootDelivery extends ChangesetApproval {
  area: Area
  tickets: string[]
  state: 'working' | 'versions-approved' | 'completed'
}

function object(value: unknown): asserts value is Fields {
  assert(value && typeof value === 'object' && !Array.isArray(value), 'Expected a JSON object')
}

function exact(value: Fields, ...fields: string[]) {
  assert.deepEqual(Object.keys(value).sort(), fields.sort(), 'Expected fields ' + fields.join(', '))
}

function text(value: unknown, name: string) {
  assert(typeof value === 'string' && value.trim(), 'Missing ' + name)
  return value
}

function decision(value: unknown, decisions: Set<string>) {
  const pm = text(value, 'PM decision')
  assert(/^[^\s:]+: \s*\S/.test(pm), 'Expected a decision reference and verbatim PM answer')
  const ref = pm.slice(0, pm.indexOf(':'))
  assert(!decisions.has(ref), 'Separate PM reference required for each decision')
  decisions.add(ref)
  return pm
}

function area(value: unknown): Area {
  // Use one identity for new requests and journals predating the UI skill rename.
  if (value === 'design-system') return 'ui'
  assert(typeof value === 'string' && Object.hasOwn(specs, value), 'Unknown area')
  return value as Area
}

export function checkIntent(value: unknown) {
  object(value)
  exact(value, 'kind', 'requester', 'provider', 'capability', 'intent', 'acceptance')
  assert.equal(value.kind, 'Dependency Intent')
  const requester = area(value.requester)
  const provider = area(value.provider)
  assert(requester !== provider, 'A dependency must cross areas')
  return {
    acceptance: text(value.acceptance, 'acceptance'),
    capability: text(value.capability, 'capability'),
    intent: text(value.intent, 'intent'),
    kind: value.kind,
    provider,
    requester
  }
}

type State =
  | 'proposed'
  | 'feedback'
  | 'rejected'
  | 'approved'
  | 'working'
  | 'versions-approved'
  | 'resumed'
  | 'withdrawn'
interface Need extends Partial<ChangesetApproval> {
  id: string
  parent: string | null
  checkpoint: string
  request: ReturnType<typeof checkIntent>
  revision: number
  state: State
  decision?: string
  delivery?: string
  tickets?: string[]
  approval?: string
  blocked?: string
  evidence?: string
  consumerEvidence?: string
  consumer?: string
}

function open(need: Need) {
  return need.state !== 'withdrawn' && (need.state !== 'resumed' || !!need.blocked)
}

// A shared supplier keeps its original parent for history. A new consumer may
// carry a correction if the original requester was explicitly withdrawn.
function checkAncestors(ledger: Map<string, Need>, parent: Need, provider: Area) {
  assert(ledger.values().next().value?.request.requester !== provider, 'Dependency cycle at root')
  let ancestor: Need | undefined = parent
  while (ancestor) {
    assert(ancestor.request.provider !== provider, 'Dependency cycle at ' + ancestor.id)
    ancestor = ledger.get(ancestor.consumer ?? ancestor.parent ?? '')
  }
}

function propose(ledger: Map<string, Need>, id: string, entry: Fields) {
  exact(entry, 'event', 'id', 'parent', 'request', 'checkpoint')
  assert(!ledger.has(id), 'Duplicate dependency ID')
  const request = checkIntent(entry.request)
  const parent = entry.parent
  assert(parent === null || typeof parent === 'string', 'Invalid parent')
  if (parent === null) {
    const first = ledger.values().next().value
    assert(!first || first.request.requester === request.requester, 'Different root delivery')
  } else {
    const owner = ledger.get(parent)
    assert(owner && owner.state === 'working' && !owner.blocked, 'Inactive parent')
    assert.equal(request.requester, owner.request.provider, 'Unexpected requester')
    checkAncestors(ledger, owner, request.provider)
  }
  for (const need of ledger.values()) {
    if (
      need.state !== 'withdrawn' &&
      need.request.provider === request.provider &&
      need.request.capability.trim().toLowerCase() === request.capability.trim().toLowerCase()
    ) {
      throw new Error('Duplicate capability, inspect ' + need.id)
    }
  }
  ledger.set(id, {
    checkpoint: text(entry.checkpoint, 'checkpoint'),
    id,
    parent,
    request,
    revision: 1,
    state: 'proposed'
  })
}

function waiting(ledger: Map<string, Need>, parent: string) {
  return [...ledger.values()]
    .filter((need) => (need.consumer ?? need.parent) === parent && open(need))
    .map((need) => need.id)
}

function checkTickets(
  scope: Area,
  tickets: unknown,
  historical: boolean,
  current: string[] = []
): asserts tickets is string[] {
  assert(Array.isArray(tickets) && tickets.length, 'Missing approved tickets')
  const revisions = new Map<string, number>()
  for (const ticket of tickets) {
    const [path, number] = text(ticket, 'ticket').split('#SR-')
    assert(
      path &&
        path.startsWith(specs[scope].root + '/') &&
        (historical || current.includes(ticket) || specs[scope].path.test(path)) &&
        /^(?:[\w-]+\/)+[\w-]+\.md#SR-(?!000)\d{3}$/.test(ticket),
      'Invalid delivery ticket'
    )
    assert(!revisions.has(path), 'Duplicate spec')
    revisions.set(path, Number(number))
  }
  for (const ticket of current) {
    const [path = '', number] = ticket.split('#SR-')
    const next = revisions.get(path)
    assert(next, 'Missing active spec')
    assert(next >= Number(number), 'Superseded spec revision')
  }
}

function approveVersions(
  scope: Area,
  entry: Fields,
  previous: Partial<ChangesetApproval> | undefined,
  { decisions, builds, paths }: Journal
): ChangesetApproval {
  const build = text(entry.build, 'post-QA build evidence').trim()
  assert(!builds.has(build), 'Rebuild after each QA Go')
  builds.add(build)
  const changeset = text(entry.changeset, 'changeset')
  assert(/^\.changeset\/[a-z0-9][a-z0-9-]*\.md$/.test(changeset), 'Invalid changeset path')
  if (previous?.changeset)
    assert.equal(changeset, previous.changeset, 'Reuse the delivery changeset')
  else assert(!paths.has(changeset), 'Changeset already assigned')
  paths.add(changeset)

  const value = entry.versions
  object(value)
  for (const name of Object.keys(previous?.versions ?? {})) {
    assert(Object.hasOwn(value, name), 'Missing decision for previously approved package')
  }
  const versions: Versions = {}
  for (const [name, choice] of Object.entries(value)) {
    assert(packages[scope].includes(name), 'Package outside delivery scope')
    object(choice)
    exact(choice, 'type', 'pm')
    const prior = previous?.versions?.[name]
    if (prior && choice.type === null) {
      decision(choice.pm, decisions)
      continue
    }
    const type = text(choice.type, 'version level')
    assert(['patch', 'minor', 'major'].includes(type), 'Invalid version level')
    const pm =
      prior && prior.type === type && prior.pm === choice.pm
        ? prior.pm
        : decision(choice.pm, decisions)
    versions[name] = { pm, type }
  }
  assert(
    Object.keys(versions).length,
    previous?.versions
      ? 'Reassess scope before removing the last package'
      : 'Missing package decisions'
  )
  return { build, changeset, versions }
}

// Check the pending note only on record. Versioning consumes the file later.
function checkNote(path: string, versions: Versions) {
  assert(lstatSync(path).isFile(), 'Expected a changeset file')
  const lines = readFileSync(path, 'utf8').split(/\r?\n/)
  const end = lines.indexOf('---', 1)
  assert(lines[0] === '---' && end > 1, 'Missing changeset front matter')
  assert(
    lines.slice(end + 1).some((line) => line.trim()),
    'Missing changeset summary'
  )
  const expected = Object.entries(versions).map(
    ([name, { type }]) => JSON.stringify(name) + ': ' + type
  )
  assert.deepEqual(
    lines.slice(1, end).sort(),
    expected.sort(),
    'Changeset differs from PM decisions'
  )
}

function apply(ledger: Map<string, Need>, journal: Journal, entry: Fields, historical: boolean) {
  const { decisions } = journal
  const id = text(entry.id, 'id')
  assert(dependencyId.test(id), 'Expected DEP-NNN')
  if (entry.event === 'propose') return propose(ledger, id, entry)

  const need = ledger.get(id)
  assert(need && need.state !== 'withdrawn', 'Unknown or closed dependency ' + id)
  // Older journals could pause between supplier delivery and a separate consumer receipt.
  if (need.state === 'resumed' && !need.blocked) {
    const legacy =
      historical &&
      !need.consumerEvidence &&
      ['resume', 'block', 'withdraw'].includes(String(entry.event))
    assert(entry.event === 'rework' || legacy, 'Already delivered ' + id)
  }
  assert.equal(entry.revision, need.revision, 'Stale dependency revision')
  const children = waiting(ledger, id)
  assert(!children.length, 'Awaiting dependency ' + children.join(', '))
  const fields = (...names: string[]) => exact(entry, 'event', 'id', 'revision', ...names)
  if (entry.event === 'unblock') {
    fields('evidence')
    assert(need.blocked, 'Dependency is not blocked')
    text(entry.evidence, 'evidence')
    delete need.blocked
    return
  }
  // Withdrawing the need is a PM scope decision. It does not record a successful delivery.
  if (entry.event === 'withdraw') {
    fields('pm')
    need.decision = decision(entry.pm, decisions)
    need.state = 'withdrawn'
    delete need.consumer
    delete need.blocked
    return
  }
  assert(!need.blocked, 'Resolve the blocker first')
  switch (entry.event) {
    case 'block':
      fields('reason')
      need.blocked = text(entry.reason, 'blocker')
      break
    case 'approve':
    case 'feedback':
    case 'reject':
      fields('pm')
      assert.equal(need.state, 'proposed')
      need.decision = decision(entry.pm, decisions)
      need.state =
        entry.event === 'approve' ? 'approved' : entry.event === 'reject' ? 'rejected' : 'feedback'
      break
    case 'revise': {
      fields('request')
      assert(need.state === 'feedback' || need.state === 'rejected', 'No open reformulation')
      const next = checkIntent(entry.request)
      for (const key of ['requester', 'provider', 'capability'] as const) {
        assert.equal(next[key], need.request[key], 'Changed dependency identity')
      }
      assert(
        next.intent.trim() !== need.request.intent.trim() ||
          next.acceptance.trim() !== need.request.acceptance.trim(),
        'Unchanged proposal'
      )
      need.request = next
      need.revision++
      need.state = 'proposed'
      delete need.decision
      break
    }
    case 'dispatch': {
      fields('delivery')
      assert.equal(need.state, 'approved')
      const delivery = text(entry.delivery, 'supplier delivery reference').trim()
      for (const other of ledger.values()) {
        assert(other.delivery !== delivery, 'Duplicate supplier delivery reference')
      }
      need.delivery = delivery
      need.state = 'working'
      break
    }
    case 'spec': {
      fields('pm', 'tickets')
      assert.equal(need.state, 'working')
      const approval = decision(entry.pm, decisions)
      checkTickets(need.request.provider, entry.tickets, historical, need.tickets)
      assert(
        entry.tickets.some((ticket) => !need.tickets?.includes(ticket)),
        'Unchanged spec revision'
      )
      need.tickets = entry.tickets
      need.approval = approval
      break
    }
    case 'approve-versions': {
      fields('build', 'changeset', 'versions')
      assert.equal(need.state, 'working')
      assert(need.tickets, 'Missing spec approval')
      Object.assign(need, approveVersions(need.request.provider, entry, need, journal))
      need.state = 'versions-approved'
      break
    }
    case 'deliver': {
      const legacy = historical && !need.changeset && !Object.hasOwn(entry, 'changeset')
      fields('tickets', 'review', 'qa', 'evidence', ...(legacy ? [] : ['changeset']))
      assert.equal(need.state, legacy ? 'working' : 'versions-approved')
      if (!legacy) assert.equal(entry.changeset, need.changeset, 'Unapproved changeset')
      assert(need.tickets, 'Missing spec approval')
      assert.deepEqual(entry.tickets, need.tickets, 'Wrong supplier tickets')
      assert.equal(entry.review, 'Review Go')
      assert.equal(entry.qa, 'QA Go')
      need.evidence = text(entry.evidence, 'supplier evidence')
      delete need.consumer
      delete need.consumerEvidence
      need.state = 'resumed'
      break
    }
    case 'rework': {
      const parent = ledger.get(need.parent ?? '')
      const shared = parent?.state === 'withdrawn' && !need.consumer
      fields('evidence', ...(shared ? ['consumer'] : []))
      assert(
        need.state === 'resumed' || need.state === 'versions-approved',
        'Rework requires an approved build or completed delivery'
      )
      if (shared) need.consumer = text(entry.consumer, 'active consumer')
      const requester = need.consumer ?? need.parent
      if (requester && requester !== 'root') {
        const active = ledger.get(requester)
        assert(active?.state === 'working' && !active.blocked, 'Reopen the requester first')
        checkAncestors(ledger, active, need.request.provider)
      }
      need.consumerEvidence = text(entry.evidence, 'rework evidence')
      delete need.evidence
      need.state = 'working'
      break
    }
    case 'resume':
      fields('evidence')
      assert(historical && need.state === 'resumed', 'Delivery already resumes the requester')
      need.consumerEvidence = text(entry.evidence, 'consumer evidence')
      break
    default:
      throw new Error('Unknown dependency event')
  }
}

// Rebuild the validated state from the original decisions on every restart.
export function replayRun(events: unknown[], pending?: unknown) {
  const ledger = new Map<string, Need>()
  const journal: Journal = { builds: new Set(), decisions: new Set(), paths: new Set() }
  let root: RootDelivery | undefined

  function record(entry: unknown, historical: boolean) {
    object(entry)
    if (entry.id !== 'root') {
      apply(ledger, journal, entry, historical)
      if (root) {
        assert.equal(
          ledger.values().next().value?.request.requester,
          root.area,
          'Different root delivery'
        )
        root.state = 'working'
      }
      return
    }

    const outstanding = [...ledger.values()].find(open)
    assert(!outstanding, 'Awaiting dependency ' + outstanding?.id)
    if (entry.event === 'complete') {
      exact(entry, 'event', 'id', 'changeset')
      assert(root?.state === 'versions-approved', 'Missing root version approval')
      assert.equal(entry.changeset, root.changeset, 'Unapproved changeset')
      root.state = 'completed'
      return
    }

    assert.equal(entry.event, 'approve-versions', 'Unknown root event')
    exact(entry, 'event', 'id', 'area', 'tickets', 'review', 'qa', 'build', 'changeset', 'versions')
    const scope = area(entry.area)
    const owner = root?.area ?? ledger.values().next().value?.request.requester
    if (owner) assert.equal(scope, owner, 'Different root delivery')
    checkTickets(scope, entry.tickets, historical, root?.tickets)
    assert.equal(entry.review, 'Review Go')
    assert.equal(entry.qa, 'QA Go')
    root = {
      ...approveVersions(scope, entry, root, journal),
      area: scope,
      state: 'versions-approved',
      tickets: entry.tickets
    }
  }
  for (const entry of events) record(entry, true)
  if (pending !== undefined) record(pending, false)
  const dependencies = [...ledger.values()].map((need) => ({
    ...need,
    waitingFor: waiting(ledger, need.id)
  }))
  return { dependencies, root }
}

// Preserve the dependency-only view for callers that inspect individual requests.
export function replay(events: unknown[], pending?: unknown) {
  return replayRun(events, pending).dependencies
}

function run() {
  const [action, name, ...extra] = process.argv.slice(2)
  const input = (): unknown => JSON.parse(readFileSync(0, 'utf8'))
  if (action === 'check' && !name) return checkIntent(input())
  assert(
    (action === 'record' || action === 'status') && name && /^[\w-]+$/.test(name) && !extra.length,
    'Usage: dependencies.ts check | record <run> | status <run>'
  )
  const folder = join('.artifacts', 'deliveries', name)
  const file = (index: number) => String(index + 1).padStart(6, '0') + '.json'
  const files = existsSync(folder) ? readdirSync(folder).sort() : []
  const events = files.map((item, index) => {
    assert.equal(item, file(index), 'Incomplete dependency history')
    return JSON.parse(readFileSync(join(folder, item), 'utf8'))
  })
  if (action === 'status') assert(events.length, 'Unknown delivery')
  const next = action === 'record' ? input() : undefined
  const state = replayRun(events, next)
  // Keep the original CLI output for journals without root decisions.
  const result = state.root ? state : state.dependencies
  if (action === 'status') return result
  object(next)
  if (next.event === 'approve-versions') {
    const path = text(next.changeset, 'changeset')
    const previous = events.some((item) => item.id === next.id && item.changeset === path)
    if (!previous) assert(!existsSync(path), 'Approve versions before creating a new note')
  }
  if (next.event === 'deliver' || next.event === 'complete') {
    const approval =
      next.id === 'root' ? state.root : state.dependencies.find((item) => item.id === next.id)
    assert(approval?.changeset && approval.versions)
    checkNote(approval.changeset, approval.versions)
  }
  mkdirSync(folder, { mode: 0o700, recursive: true })
  // A concurrent writer must reload the journal before retrying.
  writeFileSync(join(folder, file(events.length)), JSON.stringify(next) + '\n', {
    flag: 'wx',
    mode: 0o600
  })
  return result
}

if (import.meta.main) {
  try {
    console.log(JSON.stringify(run(), null, 2))
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}
