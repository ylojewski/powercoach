import assert from 'node:assert/strict'
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export const dependencyId = /^DEP-(?!000)\d{3}$/

const specRoots = {
  api: 'apps/api/docs/specifications/',
  db: 'packages/db/docs/specifications/',
  manager: 'apps/manager/docs/specs/',
  ui: 'packages/ui/docs/design-system/'
}
type Area = keyof typeof specRoots
type Fields = Record<string, unknown>
const packages: Record<Area, string[]> = {
  api: ['@powercoach/api', '@powercoach/data-react'],
  db: ['@powercoach/db', '@powercoach/data-typebox'],
  manager: ['@powercoach/manager'],
  ui: ['@powercoach/ui']
}
type Versions = Record<string, { type: string; pm: string }>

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
  assert(typeof value === 'string' && Object.hasOwn(specRoots, value), 'Unknown area')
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
interface Need {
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
  build?: string
  changeset?: string
  versions?: Versions
}

function open(need: Need) {
  return need.state !== 'withdrawn' && (need.state !== 'resumed' || !!need.blocked)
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
    for (
      let ancestor: Need | undefined = owner;
      ancestor;
      ancestor = ledger.get(ancestor.parent ?? '')
    ) {
      assert(ancestor.request.requester !== request.provider, 'Dependency cycle at ' + ancestor.id)
    }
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
    .filter((need) => need.parent === parent && open(need))
    .map((need) => need.id)
}

function checkTickets(need: Need, tickets: unknown): asserts tickets is string[] {
  assert(Array.isArray(tickets) && tickets.length, 'Missing approved tickets')
  const revisions = new Map<string, number>()
  for (const ticket of tickets) {
    const [path, number] = text(ticket, 'ticket').split('#SR-')
    assert(
      path &&
        path.startsWith(specRoots[need.request.provider]) &&
        /^(?:[\w-]+\/)+[\w-]+\.md#SR-(?!000)\d{3}$/.test(ticket),
      'Invalid supplier ticket'
    )
    assert(!revisions.has(path), 'Duplicate supplier spec')
    revisions.set(path, Number(number))
  }
  const current = need.tickets ?? []
  for (const ticket of current) {
    const [path = '', number] = ticket.split('#SR-')
    const next = revisions.get(path)
    assert(next, 'Missing active supplier spec')
    assert(next >= Number(number), 'Superseded spec revision')
  }
  assert(
    tickets.some((ticket) => !current.includes(ticket)),
    'Unchanged spec revision'
  )
}

function approvedVersions(need: Need, value: unknown, decisions: Set<string>) {
  object(value)
  for (const name of Object.keys(need.versions ?? {})) {
    assert(Object.hasOwn(value, name), 'Missing decision for previously approved package')
  }
  const versions: Versions = {}
  for (const [name, choice] of Object.entries(value)) {
    assert(packages[need.request.provider].includes(name), 'Package outside supplier scope')
    object(choice)
    exact(choice, 'type', 'pm')
    const previous = need.versions?.[name]
    if (previous && choice.type === null) {
      decision(choice.pm, decisions)
      continue
    }
    const type = text(choice.type, 'version level')
    assert(['patch', 'minor', 'major'].includes(type), 'Invalid version level')
    const pm =
      previous && previous.type === type && previous.pm === choice.pm
        ? previous.pm
        : decision(choice.pm, decisions)
    versions[name] = { pm, type }
  }
  assert(Object.keys(versions).length, 'Missing package decisions')
  return versions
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

function apply(
  ledger: Map<string, Need>,
  decisions: Set<string>,
  builds: Set<string>,
  entry: unknown,
  historical: boolean
) {
  object(entry)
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
      checkTickets(need, entry.tickets)
      need.tickets = entry.tickets
      need.approval = approval
      break
    }
    case 'approve-versions': {
      fields('build', 'changeset', 'versions')
      assert.equal(need.state, 'working')
      assert(need.tickets, 'Missing spec approval')
      const build = text(entry.build, 'post-QA build evidence').trim()
      assert(!builds.has(build), 'Rebuild after each QA Go')
      builds.add(build)
      const path = text(entry.changeset, 'changeset')
      assert(/^\.changeset\/[a-z0-9][a-z0-9-]*\.md$/.test(path), 'Invalid changeset path')
      for (const other of ledger.values()) {
        if (other !== need) assert.notEqual(other.changeset, path, 'Changeset already assigned')
      }
      if (need.changeset) assert.equal(path, need.changeset, 'Reuse the dependency changeset')
      need.versions = approvedVersions(need, entry.versions, decisions)
      need.build = build
      need.changeset = path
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
      delete need.consumerEvidence
      need.state = 'resumed'
      break
    }
    case 'rework':
      fields('evidence')
      assert.equal(need.state, 'resumed')
      if (need.parent) {
        const parent = ledger.get(need.parent)
        assert(parent?.state === 'working' && !parent.blocked, 'Reopen the requester first')
      }
      need.consumerEvidence = text(entry.evidence, 'integration failure')
      delete need.evidence
      need.state = 'working'
      break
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
export function replay(events: unknown[], pending?: unknown) {
  const ledger = new Map<string, Need>()
  const decisions = new Set<string>()
  const builds = new Set<string>()
  for (const entry of events) apply(ledger, decisions, builds, entry, true)
  if (pending !== undefined) apply(ledger, decisions, builds, pending, false)
  return [...ledger.values()].map((need) => ({ ...need, waitingFor: waiting(ledger, need.id) }))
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
  if (action === 'status') {
    assert(events.length, 'Unknown delivery')
    return replay(events)
  }
  const next = input()
  const state = replay(events, next)
  object(next)
  if (next.event === 'approve-versions') {
    const path = text(next.changeset, 'changeset')
    const previous = events.some((item) => item.id === next.id && item.changeset === path)
    if (!previous) assert(!existsSync(path), 'Approve versions before creating a new note')
  }
  if (next.event === 'deliver') {
    const need = state.find((item) => item.id === next.id)
    assert(need?.changeset && need.versions)
    checkNote(need.changeset, need.versions)
  }
  mkdirSync(folder, { mode: 0o700, recursive: true })
  // A concurrent writer must reload the journal before retrying.
  writeFileSync(join(folder, file(events.length)), JSON.stringify(next) + '\n', {
    flag: 'wx',
    mode: 0o600
  })
  return state
}

if (import.meta.main) {
  try {
    console.log(JSON.stringify(run(), null, 2))
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}
