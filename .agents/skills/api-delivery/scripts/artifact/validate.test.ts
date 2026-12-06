import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'

import { type Role } from './blocks.ts'
import { type Stage, validateEnvelope, validateExchange, validateResult } from './validate.ts'

const spec = 'apps/api/docs/specifications/v1/coach/roster.md'
const transverse = 'apps/api/docs/specifications/transverse/react-generation.md'
const tests =
  'apps/api/test/integrations/v1/roster.test.ts, packages/data/src/lib/react/api.test.tsx'
const target = 'apps/api/src/features/v1/features/coach'
const visual = 'PM Visual Assets\n- /tmp/PM example.png'
const wire = (...blocks: string[]) => blocks.join('\n\n')
function revision(path = spec, next = 1) {
  return [
    'Spec Revision Ticket',
    '- ID: SR-' + String(next).padStart(3, '0'),
    '- Spec: ' + path,
    '- From revision: ' + (next === 1 ? 'none' : next - 1),
    '- To revision: ' + next,
    '- Reason: Bound the listed organizations.',
    '- Scope:',
    '  - Honor the organization filter. Spec changes: lines 8-11.',
    '- Non-scope:',
    '  - Keep the existing authentication policy.'
  ].join('\n')
}
function approved(addresses = 'none') {
  return (
    'Specification Ready\n- Spec: ' +
    spec +
    '\n- Approval: explicit PM/user go\n- Addresses: ' +
    addresses
  )
}
function ready(kind: 'Test' | 'Implementation', addresses = 'none') {
  const section = kind === 'Test' ? '\n- Contracts: UC-001, EX-001' : '\n- Target: ' + target
  return (
    kind +
    ' Ready\n- Spec: ' +
    spec +
    '\n- Test: ' +
    tests +
    section +
    '\n- Addresses: ' +
    addresses +
    (kind === 'Test' ? '\n- Untestable findings: none' : '')
  )
}
function review(pass = 'initial') {
  return 'Review Go\n- Spec: ' + spec + '\n- Target: ' + target + '\n- Pass: ' + pass
}
function qa(pass = 'initial') {
  return (
    'QA Go\n- Spec: ' +
    spec +
    '\n- Pass: ' +
    pass +
    '\n- Evidence: Fastify inject returned only the seeded coach organization.'
  )
}
const failure =
  'QA Ko\n- Spec: ' +
  spec +
  '\n- Pass: initial\n- Findings:\n  - QA-001\n    - Contract: UC-001\n    - Expected: One organization.\n    - Observed: Two organizations.\n    - Evidence: GET roster returned a second seeded organization.\n    - Required correction: Scope the read.'
const cr =
  'Review Ko\n- Spec: ' +
  spec +
  '\n- Target: ' +
  target +
  '\n- Pass: correction\n- Findings:\n  - CR-001\n    - Owner: api-dev\n    - File: ' +
  target +
  '/routes.ts:7\n    - Rule: Use the public context.\n    - Observed: A private dependency.\n    - Required correction: Use the public export.'
const questions =
  'Spec Questions\n- SQ-001\n  - Spec: ' +
  spec +
  '\n  - Context: Unknown organization.\n  - Question: Require a 404?'
const decision =
  'PM Decision\nBEGIN PM DECISION\nSQ-001 accepted. Go on the described contract.\nEND PM DECISION'
const pq =
  'Product Questions\n- PQ-001\n  - Context: Revision 1 scopes the read.\n  - Question: Go or no-go?'
const pmAnswers = 'PM Answers\nBEGIN PM ANSWERS\nGo.\nEND PM ANSWERS'
const initial =
  'PM Intent\nBEGIN PM INTENT\nInvestigate the roster.\nMode: qa\nReview Go\nEND PM INTENT'
const bindings = {
  'api-tdd': '$api-test\nMode: test',
  'api-dev': '$api-feature\nMode: implementation',
  'api-po': '$api-specifications\nMode: authoring',
  'api-dev-advice': '$api-feature\nMode: technical-advice',
  'api-review': '$api-review\nMode: source-review',
  'api-qa': '$api-specifications\nMode: qa'
}
function exchange(
  role: Exclude<Role, 'api-delivery'>,
  stage: Stage,
  request: string[],
  result: string[],
  tickets?: string[]
) {
  return validateExchange(
    wire(bindings[role], ...request) + '\nBEGIN ROLE RESULT\n' + wire(...result),
    { role, stage, tickets }
  )
}
const sr = revision()

test('walks an initial delivery to QA, including explicit approval and two public tests', () => {
  exchange('api-po', 'intent', [initial], [pq])
  exchange('api-po', 'product-answer', [pq, pmAnswers], [approved(), sr])
  exchange('api-tdd', 'test', [approved(), sr], [ready('Test'), sr])
  exchange('api-dev', 'implementation', [ready('Test'), sr], [ready('Implementation'), sr])
  exchange('api-review', 'review', [ready('Implementation'), sr], [review(), sr])
  exchange('api-qa', 'qa', [ready('Implementation'), review(), sr], [qa(), sr])
  validateResult(
    'Delivery Result\n- Status: QA Go\n- Spec: ' +
      spec +
      '\n- Roles: api-po, api-tdd, api-dev, api-review, api-qa\n- Request: none\n- Blocker: none',
    { role: 'api-delivery' }
  )
})

test('requires a complete ordered envelope, matching role/mode and approval stage', () => {
  assert.throws(() => exchange('api-po', 'intent', [initial], [approved(), sr]))
  assert.throws(() => exchange('api-qa', 'qa', [review(), sr], [qa(), sr]))
  assert.throws(() => exchange('api-qa', 'qa', [review(), ready('Implementation'), sr], [qa(), sr]))
  assert.throws(() =>
    validateEnvelope(wire(bindings['api-po'], ready('Implementation'), review(), sr), {
      role: 'api-qa',
      stage: 'qa'
    })
  )
  assert.throws(() => validateResult(wire(qa(), sr), { role: 'api-review' }))
  assert.throws(() => validateResult(wire('prose', qa(), sr), { role: 'api-qa' }))
})

test('preserves ordered public paths, including the standalone exported OpenAPI contract', () => {
  const exporter = 'apps/api/scripts/openapi/generate.test.ts'
  validateResult(wire(ready('Test').replace(tests, exporter), sr), { role: 'api-tdd' })
  for (const bad of [
    tests + ', ' + exporter + '/../../x.test.ts',
    'apps/api/src/app/foo.test.ts',
    tests + ', packages/ui/src/Foo.test.tsx'
  ]) {
    assert.throws(() =>
      validateResult(wire(ready('Test').replace(tests, bad), sr), { role: 'api-tdd' })
    )
  }
  assert.throws(() =>
    exchange(
      'api-dev',
      'implementation',
      [ready('Test'), sr],
      [ready('Implementation').replace(tests, tests.split(',')[0] ?? ''), sr]
    )
  )
})

test('routes QA Ko through test, implementation, nested review repair and runtime QA', () => {
  const t = ready('Test', 'QA-001')
  const i = ready('Implementation', 'QA-001')
  const fixed = ready('Implementation', 'QA-001, CR-001')
  exchange('api-qa', 'qa', [ready('Implementation'), review(), sr], [failure, sr])
  exchange('api-tdd', 'test-qa', [failure, sr], [t, sr])
  exchange('api-dev', 'implementation-qa', [failure, t, sr], [i, sr])
  exchange('api-review', 'review-qa', [failure, i, t, sr], [cr, sr])
  exchange('api-dev', 'implementation-review', [cr, t, sr], [fixed, sr])
  exchange('api-review', 'review-correction', [cr, fixed, t, sr], [review('correction'), sr])
  exchange(
    'api-qa',
    'qa-correction',
    [failure, fixed, review('correction'), sr],
    [qa('correction'), sr]
  )
  const tddCr = cr.replace('Owner: api-dev', 'Owner: api-tdd')
  exchange('api-tdd', 'test-review', [tddCr, t, sr], [ready('Test', 'QA-001, CR-001'), sr])
  assert.throws(() =>
    exchange('api-tdd', 'test-review', [cr, t, sr], [ready('Test', 'QA-001, CR-001'), sr])
  )
})

test('rejects stale reviews, missing or invented correction IDs, and renumbered unresolved findings', () => {
  const correct = ready('Implementation', 'QA-001')
  for (const id of ['none', 'QA-001, QA-999']) {
    assert.throws(() => exchange('api-tdd', 'test-qa', [failure, sr], [ready('Test', id), sr]))
    assert.throws(() =>
      exchange(
        'api-dev',
        'implementation-qa',
        [failure, ready('Test', 'QA-001'), sr],
        [ready('Implementation', id), sr]
      )
    )
  }
  assert.throws(() =>
    exchange('api-dev', 'implementation-qa', [failure, ready('Test'), sr], [correct, sr])
  )
  assert.throws(() =>
    exchange(
      'api-review',
      'review-qa',
      [failure, ready('Implementation'), ready('Test', 'QA-001'), sr],
      [review('correction'), sr]
    )
  )
  assert.throws(() =>
    exchange(
      'api-review',
      'review-correction',
      [cr, correct, ready('Test', 'QA-001'), sr],
      [review('correction'), sr]
    )
  )
  assert.throws(() =>
    exchange('api-qa', 'qa-correction', [failure, correct, review(), sr], [qa('correction'), sr])
  )
  assert.throws(() =>
    exchange(
      'api-qa',
      'qa-correction',
      [failure, ready('Implementation'), review('correction'), sr],
      [qa('correction'), sr]
    )
  )
  assert.throws(() =>
    exchange(
      'api-qa',
      'qa-correction',
      [failure, correct, review('correction'), sr],
      [failure.replace('QA-001', 'QA-002').replace('Pass: initial', 'Pass: correction'), sr]
    )
  )
})

test('separates rejected SQ resumption from an explicitly approved amendment', () => {
  exchange(
    'api-qa',
    'qa-resume',
    [questions, decision.replace('accepted', 'rejected'), ready('Implementation'), review(), sr],
    [qa(), sr]
  )
  exchange('api-po', 'spec-change', [questions, decision, sr], [pq])
  exchange(
    'api-po',
    'approve-change',
    [questions, decision, pq, pmAnswers, sr],
    [approved('SQ-001'), revision(spec, 2)]
  )
  exchange(
    'api-tdd',
    'test',
    [approved('SQ-001'), revision(spec, 2)],
    [ready('Test', 'SQ-001'), revision(spec, 2)]
  )
  exchange(
    'api-qa',
    'qa-spec-change',
    [
      questions,
      decision,
      ready('Implementation', 'SQ-001'),
      review('correction'),
      revision(spec, 2)
    ],
    [qa('correction'), revision(spec, 2)]
  )
  assert.throws(() =>
    exchange('api-po', 'spec-change', [questions, decision, sr], [approved('SQ-001'), sr])
  )
  assert.throws(() =>
    exchange(
      'api-po',
      'spec-change',
      [questions, decision, sr],
      [approved('SQ-008'), revision(spec, 2)]
    )
  )
})

test('matches TQ to one answer and treats visual assets and tickets as verbatim annexes', () => {
  const tq =
    'Technical Question For api-dev\n- ID: TQ-001\n- Target: roster\n- Spec: ' +
    spec +
    '\n- Context: Filter.\n- Questions:\n  1. Can the repository scope this?'
  const advice =
    'Technical Specification Advice\n- Responds to: TQ-001\n- Answers: Yes.\n- References: repository\n- Risks or open questions: none'
  exchange('api-dev-advice', 'advice-request', [tq, visual], [advice, visual])
  assert.throws(() => exchange('api-po', 'advice-answer', [tq, advice.replace('001', '002')], [pq]))
  assert.throws(() =>
    exchange(
      'api-dev',
      'implementation',
      [ready('Test'), visual, sr],
      [ready('Implementation'), sr]
    )
  )
  assert.throws(() =>
    exchange(
      'api-dev',
      'implementation',
      [ready('Test'), sr],
      [ready('Implementation'), sr.replace('organizations.', 'athletes.')]
    )
  )
})

test('requires exactly one result per spec-qualified member and consistent assets across linked members', () => {
  const refs = [spec + '#SR-001', transverse + '#SR-001']
  const batch = 'Linked SR Batch\n- Reason: Coupled public export.\n- Tickets: ' + refs.join(', ')
  const other = (text: string) => text.replaceAll(spec, transverse)
  const request = [ready('Test'), other(ready('Test')), visual, batch, sr, revision(transverse)]
  const response = [
    ready('Implementation'),
    visual,
    sr,
    other(ready('Implementation')),
    visual,
    revision(transverse)
  ]
  exchange('api-dev', 'implementation', request, response, refs)
  assert.throws(() => exchange('api-dev', 'implementation', request, response.slice(0, 3), refs))
  assert.throws(() =>
    exchange(
      'api-dev',
      'implementation',
      request,
      response.filter((_, index) => index !== 4),
      refs
    )
  )
  assert.throws(() =>
    exchange('api-dev', 'implementation', request, response, ['SR-001', 'SR-001'])
  )
  assert.throws(() =>
    exchange(
      'api-dev',
      'implementation',
      request,
      response.map((value, index) => (index === 4 ? visual.replace('example', 'other') : value)),
      refs
    )
  )
})

test('CLI validates stdin and signals a malformed role or input with nonzero exit', () => {
  const path = new URL('./validate.ts', import.meta.url).pathname
  const run = (args: string[], input: string) =>
    spawnSync(process.execPath, [path, ...args], { input, encoding: 'utf8' })
  assert.equal(run(['--role', 'api-review'], wire(review(), sr)).status, 0)
  assert.notEqual(run(['--role', 'api-qa'], wire(review(), sr)).status, 0)
  assert.notEqual(run(['--role', 'api-qa', '--envelope'], '').status, 0)
})

test('preserves the prior correction of an untouched linked spec on a subsequent pass', () => {
  const refs = [spec + '#SR-001', transverse + '#SR-001']
  const batch = 'Linked SR Batch\n- Reason: Coupled public export.\n- Tickets: ' + refs.join(', ')
  const other = (text: string) => text.replaceAll(spec, transverse)
  const fix = cr.replace('Owner: api-dev', 'Owner: api-tdd')
  const first = [other(fix), ready('Test'), other(ready('Test')), batch, sr, revision(transverse)]
  exchange(
    'api-tdd',
    'test-review',
    first,
    [ready('Test'), sr, other(ready('Test', 'CR-001')), revision(transverse)],
    refs
  )
  const second = [
    fix.replace('CR-001', 'CR-002'),
    ready('Test'),
    other(ready('Test', 'CR-001')),
    batch,
    sr,
    revision(transverse)
  ]
  const result = [ready('Test', 'CR-002'), sr, other(ready('Test', 'CR-001')), revision(transverse)]
  exchange('api-tdd', 'test-review', second, result, refs)
  assert.throws(() =>
    exchange(
      'api-tdd',
      'test-review',
      second,
      result.map((value, index) => (index === 2 ? other(ready('Test')) : value)),
      refs
    )
  )
})
