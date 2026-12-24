import { readFileSync } from 'node:fs'
import { isDeepStrictEqual, parseArgs } from 'node:util'

import { dependencyId } from '../../../shared/scripts/dependencies.ts'
import { capture, isGenericSuite, verify } from '../../../shared/scripts/integrity.ts'
import {
  type Block,
  type Role,
  check,
  csv,
  matchRefs,
  parse,
  roles,
  specOf,
  specPath,
  ticketed,
  ticketRef,
  validateBlock
} from './blocks.ts'

const inputs = {
  'advice-answer': ['api-po', 'Technical Question For api-dev', 'Technical Specification Advice'],
  'advice-request': ['api-dev-advice', 'Technical Question For api-dev'],
  'approve-change': ['api-po', 'Spec Questions', 'PM Decision', 'Product Questions', 'PM Answers'],
  implementation: ['api-dev', 'Test Ready'],
  'implementation-qa': ['api-dev', 'QA Ko', 'Test Ready'],
  'implementation-review': ['api-dev', 'Review Ko', 'Test Ready'],
  intent: ['api-po', 'PM Intent'],
  'product-answer': ['api-po', 'Product Questions', 'PM Answers'],
  qa: ['api-qa', 'Implementation Ready', 'Review Go'],
  'qa-correction': ['api-qa', 'QA Ko', 'Implementation Ready', 'Review Go'],
  'qa-resume': ['api-qa', 'Spec Questions', 'PM Decision', 'Implementation Ready', 'Review Go'],
  'qa-spec-change': [
    'api-qa',
    'Spec Questions',
    'PM Decision',
    'Implementation Ready',
    'Review Go'
  ],
  review: ['api-review', 'Implementation Ready', 'Test Ready'],
  'review-correction': ['api-review', 'Review Ko', 'Implementation Ready', 'Test Ready'],
  'review-feedback': ['api-review', 'Test Ready'],
  'review-qa': ['api-review', 'QA Ko', 'Implementation Ready', 'Test Ready'],
  'review-spec-change': ['api-review', 'Implementation Ready', 'Test Ready'],
  'spec-change': ['api-po', 'Spec Questions', 'PM Decision'],
  test: ['api-tdd', 'Specification Ready'],
  'test-feedback': ['api-tdd', 'Test Ready'],
  'test-qa': ['api-tdd', 'QA Ko', 'Test Ready'],
  'test-review': ['api-tdd', 'Review Ko', 'Test Ready']
} as const
export type Stage = keyof typeof inputs
type Binding = [skill: string, mode: string, previousSkill?: string]
const modes: Partial<Record<Role, Binding>> = {
  'api-dev': ['api-dev', 'implementation', 'api-feature'],
  'api-dev-advice': ['api-dev', 'technical-advice', 'api-feature'],
  'api-po': ['api-po', 'authoring', 'api-specifications'],
  'api-qa': ['api-qa', 'qa', 'api-specifications'],
  'api-review': ['api-review', 'source-review'],
  'api-tdd': ['api-tdd', 'test', 'api-test']
}
const ticket = 'Spec Revision Ticket'
const assets = 'PM Visual Assets'
const batch = 'Linked SR Batch'
interface Options {
  role: Role
  stage?: Stage
  tickets?: string[]
}
const named = (blocks: Block[], name: string) => blocks.filter((block) => block.name === name)
const refs = (blocks: Block[]) => named(blocks, ticket).map(ticketRef)

function stageFor(options: Options) {
  const { role, stage } = options
  check(Object.hasOwn(roles, role), 'Unknown role ' + role)
  if (stage !== undefined) {
    check(
      Object.hasOwn(inputs, stage) && inputs[stage][0] === role,
      'Invalid stage for role: ' + stage
    )
    return inputs[stage].slice(1) as string[]
  }
  return []
}

function activeCorrections(block: Block) {
  return csv(block.fields.Addresses).filter((id) => /^(QA|SQ)-/.test(id))
}

function feedbackHistory(blocks: Block[], tests: Block, pending = false) {
  const relevant = blocks.filter((block) => specOf(block) === specOf(tests))
  const report = named(relevant, 'Test Feedback')[0]
  const ruling = named(relevant, 'Feedback Ruling')[0]
  const ids = report?.items.map((item) => item.id) ?? []
  const decisions = new Map(tests.items.map((item) => [item.id, item.fields.Decision]))
  check(
    [...decisions.keys()].every((id) => ids.includes(id)) &&
      (pending || decisions.size === ids.length),
    'Feedback and TDD decisions must match'
  )
  for (const item of ruling?.items ?? []) {
    check(ids.includes(item.id), 'Unknown feedback in ruling')
    check(decisions.has(item.id), 'Missing prior TDD decision for ' + item.id)
    if (!pending) {
      const expected = item.fields.Decision === 'correct' ? 'corrected' : 'keep'
      check(decisions.get(item.id) === expected, 'TDD decision conflicts with arbitration')
    }
  }
}

// Only a historical implementation may predate a corrected test list.
function feedbackChangedTests(blocks: Block[], previous: Block, tests: Block) {
  const report = named(blocks, 'Test Feedback').find((b) => specOf(b) === specOf(tests))
  if (!report) return false
  const corrected = new Set(
    tests.items.filter((item) => item.fields.Decision === 'corrected').map((item) => item.id)
  )
  const files = report.items
    .filter((item) => corrected.has(item.id))
    .map((item) => item.fields.File)
  const before = csv(previous.fields.Test)
  const after = csv(tests.fields.Test)
  const changed = [...before, ...after].filter(
    (file) => before.includes(file) !== after.includes(file)
  )
  return changed.length > 0 && changed.every((file) => files.includes(file))
}

export function validateEnvelope(text: string, options: Options) {
  return readEnvelope(text, options, false)
}

function readEnvelope(text: string, options: Options, receipt: boolean) {
  const expected = stageFor(options)
  const binding = modes[options.role]
  check(expected.length > 0 && binding, 'An envelope requires a stage')
  const [skill, mode, ...body] = text.trim().replaceAll('\r\n', '\n').split('\n')
  const [name, expectedMode, previous] = binding
  check(
    (skill === '$' + name || (receipt && previous && skill === '$' + previous)) &&
      mode === 'Mode: ' + expectedMode,
    'Wrong skill or top-level Mode'
  )
  const blocks = parse(body.join('\n'))
  blocks.forEach(validateBlock)
  const state = [...blocks]
  if (state[0]?.name === 'Delivery Recovery') state.shift()
  const firstAnnex = state.findIndex((block) => [assets, batch, ticket].includes(block.name))
  const main = state.splice(0, firstAnnex < 0 ? state.length : firstAnnex)
  if (state[0]?.name === assets) state.shift()
  const control = state[0]?.name === batch ? state.shift() : undefined
  check(
    state.every((block) => block.name === ticket),
    'Envelope tails contain only active revision tickets'
  )
  const actual = refs(state)
  const specs = state.map((block) => block.fields.Spec)
  check(new Set(specs).size === specs.length, 'Duplicate active spec')
  const needsTickets = main.some((block) => ticketed.has(block.name))
  check(
    needsTickets ? actual.length > 0 : actual.length === 0,
    'Envelope has an unexpected ticket count'
  )
  if (control) {
    check(
      actual.length > 1 && options.tickets,
      'Linked envelopes require --tickets and multiple members'
    )
    matchRefs(actual, csv(control.fields.Tickets))
  } else check(actual.length < 2, 'Multiple active tickets require a Linked SR Batch')
  if (options.tickets) matchRefs(actual, options.tickets)

  // A later Dev-only pass can cite the implementation that already addressed a test finding.
  const reuse =
    options.stage === 'implementation-review' && named(main, 'Implementation Ready').length > 0
  if (reuse) expected.splice(expected.indexOf('Test Ready'), 0, 'Implementation Ready')

  // Put the complete TF history just before the ready states for all subsequent passes.
  const interrupted = options.stage === 'test-feedback' || options.stage === 'review-feedback'
  if (expected.includes('Test Ready')) {
    const start = expected.indexOf(
      expected.includes('Implementation Ready') ? 'Implementation Ready' : 'Test Ready'
    )
    const history: string[] = []
    if (interrupted || named(main, 'Test Feedback').length) history.push('Test Feedback')
    if (named(main, 'Feedback Ruling').length) history.push('Feedback Ruling')
    expected.splice(start, 0, ...history)
  }
  for (const name of expected) {
    const end = main.findIndex((block) => block.name !== name)
    const group = main.splice(0, end < 0 ? main.length : end)
    check(group.length > 0, 'Missing or misordered ' + name)
    if (ticketed.has(name)) {
      const covered = group.map(specOf)
      check(
        new Set(covered).size === covered.length && covered.every((spec) => specs.includes(spec)),
        'Wrong spec coverage for ' + name
      )
      const projection =
        ['Review Ko', 'QA Ko', 'Spec Questions', 'Test Feedback', 'Feedback Ruling'].includes(
          name
        ) ||
        (reuse && name === 'Implementation Ready')
      check(projection || covered.length === specs.length, 'Missing linked state for ' + name)
    } else check(group.length === 1, 'Duplicate ' + name)
  }
  check(main.length === 0, 'Unexpected envelope artifact ' + main[0]?.name)
  for (const tests of named(blocks, 'Test Ready')) {
    feedbackHistory(blocks, tests, options.stage === 'test-feedback')
    const implementation = named(blocks, 'Implementation Ready').find(
      (block) => specOf(block) === specOf(tests)
    )
    if (implementation) {
      check(
        implementation.fields.Test === tests.fields.Test ||
          (reuse && feedbackChangedTests(blocks, implementation, tests)),
        'Implementation differs from Test Ready'
      )
      check(
        isDeepStrictEqual(
          new Set(activeCorrections(tests)),
          new Set(activeCorrections(implementation))
        ),
        'Implementation and tests disagree on active QA or SQ corrections'
      )
    }
  }
  if (options.stage === 'review-spec-change')
    check(
      named(blocks, 'Test Ready').some((state) =>
        activeCorrections(state).some((id) => id.startsWith('SQ-'))
      ),
      'Amended review requires an accepted SQ'
    )
  for (const review of named(blocks, 'Review Go')) {
    const built = named(blocks, 'Implementation Ready').find((b) => specOf(b) === specOf(review))
    check(
      built?.fields.Target === review.fields.Target,
      'QA review target differs from implementation'
    )
  }
  if (options.stage === 'advice-answer') {
    check(
      named(blocks, 'Technical Question For api-dev')[0]?.fields.ID ===
        named(blocks, 'Technical Specification Advice')[0]?.fields['Responds to'],
      'Advice does not answer this question'
    )
  }
  if (options.stage === 'test-review') {
    check(
      named(blocks, 'Review Ko').every((block) =>
        block.items.every((item) => item.fields.Owner === 'api-tdd')
      ),
      'Wrong owner in test projection'
    )
  }
  if (options.stage === 'implementation-review') {
    const reports = named(blocks, 'Review Ko')
    const previous = named(blocks, 'Implementation Ready')
    for (const built of previous) {
      const report = reports.find((r) => specOf(r) === specOf(built))
      check(
        report?.fields.Pass === 'correction' &&
          report.fields.Target === built.fields.Target &&
          report.items.every((item) => item.fields.Owner === 'api-dev'),
        'Previous implementation requires a matching Dev-only correction'
      )
    }
    for (const report of reports) {
      const test = named(blocks, 'Test Ready').find((block) => specOf(block) === specOf(report))
      const addressed = csv(test?.fields.Addresses)
      check(
        report.items.every(
          (item) => item.fields.Owner === 'api-dev' || addressed.includes(item.id)
        ),
        'Unrelated finding in implementation projection'
      )
      const testFindings = addressed.filter((id) => id.startsWith('CR-'))
      const built = previous.find((b) => specOf(b) === specOf(report))
      if (built) {
        const priorIds = csv(built.fields.Addresses)
        check(
          testFindings.length &&
            testFindings.every((id) => priorIds.includes(id)) &&
            report.items.every((item) => !testFindings.includes(item.id)),
          'Missing proof for a previously addressed test finding'
        )
      } else {
        check(
          testFindings.every((id) =>
            report.items.some((item) => item.id === id && item.fields.Owner === 'api-tdd')
          ),
          'Omitted finding addressed by tests'
        )
      }
    }
  }
  for (const report of named(blocks, 'QA Ko')) {
    if (options.stage === 'test-qa') continue
    const sameSpec = blocks.filter((block) => specOf(block) === specOf(report))
    for (const state of sameSpec.filter((block) =>
      ['Test Ready', 'Implementation Ready'].includes(block.name)
    )) {
      const addresses = csv(state.fields.Addresses)
      check(
        report.items.every((item) => addresses.includes(item.id)),
        state.name + ' is stale for this QA correction'
      )
    }
    if (options.stage === 'qa-correction')
      check(
        sameSpec.find((block) => block.name === 'Review Go')?.fields.Pass === 'correction',
        'QA correction requires corrected source review'
      )
  }
  if (options.stage === 'qa-spec-change') {
    for (const report of named(blocks, 'Spec Questions')) {
      const sameSpec = blocks.filter((block) => specOf(block) === specOf(report))
      const answerIds = csv(
        sameSpec.find((block) => block.name === 'Implementation Ready')?.fields.Addresses
      ).filter((id) => id.startsWith('SQ-'))
      check(
        answerIds.length && answerIds.every((id) => report.items.some((item) => item.id === id)),
        'Missing or unknown accepted SQ'
      )
      check(
        sameSpec.find((block) => block.name === 'Review Go')?.fields.Pass === 'correction',
        'Amended spec requires corrected review'
      )
    }
  }
  if (options.stage === 'review-correction') {
    for (const report of named(blocks, 'Review Ko')) {
      const sameSpec = blocks.filter((block) => specOf(block) === specOf(report))
      const testIds = csv(sameSpec.find((block) => block.name === 'Test Ready')?.fields.Addresses)
      const implementationIds = csv(
        sameSpec.find((block) => block.name === 'Implementation Ready')?.fields.Addresses
      )
      check(
        report.items.every((item) =>
          (item.fields.Owner === 'api-tdd' ? testIds : implementationIds).includes(item.id)
        ),
        'Stale corrected state for source review'
      )
    }
  }
  return blocks
}

function deliveryResult(blocks: Block[]) {
  const [result, ...tail] = blocks
  check(result, 'Missing Delivery Result')
  const { Status, Spec, Roles, Request, Blocker } = result.fields
  check(
    Spec === 'unknown' || csv(Spec).every((value) => specPath.test(value)),
    'Invalid final Spec'
  )
  check(
    Roles === 'none' || csv(Roles).every((value) => Object.hasOwn(roles, value)),
    'Unknown final role'
  )
  if (Status === 'QA Go') {
    const participants = csv(Roles)
    check(
      Spec !== 'unknown' && participants.includes('api-review') && participants.includes('api-qa'),
      'QA Go requires an API spec, Review and QA'
    )
    check(Request === 'none' && Blocker === 'none' && !tail.length, 'Invalid QA Go delivery result')
  } else if (
    Status === 'Awaiting Dependency' ||
    (Status === 'Awaiting PM' && dependencyId.test(Request ?? ''))
  ) {
    check(
      dependencyId.test(Request ?? '') && Blocker === 'none' && !tail.length,
      'Expected a standalone delivery status with one dependency ID'
    )
  } else if (Status === 'Blocked') {
    check(
      Request === 'none' &&
        Blocker === 'see Blocked' &&
        tail[0]?.name === 'Blocked' &&
        !tail.slice(1).some((block) => block.name !== assets) &&
        tail.length <= 2,
      'Missing shared blocker'
    )
  } else {
    check(Status === 'Awaiting PM' && Blocker === 'none', 'Invalid delivery status')
    if (Request === 'PM Intent boundary' || Request === 'version levels')
      check(!tail.length, 'Unexpected artifact for a Delivery question')
    else {
      check(
        (Request === 'Product Questions' || Request === 'Spec Questions') &&
          tail[0]?.name === Request,
        'Missing complete question artifact'
      )
      validateResults(tail, {
        role: Request === 'Product Questions' ? 'api-po' : 'api-qa',
        tickets: tail.filter((block) => block.name === ticket).length > 1 ? refs(tail) : undefined
      })
    }
  }
}
function validateResults(blocks: Block[], options: Options) {
  const { role, stage, tickets } = options
  stageFor(options)
  blocks.forEach(validateBlock)
  const first = blocks[0]
  check(first, 'Empty result')
  if (first.name === 'Blocked') {
    check(
      first.fields.Role === role &&
        (blocks.length === 1 || (blocks.length === 2 && blocks[1]?.name === assets)),
      'Expected one blocker from the requested role'
    )
    return
  }
  if (role === 'api-delivery') {
    check(first.name === 'Delivery Result', 'Expected Delivery Result')
    deliveryResult(blocks)
    return
  }
  const allowed: readonly string[] = roles[role]
  const records = [...blocks]
  let count = 0
  while (records[0]) {
    const result = records[0]
    records.shift()
    count++
    check(allowed.includes(result.name), 'Unexpected result for ' + role + ': ' + result.name)
    if (stage && role === 'api-review') {
      check(
        (stage === 'review-feedback') === (result.name === 'Feedback Ruling'),
        'Arbitration and source review are distinct'
      )
    }
    if (result.name === 'Specification Ready') {
      check(
        stage !== 'intent' && stage !== 'advice-answer',
        'Specification Ready requires an explicit PM approval transition'
      )
    }
    if (result.fields.Pass && stage) {
      // An initial QA may follow a correction pass at source review.
      const pass = stage === 'review' || stage === 'qa' ? 'initial' : 'correction'
      // A rejected SQ resumes the pass that asked it.
      if (stage !== 'qa-resume' && !(tickets && tickets.length > 1 && pass === 'correction'))
        check(result.fields.Pass === pass, 'Wrong pass for stage ' + stage)
    }
    if (records[0]?.name === assets) records.shift()
    if (ticketed.has(result.name)) {
      const revision = records.shift()
      check(
        revision?.name === ticket && revision.fields.Spec === specOf(result),
        'Missing or mismatched ticket for ' + result.name
      )
    }
  }
  const actual = refs(blocks)
  check(
    new Set(named(blocks, ticket).map(specOf)).size === actual.length,
    'Duplicate ticket for a single spec'
  )
  const projection = first.name === 'Test Feedback' || first.name === 'Feedback Ruling'
  if (
    projection ||
    named(blocks, 'Test Feedback').length ||
    named(blocks, 'Feedback Ruling').length
  )
    check(named(blocks, first.name).length === count, 'Do not mix feedback and ready states')
  if (tickets) {
    check(actual.length === count, 'Every linked member must have a ticket')
    if (projection && tickets.every((id) => id.includes('#'))) {
      check(
        actual.every((id) => tickets.includes(id)),
        'Feedback outside linked batch'
      )
    } else matchRefs(actual, tickets)
  } else check(count === 1, 'Multiple results require --tickets')
  const evidence = named(blocks, assets)
  check(
    evidence.length === 0 ||
      (evidence.length === count &&
        evidence.every((block) => block.fields.text === evidence[0]?.fields.text)),
    'Inconsistent PM Visual Assets'
  )
}
export function validateResult(text: string, options: Options) {
  const blocks = parse(text)
  validateResults(blocks, options)
  return blocks
}

export function validateExchange(
  text: string,
  options: Options,
  edits: ReturnType<typeof verify> = []
) {
  const delimiter = '\nBEGIN ROLE RESULT\n'
  const normalized = text.replaceAll('\r\n', '\n')
  const boundary = normalized.lastIndexOf(delimiter)
  check(boundary >= 0, 'Expected BEGIN ROLE RESULT after the request')
  // Saved exchanges retain their original skill line and snapshot identity.
  const request = readEnvelope(normalized.slice(0, boundary), options, true)
  // After accepted SQs the response may legitimately advance an active revision.
  const revising = options.stage === 'spec-change' || options.stage === 'approve-change'
  const responseText = normalized.slice(boundary + delimiter.length)
  const response = parse(responseText)
  const nextRefs = refs(response)
  const expected = revising ? (nextRefs.length > 1 ? nextRefs : undefined) : options.tickets
  validateResults(response, { ...options, tickets: expected })
  for (const { file, spec } of edits) {
    const owner = named(response, 'Test Ready').find((block) => specOf(block) === spec)
    check(
      owner && csv(owner.fields.Test).includes(file),
      'Missing transverse Test Ready for ' + file
    )
  }
  const visual = named(request, assets)[0]
  check(named(response, assets)[0]?.fields.text === visual?.fields.text, 'PM Visual Assets changed')
  if (response[0].name === 'Blocked') return
  if (options.stage === 'advice-request')
    check(
      response[0].fields['Responds to'] ===
        named(request, 'Technical Question For api-dev')[0]?.fields.ID,
      'Wrong technical question'
    )
  const before = named(request, ticket)
  const after = named(response, ticket)
  if (!before.length && after.length)
    check(
      response
        .filter((block) => block.name === 'Specification Ready')
        .every((block) => block.fields.Addresses === 'none'),
      'Unexpected correction IDs on initial specification'
    )
  if (!before.length || !after.length) return
  const interruption = ['Test Feedback', 'Feedback Ruling'].includes(response[0].name)
  if (!interruption) check(after.length === before.length, 'Changed active ticket count')
  if (response[0].name === 'Feedback Ruling') {
    check(named(request, 'Test Feedback').length === after.length, 'Missing arbitration')
  }
  for (const next of after) {
    const spec = next.fields.Spec
    const prev = before.find((block) => block.fields.Spec === spec)
    check(prev, 'No active ticket for ' + spec)
    const changed =
      revising && named(request, 'Spec Questions').some((block) => specOf(block) === spec)
    if (changed)
      check(
        next.fields['From revision'] === prev.fields['To revision'] &&
          next.fields.ID !== prev.fields.ID,
        'Accepted SQ requires the next revision'
      )
    else check(next.source === prev.source, 'Ticket differs from the active ticket')
    const result = response.find((block) => ticketed.has(block.name) && specOf(block) === spec)
    check(result, 'Missing result for ' + spec)
    const ids =
      result.fields.Addresses && result.fields.Addresses !== 'none'
        ? csv(result.fields.Addresses)
        : []
    const issues = request.filter((block) => specOf(block) === spec)
    const previousTests = named(issues, 'Test Ready')[0]
    const report = named(issues, 'Test Feedback')[0]
    if (result.name === 'Review Go' || result.name === 'Review Ko') {
      check(
        result.fields.Target === named(issues, 'Implementation Ready')[0]?.fields.Target,
        'Review target differs from implementation'
      )
    }
    if (result.name === 'Implementation Ready') {
      check(
        previousTests && previousTests.fields.Test === result.fields.Test,
        'Implementation must preserve every test path'
      )
    }
    if (result.name === 'Test Feedback') {
      for (const item of result.items) {
        const earlier = report?.items.find(
          (old) =>
            old.fields.File === item.fields.File && old.fields.Observed === item.fields.Observed
        )
        if (earlier) check(earlier.id === item.id, 'Repeated test feedback must retain its ID')
        const previous = report?.items.find((old) => old.id === item.id)
        if (previous)
          check(
            previous.fields.File === item.fields.File && previous.fields.Rule === item.fields.Rule,
            'Reused feedback ID for a different issue'
          )
      }
      continue
    }
    if (result.name === 'Feedback Ruling') {
      check(
        report &&
          report.items.length === result.items.length &&
          result.items.every((item) => report.items.some((old) => old.id === item.id)),
        'Ruling must cover the disputed feedback'
      )
      continue
    }
    if (result.name === 'Test Ready') {
      feedbackHistory(issues, result)
      if (options.stage === 'test-feedback') {
        check(
          previousTests &&
            previousTests.fields.Addresses === result.fields.Addresses &&
            previousTests.fields.Contracts === result.fields.Contracts,
          'Lost correction or contract during feedback'
        )
        if (!report)
          check(previousTests.source === result.source, 'Changed unaffected member during feedback')
        if (result.items.every((item) => item.fields.Decision === 'keep')) {
          check(
            result.fields.Test === previousTests.fields.Test,
            'A refusal must retain the test list'
          )
        }
        continue
      }
      if (previousTests)
        check(
          isDeepStrictEqual(previousTests.items, result.items),
          'Changed feedback outside the TF decision stage'
        )
    }
    const trigger = issues.filter((block) =>
      ['Review Ko', 'QA Ko', 'Spec Questions'].includes(block.name)
    )
    const correctionBatch =
      before.length > 1 &&
      request.some((block) => ['Review Ko', 'QA Ko', 'Spec Questions'].includes(block.name))
    if (correctionBatch && !trigger.length) {
      const retained = issues.find((block) => block.name === result.name)
      if (retained)
        check(retained.source === result.source, 'Untouched member differs from its retained state')
      continue
    }
    if (trigger.length && result.fields.Pass && options.stage !== 'qa-resume')
      check(result.fields.Pass === 'correction', 'Wrong pass on a corrected spec')
    const preceding = trigger.find((block) => block.name === result.name)
    for (const finding of preceding?.items ?? []) {
      const sameFinding = result.items.find((item) =>
        Object.entries(finding.fields).every(
          ([key, value]) => key === 'Required correction' || item.fields[key] === value
        )
      )
      if (sameFinding) check(sameFinding.id === finding.id, 'Unchanged finding must keep its ID')
    }
    const addressed: string[] = []
    const qaCorrection = options.stage === 'test-qa' || options.stage === 'implementation-qa'
    const reviewCorrection =
      options.stage === 'test-review' || options.stage === 'implementation-review'
    if (qaCorrection || reviewCorrection) {
      const reports = named(issues, qaCorrection ? 'QA Ko' : 'Review Ko')
      addressed.push(...reports.flatMap((block) => block.items.map((item) => item.id)))
      if (previousTests)
        addressed.push(
          ...activeCorrections(previousTests).filter(
            (id) => options.stage !== 'test-qa' || id.startsWith('SQ-')
          )
        )
    }
    if (options.stage === 'implementation' || options.stage === 'test') {
      for (const state of issues.filter((block) =>
        ['Specification Ready', 'Test Ready'].includes(block.name)
      )) {
        if (state.fields.Addresses !== 'none') addressed.push(...csv(state.fields.Addresses))
      }
    }
    if (changed) {
      const candidates = issues
        .filter((block) => block.name === 'Spec Questions')
        .flatMap((block) => block.items.map((item) => item.id))
      check(
        ids.some((id) => candidates.includes(id)) && ids.every((id) => candidates.includes(id)),
        'Missing or unknown accepted SQ'
      )
    } else if (result.fields.Addresses !== undefined) {
      check(
        addressed.every((id) => ids.includes(id)) && ids.every((id) => addressed.includes(id)),
        'Missing or unexpected correction ID in Addresses'
      )
    }
  }
}

// Delivery records the approved scope at dispatch. A worker cannot extend it on return.
function genericGrants(request: Block[], approvals: string[] = []) {
  const grants: Record<string, string> = {}
  // The leading group selects the approved specs or the owners of the current findings.
  const trigger = request.find((block) => block.name !== 'Delivery Recovery')
  const affected = request.filter((block) => block.name === trigger?.name).map(specOf)
  for (const approval of approvals) {
    const [ref, file, ...rest] = approval.split('=')
    const active = named(request, ticket).find((block) => ticketRef(block) === ref)
    const spec = active?.fields.Spec
    check(
      spec &&
        spec.startsWith('apps/api/docs/specifications/transverse/') &&
        affected.includes(spec),
      'Generic tests require an active, qualified transverse ticket'
    )
    check(
      file && !rest.length && isGenericSuite('api', file) && !Object.hasOwn(grants, file),
      'Expected one distinct generic test or support path per --allow-generic'
    )
    grants[file] = spec
  }
  return grants
}

if (import.meta.main) {
  try {
    const { values } = parseArgs({
      options: {
        'allow-generic': { multiple: true, type: 'string' },
        envelope: { type: 'boolean' },
        exchange: { type: 'boolean' },
        role: { type: 'string' },
        snapshot: { type: 'string' },
        stage: { type: 'string' },
        tickets: { type: 'string' }
      }
    })
    check(
      values.role && Object.hasOwn(roles, values.role),
      'Use --role with a registered api-* role'
    )
    check(!(values.envelope && values.exchange), 'Select envelope or exchange')
    const options = {
      role: values.role as Role,
      stage: values.stage as Stage | undefined,
      tickets: values.tickets !== undefined ? csv(values.tickets) : undefined
    }
    const text = readFileSync(0, 'utf8')
    const writer =
      options.role === 'api-dev' || options.role === 'api-tdd' ? options.role : undefined
    const approvals = values['allow-generic']
    check(
      !approvals || (writer === 'api-tdd' && values.envelope),
      '--allow-generic only applies to TDD dispatch'
    )
    let snapshot
    if (writer && (values.envelope || values.exchange)) {
      check(
        values.snapshot,
        'TDD and Dev dispatch and receipt require --snapshot <fresh private path>'
      )
      snapshot = { path: values.snapshot, writer } as const
    }
    if (values.exchange) {
      let edits: ReturnType<typeof verify> = []
      if (snapshot) {
        const input = text.replaceAll('\r\n', '\n')
        edits = verify(
          snapshot.path,
          input.slice(0, input.lastIndexOf('\nBEGIN ROLE RESULT\n')),
          snapshot.writer
        )
      }
      validateExchange(text, options, edits)
    } else if (values.envelope) {
      const request = validateEnvelope(text, options)
      if (snapshot) capture(snapshot.path, text, snapshot.writer, genericGrants(request, approvals))
    } else validateResult(text, options)
    console.log('Artifact validation passed')
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}
