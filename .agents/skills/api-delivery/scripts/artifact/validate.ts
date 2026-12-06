import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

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
  intent: ['api-po', 'PM Intent'],
  'product-answer': ['api-po', 'Product Questions', 'PM Answers'],
  'advice-request': ['api-dev-advice', 'Technical Question For api-dev'],
  'advice-answer': ['api-po', 'Technical Question For api-dev', 'Technical Specification Advice'],
  'spec-change': ['api-po', 'Spec Questions', 'PM Decision'],
  'approve-change': ['api-po', 'Spec Questions', 'PM Decision', 'Product Questions', 'PM Answers'],
  test: ['api-tdd', 'Specification Ready'],
  'test-review': ['api-tdd', 'Review Ko', 'Test Ready'],
  'test-qa': ['api-tdd', 'QA Ko'],
  implementation: ['api-dev', 'Test Ready'],
  'implementation-review': ['api-dev', 'Review Ko', 'Test Ready'],
  'implementation-qa': ['api-dev', 'QA Ko', 'Test Ready'],
  review: ['api-review', 'Implementation Ready'],
  'review-spec-change': ['api-review', 'Implementation Ready'],
  'review-correction': ['api-review', 'Review Ko', 'Implementation Ready', 'Test Ready'],
  'review-qa': ['api-review', 'QA Ko', 'Implementation Ready', 'Test Ready'],
  qa: ['api-qa', 'Implementation Ready', 'Review Go'],
  'qa-correction': ['api-qa', 'QA Ko', 'Implementation Ready', 'Review Go'],
  'qa-resume': ['api-qa', 'Spec Questions', 'PM Decision', 'Implementation Ready', 'Review Go'],
  'qa-spec-change': ['api-qa', 'Spec Questions', 'PM Decision', 'Implementation Ready', 'Review Go']
} as const
export type Stage = keyof typeof inputs
const modes: Partial<Record<Role, [string, string]>> = {
  'api-po': ['api-specifications', 'authoring'],
  'api-dev-advice': ['api-feature', 'technical-advice'],
  'api-tdd': ['api-test', 'test'],
  'api-dev': ['api-feature', 'implementation'],
  'api-review': ['api-review', 'source-review'],
  'api-qa': ['api-specifications', 'qa']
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

export function validateEnvelope(text: string, options: Options) {
  const expected = stageFor(options)
  check(expected.length > 0, 'An envelope requires a stage')
  const [skill, mode, ...body] = text.trim().replaceAll('\r\n', '\n').split('\n')
  const binding = modes[options.role]
  check(
    binding && skill === '$' + binding[0] && mode === 'Mode: ' + binding[1],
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

  for (const name of expected) {
    const group: Block[] = []
    while (main[0]?.name === name) group.push(main.shift()!)
    check(group.length > 0, 'Missing or misordered ' + name)
    if (ticketed.has(name)) {
      const covered = group.map(specOf)
      check(
        new Set(covered).size === covered.length && covered.every((spec) => specs.includes(spec)),
        'Wrong spec coverage for ' + name
      )
      const projection = ['Review Ko', 'QA Ko', 'Spec Questions'].includes(name)
      check(projection || covered.length === specs.length, 'Missing linked state for ' + name)
    } else check(group.length === 1, 'Duplicate ' + name)
  }
  check(main.length === 0, 'Unexpected envelope artifact ' + main[0]?.name)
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
    for (const report of named(blocks, 'Review Ko')) {
      const test = named(blocks, 'Test Ready').find((block) => specOf(block) === specOf(report))!
      const addressed = csv(test.fields.Addresses)
      check(
        report.items.every(
          (item) => item.fields.Owner === 'api-dev' || addressed.includes(item.id)
        ),
        'Unrelated finding in implementation projection'
      )
      check(
        addressed
          .filter((id) => id.startsWith('CR-'))
          .every((id) => report.items.some((item) => item.id === id)),
        'Omitted finding addressed by tests'
      )
    }
  }
  for (const report of named(blocks, 'QA Ko')) {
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
        sameSpec.find((block) => block.name === 'Implementation Ready')!.fields.Addresses
      )
      check(
        report.items.some((item) => answerIds.includes(item.id)),
        'Implementation lacks an accepted SQ'
      )
      check(
        sameSpec.find((block) => block.name === 'Review Go')!.fields.Pass === 'correction',
        'Amended spec requires corrected review'
      )
    }
  }
  if (options.stage === 'review-correction') {
    for (const report of named(blocks, 'Review Ko')) {
      const sameSpec = blocks.filter((block) => specOf(block) === specOf(report))
      const tests = sameSpec.find((block) => block.name === 'Test Ready')!
      const implementation = sameSpec.find((block) => block.name === 'Implementation Ready')!
      const testIds = csv(tests.fields.Addresses)
      const implementationIds = csv(implementation.fields.Addresses)
      check(
        report.items.every((item) =>
          (item.fields.Owner === 'api-tdd' ? testIds : implementationIds).includes(item.id)
        ),
        'Stale corrected state for source review'
      )
      check(
        testIds.filter((id) => /^(QA|SQ)-/.test(id)).every((id) => implementationIds.includes(id)),
        'Implementation lost an active QA or SQ correction'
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
  if (Status === 'QA Go')
    check(Request === 'none' && Blocker === 'none' && !tail.length, 'Invalid QA Go delivery result')
  else if (Status === 'Blocked') {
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
    if (Request === 'PM Intent boundary')
      check(!tail.length, 'Unexpected boundary-question artifact')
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
  while (records.length) {
    const result = records.shift()!
    count++
    check(allowed.includes(result.name), 'Unexpected result for ' + role + ': ' + result.name)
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
  if (tickets) {
    check(actual.length === count, 'Every linked member must have a ticket')
    matchRefs(actual, tickets)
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

export function validateExchange(text: string, options: Options) {
  const delimiter = '\nBEGIN ROLE RESULT\n'
  const normalized = text.replaceAll('\r\n', '\n')
  const boundary = normalized.lastIndexOf(delimiter)
  check(boundary >= 0, 'Expected BEGIN ROLE RESULT after the request')
  const request = validateEnvelope(normalized.slice(0, boundary), options)
  // After accepted SQs the response may legitimately advance an active revision.
  const revising = options.stage === 'spec-change' || options.stage === 'approve-change'
  const responseText = normalized.slice(boundary + delimiter.length)
  const response = parse(responseText)
  const nextRefs = refs(response)
  const expected = revising ? (nextRefs.length > 1 ? nextRefs : undefined) : options.tickets
  validateResults(response, { ...options, tickets: expected })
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
  check(after.length === before.length, 'Changed active ticket count')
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
    const result = response.find((block) => allowedMain(block) && specOf(block) === spec)!
    const ids =
      result.fields.Addresses && result.fields.Addresses !== 'none'
        ? csv(result.fields.Addresses)
        : []
    const issues = request.filter((block) => specOf(block) === spec)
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
    if (result.name === 'Implementation Ready') {
      const tests = issues.find((block) => block.name === 'Test Ready')
      check(
        tests && tests.fields.Test === result.fields.Test,
        'Implementation must preserve every public test path'
      )
    }
    const addressed: string[] = []
    if (['test-qa', 'implementation-qa'].includes(options.stage!))
      addressed.push(
        ...issues
          .filter((block) => block.name === 'QA Ko')
          .flatMap((block) => block.items.map((item) => item.id))
      )
    if (['test-review', 'implementation-review'].includes(options.stage!))
      addressed.push(
        ...issues
          .filter((block) => block.name === 'Review Ko')
          .flatMap((block) => block.items.map((item) => item.id))
      )
    if (['test-review', 'implementation-review', 'implementation-qa'].includes(options.stage!)) {
      for (const tests of issues.filter((block) => block.name === 'Test Ready'))
        addressed.push(...csv(tests.fields.Addresses).filter((id) => /^(QA|SQ)-/.test(id)))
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
function allowedMain(block: Block) {
  return ticketed.has(block.name)
}

if (import.meta.main) {
  try {
    const { values } = parseArgs({
      options: {
        role: { type: 'string' },
        tickets: { type: 'string' },
        stage: { type: 'string' },
        envelope: { type: 'boolean' },
        exchange: { type: 'boolean' }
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
    if (values.exchange) validateExchange(text, options)
    else if (values.envelope) validateEnvelope(text, options)
    else validateResult(text, options)
    console.log('Artifact validation passed')
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}
