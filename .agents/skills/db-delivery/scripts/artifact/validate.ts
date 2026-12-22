import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { isDbSpec, specRoot } from '../../../db-po/scripts/spec/validate.ts'
import {
  capture,
  isGenericSuite,
  isOwnedPath,
  isTestFile,
  validTests,
  verify
} from '../../../shared/scripts/integrity.ts'

type Fields = Record<string, unknown>
interface Artifact extends Fields {
  kind: string
  ticket?: {
    spec: string
    id: string
    from: number
    to: number
    reason: string
    scope: string
    nonScope: string
  }
  tests?: string[]
}
interface Request {
  role: 'db-po' | 'db-dev-advice' | 'db-tdd' | 'db-dev' | 'db-review' | 'db-qa'
  mode: string
  inputs: Artifact[]
  assets?: string[]
  grants?: string[]
}

const modes = {
  'db-dev': 'implementation',
  'db-dev-advice': 'technical-advice',
  'db-po': 'authoring',
  'db-qa': 'qa',
  'db-review': 'source-review',
  'db-tdd': 'test'
}

function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function fields(data: unknown, ...keys: string[]): asserts data is Fields {
  assert(data && typeof data === 'object' && !Array.isArray(data), 'Expected a JSON object')
  for (const key of keys) assert(text((data as Fields)[key]), `Missing ${key}`)
}

function strings(items: unknown): items is string[] {
  return Array.isArray(items) && items.every(text) && new Set(items).size === items.length
}

function id(value: unknown, prefix: string) {
  assert(
    text(value) && new RegExp(`^${prefix}-(?!000)\\d{3}$`).test(value),
    `Expected ${prefix} ID`
  )
}

function checkTicket(ticket: unknown): asserts ticket is NonNullable<Artifact['ticket']> {
  fields(ticket, 'id', 'spec', 'reason', 'scope', 'nonScope')
  assert(text(ticket.spec) && isDbSpec(ticket.spec), 'Expected DB spec path')
  const { from, to } = ticket
  assert(
    typeof from === 'number' && Number.isSafeInteger(from) && from >= 0 && to === from + 1,
    'Expected one revision step'
  )
  id(ticket.id, 'SR')
  assert.equal(ticket.id, 'SR-' + String(to).padStart(3, '0'), 'Ticket and revision differ')
}

function requireSuccessor(previous: Artifact, ticket: unknown) {
  checkTicket(ticket)
  assert.equal(ticket.spec, previous.ticket?.spec, 'Amendment changes spec')
  assert.equal(ticket.from, previous.ticket?.to, 'Expected the next spec revision')
}

function addresses(a?: Artifact): string[] {
  return strings(a?.addresses) ? a.addresses : []
}

function matchAddresses(a: Artifact | undefined, expected: string[]) {
  assert.deepEqual(new Set(addresses(a)), new Set(expected), 'Missing or unexpected correction IDs')
}

function findingIds(inputs: Artifact[], kind: 'Review Ko' | 'QA Ko', owner?: string) {
  const findings = inputs.find((a) => a.kind === kind)?.findings
  if (!Array.isArray(findings)) return []
  return findings.filter((item) => !owner || item.owner === owner).map((item): string => item.id)
}

function checkArtifact(a: Artifact) {
  fields(a, 'kind')
  if (a.addresses !== undefined) {
    assert(strings(a.addresses), 'Expected distinct correction IDs')
    for (const entry of a.addresses) id(entry, '(?:SQ|QA|CR)')
  }
  switch (a.kind) {
    case 'PM Intent':
      return fields(a, 'text')
    case 'PM Answers':
    case 'Product Questions':
      id(a.id, 'PQ')
      if (a.proposal !== undefined) checkTicket(a.proposal)
      return fields(a, 'text')
    case 'Technical Question':
    case 'Technical Specification Advice':
      id(a.id, 'TQ')
      return fields(a, 'text')
    case 'PM Decision':
      id(a.id, 'SQ')
      assert(typeof a.accepted === 'boolean', 'Record explicit SQ acceptance or rejection')
      return fields(a, 'text')
    case 'Blocked':
      return fields(a, 'reason', 'resume')
  }
  checkTicket(a.ticket)
  switch (a.kind) {
    case 'Specification Ready':
      return fields(a, 'approval')
    case 'Test Ready':
      fields(a, 'impact', 'evidence')
      if (a.feedbackId !== undefined || a.decision !== undefined || a.reason !== undefined) {
        id(a.feedbackId, 'TF')
        assert(a.decision === 'corrected' || a.decision === 'keep', 'Missing TDD decision')
        fields(a, 'reason')
      }
      assert(
        text(a.evidence) && /^(Red|Green):\s*\S/.test(a.evidence),
        'Expected red or justified green evidence'
      )
      assert(strings(a.contracts) && a.contracts.length, 'Expected UC/EX coverage')
      for (const ref of a.contracts) id(ref, '(?:UC|EX)')
      break
    case 'Implementation Ready':
    case 'Review Go':
      fields(a, 'target', 'evidence')
      assert(
        text(a.target) && isOwnedPath('db', a.target) && !isTestFile('db', a.target),
        'Expected DB production target'
      )
      if (a.kind === 'Review Go') return
      break
    case 'Test Feedback':
      id(a.id, 'TF')
      fields(a, 'file', 'rule', 'reproduction', 'correction')
      assert(text(a.file) && isTestFile('db', a.file), 'Expected DB test path')
      return
    case 'Feedback Ruling':
      id(a.id, 'TF')
      assert(a.decision === 'correct' || a.decision === 'keep', 'Missing technical ruling')
      return fields(a, 'reason')
    case 'Spec Questions':
      id(a.id, 'SQ')
      return fields(a, 'text')
    case 'Review Ko':
    case 'QA Ko': {
      assert(Array.isArray(a.findings) && a.findings.length, 'Expected findings')
      const ids = new Set()
      for (const item of a.findings) {
        fields(item, 'id', 'observed', 'correction')
        assert(!ids.has(item.id), 'Duplicate finding')
        ids.add(item.id)
        if (a.kind === 'QA Ko') {
          id(item.id, 'QA')
          fields(item, 'expected', 'evidence')
        } else {
          id(item.id, 'CR')
          fields(item, 'rule', 'file')
          const path = text(item.file) && /^(.+):[1-9]\d*$/.exec(item.file)?.[1]
          assert(path && isOwnedPath('db', path), 'Expected DB file:line')
          assert.equal(
            item.owner,
            isTestFile('db', path) ? 'db-tdd' : 'db-dev',
            'Wrong finding owner'
          )
        }
      }
      return
    }
    case 'QA Go':
      return fields(a, 'evidence')
    default:
      throw new Error(`Unknown DB artifact ${a.kind}`)
  }
  assert(
    strings(a.tests) && validTests('db', a.tests),
    'Expected DB test paths with an executable suite'
  )
}

export function validateRequest(request: Request) {
  const { role, mode, inputs, grants = [], assets = [] } = request
  assert(Object.hasOwn(modes, role) && modes[role] === mode, 'Invalid DB role or mode')
  assert(strings(assets) && strings(grants), 'Invalid assets or grants')
  assert(Array.isArray(inputs) && inputs.length, 'Missing inputs')
  for (const input of inputs) checkArtifact(input)
  const get = (kind: string) => inputs.find((a) => a.kind === kind)
  function requireInputs(required: string[], optional: string[] = []) {
    const allowed = [...required, ...optional]
    assert(
      required.every(get) && inputs.every((a) => allowed.includes(a.kind)),
      'Wrong handoffs for ' + role
    )
    assert(strings(inputs.map((a) => a.kind)), 'Duplicate handoff')
  }
  const question = get('Spec Questions')
  const decision = get('PM Decision')
  const active = get('Specification Ready') ?? get('Test Ready') ?? get('Implementation Ready')
  const ticket = active?.ticket
  if (question && role === 'db-po') {
    assert(decision?.accepted === true, 'An amendment requires SQ acceptance')
    const proposal = get('Product Questions')?.proposal
    if (proposal) requireSuccessor(question, proposal)
  }
  if (question && decision?.accepted === true && role === 'db-qa') {
    requireSuccessor(question, ticket)
    assert(text(question.id) && addresses(active).includes(question.id), 'Missing accepted SQ')
  }
  for (const a of inputs) {
    if (!a.ticket) continue
    const history = decision?.accepted === true && (a === question || a.kind === 'QA Ko')
    assert.deepEqual(a.ticket, history ? question?.ticket : ticket, 'Mixed tickets')
  }
  for (const file of grants) {
    assert(
      role === 'db-tdd' &&
        ticket?.spec.startsWith(specRoot + '/transverse/') &&
        isGenericSuite('db', file),
      'Invalid generic grant'
    )
  }
  const tests = get('Test Ready')
  const implementation = get('Implementation Ready')
  const feedback = get('Test Feedback')
  if (role === 'db-dev' || role === 'db-review' || role === 'db-qa') {
    const required = [...findingIds(inputs, 'QA Ko'), ...findingIds(inputs, 'Review Ko', 'db-tdd')]
    for (const ref of required)
      assert(addresses(active).includes(ref), 'Stale correction handoff: ' + ref)
  }
  switch (role) {
    case 'db-po':
      requireInputs(
        ['PM Intent'],
        [
          'Product Questions',
          'PM Answers',
          'Technical Question',
          'Technical Specification Advice',
          'Spec Questions',
          'PM Decision',
          'QA Ko'
        ]
      )
      for (const [question, answer] of [
        ['Product Questions', 'PM Answers'],
        ['Technical Question', 'Technical Specification Advice'],
        ['Spec Questions', 'PM Decision']
      ] as const) {
        assert.equal(get(question)?.id, get(answer)?.id, 'Expected a matched question and answer')
      }
      return [
        'Product Questions',
        'Technical Question',
        ...(get('PM Answers')?.approved === true && get('Product Questions')?.proposal
          ? ['Specification Ready']
          : [])
      ]
    case 'db-dev-advice':
      requireInputs(['Technical Question'])
      return ['Technical Specification Advice']
    case 'db-tdd':
      assert(!findingIds(inputs, 'Review Ko', 'db-dev').length, 'Send only TDD findings to TDD')
      if (!tests) requireInputs(['Specification Ready'])
      else if (feedback) {
        requireInputs(['Test Ready', 'Test Feedback'], ['Feedback Ruling', 'QA Ko', 'Review Ko'])
        const ruling = get('Feedback Ruling')
        if (ruling) {
          assert.equal(ruling.id, feedback.id)
          assert.equal(
            tests.feedbackId,
            feedback.id,
            'Missing prior TDD decision for ' + feedback.id
          )
        }
      } else {
        requireInputs(['Test Ready'], ['Review Ko', 'QA Ko'])
        assert(get('Review Ko') || get('QA Ko'), 'Missing TDD correction')
      }
      return ['Test Ready']
    case 'db-dev':
      requireInputs(['Test Ready'], ['Review Ko', 'QA Ko'])
      return ['Implementation Ready', 'Test Feedback']
    case 'db-review':
      if (feedback) {
        requireInputs(['Test Ready', 'Test Feedback'])
        assert.equal(tests?.feedbackId, feedback.id, 'TDD must decide first')
        assert.equal(tests?.decision, 'keep')
        return ['Feedback Ruling']
      }
      requireInputs(['Test Ready', 'Implementation Ready'], ['Review Ko', 'QA Ko'])
      assert.deepEqual(tests?.tests, implementation?.tests, 'Stale implementation tests')
      matchAddresses(implementation, [
        ...addresses(tests),
        ...findingIds(inputs, 'Review Ko', 'db-dev')
      ])
      return ['Review Go', 'Review Ko']
    case 'db-qa':
      requireInputs(
        ['Implementation Ready', 'Review Go'],
        ['QA Ko', 'Spec Questions', 'PM Decision']
      )
      assert.equal(get('Spec Questions')?.id, get('PM Decision')?.id, 'Missing SQ decision')
      assert.equal(get('Review Go')?.target, implementation?.target, 'Review target differs')
      matchAddresses(get('Review Go'), addresses(implementation))
      return ['QA Go', 'QA Ko', 'Spec Questions']
  }
}

export function validateResult(request: Request, result: Artifact) {
  const allowed = validateRequest(request)
  checkArtifact(result)
  assert.deepEqual(result.assets ?? [], request.assets ?? [], 'Changed PM assets')
  if (result.kind === 'Blocked') return
  assert(allowed.includes(result.kind), 'Disallowed result for ' + request.role)
  const get = (kind: string) => request.inputs.find((a) => a.kind === kind)
  const question = get('Spec Questions')
  if (question && result.kind === 'Product Questions' && result.proposal)
    requireSuccessor(question, result.proposal)
  if (result.kind === 'Specification Ready') {
    matchAddresses(
      result,
      question ? [String(question.id), ...findingIds(request.inputs, 'QA Ko')] : []
    )
    assert.deepEqual(result.ticket, get('Product Questions')?.proposal, 'Changed approved ticket')
    assert.equal(result.approval, get('PM Answers')?.text, 'Changed approval')
  } else if (request.role !== 'db-po') {
    const active = get('Specification Ready') ?? get('Test Ready') ?? get('Implementation Ready')
    assert.deepEqual(result.ticket, active?.ticket, 'Changed ticket')
    if (result.kind === 'Test Ready') {
      matchAddresses(result, [
        ...addresses(active),
        ...findingIds(request.inputs, 'Review Ko'),
        ...findingIds(request.inputs, 'QA Ko')
      ])
    } else if (result.kind === 'Implementation Ready') {
      matchAddresses(result, [
        ...addresses(active),
        ...findingIds(request.inputs, 'Review Ko', 'db-dev')
      ])
    } else if (result.kind === 'Review Go' || result.kind === 'QA Go') {
      matchAddresses(result, addresses(get('Implementation Ready')))
    }
  }
  if (result.kind === 'Review Ko' || result.kind === 'QA Ko') {
    const earlier = get(result.kind)?.findings
    if (Array.isArray(earlier) && Array.isArray(result.findings)) {
      const identity =
        result.kind === 'Review Ko'
          ? ['owner', 'file', 'rule', 'observed']
          : ['expected', 'observed', 'evidence']
      for (const item of result.findings) {
        const same: Fields[] = earlier.filter((old) =>
          identity.every((key) => old[key] === item[key])
        )
        assert(
          !same.length || same.some((old) => old.id === item.id),
          'Unchanged finding must retain its ID'
        )
      }
    }
  }
  if (result.kind === 'Technical Specification Advice')
    assert.equal(result.id, get('Technical Question')?.id)
  if (result.kind === 'Implementation Ready')
    assert.deepEqual(result.tests, get('Test Ready')?.tests, 'Changed test list')
  if (result.kind === 'Review Go') assert.equal(result.target, get('Implementation Ready')?.target)
  if (result.kind === 'Feedback Ruling') assert.equal(result.id, get('Test Feedback')?.id)
  if (result.kind === 'Test Ready') {
    const previous = get('Test Ready')
    const feedback = get('Test Feedback')
    if (feedback) {
      assert.equal(result.feedbackId, feedback.id)
      const ruling = get('Feedback Ruling')
      if (ruling) assert.equal(result.decision, ruling.decision === 'keep' ? 'keep' : 'corrected')
      if (result.decision === 'keep')
        assert.deepEqual(result.tests, previous?.tests, 'A refusal must retain the test list')
    } else if (result.feedbackId !== undefined) {
      for (const key of ['feedbackId', 'decision', 'reason'])
        assert.equal(result[key], previous?.[key], 'Changed feedback outside the TF decision stage')
    }
  }
}

if (import.meta.main) {
  try {
    const [action, file, ...args] = process.argv.slice(2)
    assert(
      file && (action === 'dispatch' || action === 'receive'),
      'Expected dispatch request.json or receive request.json result.json'
    )
    const raw = readFileSync(file, 'utf8')
    const request: Request = JSON.parse(raw)
    validateRequest(request)
    const resultPath = action === 'receive' ? args.shift() : undefined
    const writer = request.role === 'db-tdd' || request.role === 'db-dev' ? request.role : undefined
    assert(
      args.length === (writer ? 1 : 0),
      'Writers require a private snapshot, other roles take none'
    )
    const [snapshot = ''] = args
    if (action === 'dispatch') {
      if (writer) {
        const spec = request.inputs[0]?.ticket?.spec
        assert(spec, 'Missing active spec')
        const grants = Object.fromEntries((request.grants ?? []).map((path) => [path, spec]))
        capture(snapshot, raw, writer, grants)
      }
    } else {
      const changes = writer ? verify(snapshot, raw, writer) : []
      assert(resultPath, 'Missing result')
      const result: Artifact = JSON.parse(readFileSync(resultPath, 'utf8'))
      validateResult(request, result)
      for (const { file, spec } of changes) {
        assert(
          result.kind === 'Test Ready' &&
            result.ticket?.spec === spec &&
            result.tests?.includes(file),
          'Unreported generic change: ' + file
        )
      }
    }
    console.log(`Validated DB ${action} for ${request.role}`)
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}
