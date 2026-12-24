import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'

import { type Role } from './blocks.ts'
import { type Stage, validateEnvelope, validateExchange, validateResult } from './validate.ts'

const spec = 'apps/api/docs/specifications/v1/coach/roster.md'
const transverse = 'apps/api/docs/specifications/transverse/react-generation.md'
const tests =
  'apps/api/test/integrations/v1/roster.test.ts, apps/api/src/features/v1/features/coach/features/roster/feature.test.ts'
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
  const section =
    kind === 'Test'
      ? '\n- Impact: Mount, HTTP and React change. SQL and shared infrastructure unchanged.\n- Evidence: Red: GET roster returned 404 during pnpm test.\n- Contracts: UC-001, EX-001\n- Feedback: none'
      : '\n- Target: ' + target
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
const internal = 'apps/api/src/app/buildApp.test.ts'
const testFinding = cr
  .replace('Owner: api-dev', 'Owner: api-tdd')
  .replace(target + '/routes.ts', internal)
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
  'api-dev': '$api-dev\nMode: implementation',
  'api-dev-advice': '$api-dev\nMode: technical-advice',
  'api-po': '$api-po\nMode: authoring',
  'api-qa': '$api-qa\nMode: qa',
  'api-review': '$api-review\nMode: source-review',
  'api-tdd': '$api-tdd\nMode: test'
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

test('walks an initial delivery to QA, including explicit approval and two suites', () => {
  exchange('api-po', 'intent', [initial], [pq])
  exchange('api-po', 'product-answer', [pq, pmAnswers], [approved(), sr])
  exchange('api-tdd', 'test', [approved(), sr], [ready('Test'), sr])
  exchange('api-dev', 'implementation', [ready('Test'), sr], [ready('Implementation'), sr])
  exchange('api-review', 'review', [ready('Implementation'), ready('Test'), sr], [review(), sr])
  exchange('api-qa', 'qa', [ready('Implementation'), review(), sr], [qa(), sr])
  validateResult(
    'Delivery Result\n- Status: QA Go\n- Spec: ' +
      spec +
      '\n- Roles: api-po, api-tdd, api-dev, api-review, api-qa\n- Request: none\n- Blocker: none',
    { role: 'api-delivery' }
  )
})

test('QA Go needs an identified API spec and both independent roles', () => {
  const result = (path: string, roles: string) =>
    validateResult(
      `Delivery Result
- Status: QA Go
- Spec: ${path}
- Roles: ${roles}
- Request: none
- Blocker: none`,
      { role: 'api-delivery' }
    )
  const roles = 'api-po, api-tdd, api-dev, api-review, api-qa'
  result(spec + ', ' + transverse, roles)
  assert.throws(() => result('unknown', roles))
  for (const missing of ['none', 'api-qa', 'api-review', 'api-po, api-dev'])
    assert.throws(() => result(spec, missing))
})

test('implementation and review share a production target through QA', () => {
  const built = ready('Implementation')
  const different = 'packages/data-react/src/lib/rtk/api/apiSlice.ts'
  for (const file of [internal, 'apps/api/test/fixtures/env.ts']) {
    for (const result of [built, review(), cr]) {
      const role = result === built ? 'api-dev' : 'api-review'
      const invalid = result.replace('- Target: ' + target, '- Target: ' + file)
      assert.throws(() => validateResult(wire(invalid, sr), { role }), /target/i)
    }
  }
  for (const verdict of [review(), cr.replace('Pass: correction', 'Pass: initial')]) {
    const wrong = verdict.replace(target, different)
    assert.throws(
      () => exchange('api-review', 'review', [built, ready('Test'), sr], [wrong, sr]),
      /target/i
    )
  }
  assert.throws(
    () => exchange('api-qa', 'qa', [built, review().replace(target, different), sr], [qa(), sr]),
    /target/i
  )
})

test('linked QA matches each review target by spec even when blocks are reordered', () => {
  const refs = [spec + '#SR-001', transverse + '#SR-001']
  const batch = 'Linked SR Batch\n- Reason: Coupled public export.\n- Tickets: ' + refs.join(', ')
  const client = 'packages/data-react/src/lib/rtk'
  const other = (text: string) =>
    text.replace(spec, transverse).replace('- Target: ' + target, '- Target: ' + client)
  const run = (verdict: string) =>
    exchange(
      'api-qa',
      'qa',
      [
        ready('Implementation'),
        other(ready('Implementation')),
        verdict,
        review(),
        batch,
        sr,
        revision(transverse)
      ],
      [qa(), sr, other(qa()), revision(transverse)],
      refs
    )
  run(other(review()))
  assert.throws(() => run(review().replace(spec, transverse)), /target/i)
})

test('a later Dev-only correction can reuse tests with proven earlier CRs', () => {
  const initial = testFinding.replace('Pass: correction', 'Pass: initial')
  const later = cr.replace('CR-001', 'CR-002')
  const t = ready('Test', 'CR-001')
  const i = ready('Implementation', 'CR-001')
  const fixed = ready('Implementation', 'CR-002')
  exchange('api-review', 'review', [ready('Implementation'), ready('Test'), sr], [initial, sr])
  exchange('api-tdd', 'test-review', [initial, ready('Test'), sr], [t, sr])
  exchange('api-dev', 'implementation-review', [initial, t, sr], [i, sr])
  exchange('api-review', 'review-correction', [initial, i, t, sr], [later, sr])
  const correct = (input: string[], result = fixed) =>
    exchange('api-dev', 'implementation-review', [...input, sr], [result, sr])
  correct([later, i, t])
  exchange('api-review', 'review-correction', [later, fixed, t, sr], [review('correction'), sr])
  assert.throws(() => correct([later, t]))
  assert.throws(() => correct([later, ready('Implementation'), t]))
  assert.throws(() => correct([later, i.replace(tests, internal), t]))
  assert.throws(() => correct([later, i.replace('- Target: ' + target, '- Target: apps/api'), t]))
  assert.throws(() => correct([later.replace('Pass: correction', 'Pass: initial'), i, t]))
  assert.throws(() => correct([later, i, ready('Test', 'CR-001, CR-003')]))
  assert.throws(() => correct([later, i, t], i))
  assert.throws(() => correct([later, i, t], ready('Implementation', 'CR-001, CR-002')))
  const incomplete = testFinding.replace('CR-001', 'CR-003')
  const prior = ready('Implementation', 'CR-001, CR-003')
  const current = ready('Test', 'CR-001, CR-003')
  assert.throws(() => correct([incomplete, prior, current], ready('Implementation', 'CR-003')))
})

test('linked Dev-only evidence stays scoped to the corrected member and retains QA and SQ', () => {
  const refs = [spec + '#SR-001', transverse + '#SR-001']
  const batch = 'Linked SR Batch\n- Reason: Coupled tests.\n- Tickets: ' + refs.join(', ')
  const other = (text: string) => text.replace(spec, transverse)
  const prior = ready('Implementation', 'SQ-003, QA-001, CR-001')
  const tests = ready('Test', 'SQ-003, QA-001, CR-001')
  const pending = cr.replace('CR-001', 'CR-002')
  const run = (proof: string, ids: string) =>
    exchange(
      'api-dev',
      'implementation-review',
      [pending, proof, tests, other(ready('Test')), batch, sr, revision(transverse)],
      [ready('Implementation', ids), sr, other(ready('Implementation')), revision(transverse)],
      refs
    )
  run(prior, 'SQ-003, QA-001, CR-002')
  assert.throws(() => run(other(prior), 'SQ-003, QA-001, CR-002'))
  assert.throws(() => run(prior, 'CR-002'))
})

test('reads former skill names only in complete exchanges with the matching role and mode', () => {
  const cases = [
    ['api-po', 'intent', 'api-specifications', initial, pq],
    ['api-tdd', 'test', 'api-test', wire(approved(), sr), wire(ready('Test'), sr)],
    [
      'api-dev',
      'implementation',
      'api-feature',
      wire(ready('Test'), sr),
      wire(ready('Implementation'), sr)
    ],
    [
      'api-qa',
      'qa',
      'api-specifications',
      wire(ready('Implementation'), review(), sr),
      wire(qa(), sr)
    ]
  ] as const
  for (const [role, stage, former, request, result] of cases) {
    const options = { role, stage }
    const original = wire(bindings[role].replace(role, former), request)
    const saved = original + '\nBEGIN ROLE RESULT\n' + result
    assert.throws(() => validateEnvelope(original, options), /Wrong skill/)
    validateExchange(saved, options)
    assert.throws(() => validateExchange(saved.replace('Mode: ', 'Mode: other-'), options))
  }
})

test('only the host can ask for an issue ID', () => {
  const request =
    'Delivery Result\n- Status: Awaiting PM\n- Spec: unknown\n- Roles: none\n- Request: issue ID\n- Blocker: none'
  const validate = (input: string) => validateResult(input, { role: 'api-delivery' })
  assert.throws(() => validate(request))
  assert.throws(() => validate(request.replace('unknown', spec)))
  assert.throws(() => validate(request.replace('Roles: none', 'Roles: api-po')))
  assert.throws(() => validate(request.replace('Awaiting PM', 'QA Go')))
  assert.throws(() => validate(wire(request, pq)))
})

test('API artifacts follow the specification author’s path rules for every segment', () => {
  const validate = (path: string) =>
    validateResult(wire(approved().replace(spec, path), revision(path)), { role: 'api-po' })
  validate(spec.replace('coach/roster', 'coach2/roster-2'))
  validate(transverse)
  for (const path of [
    spec.replace('coach/', '2coach/'),
    spec.replace('roster.md', '2roster.md'),
    transverse.replace('react-generation', '2react-generation')
  ]) {
    assert.throws(() => validate(path), /Invalid API spec path/)
  }
})

test('pauses API delivery by dependency ID and keeps shared records outside local exchanges', () => {
  const wait = (status: string, id: string, tail = '') =>
    validateResult(
      'Delivery Result\n- Status: ' +
        status +
        '\n- Spec: unknown\n- Roles: api-po\n- Request: ' +
        id +
        '\n- Blocker: none' +
        tail,
      { role: 'api-delivery' }
    )
  for (const status of ['Awaiting PM', 'Awaiting Dependency']) {
    wait(status, 'DEP-001')
    for (const request of ['none', 'DEP-000', 'DEP-1', 'SR-001', 'DEP-001, DEP-002']) {
      assert.throws(() => wait(status, request))
    }
    assert.throws(() => wait(status, 'DEP-001', '\n' + sr))
  }
  assert.throws(() => wait('QA Go', 'DEP-001'))
  wait('Awaiting PM', 'version levels')
  assert.throws(() => wait('Awaiting Dependency', 'version levels'))
  assert.throws(() => wait('QA Go', 'version levels'))
  assert.throws(() => wait('Awaiting PM', 'version levels', '\n' + sr))
  assert.throws(() => exchange('api-po', 'intent', [initial], ['{"kind":"Dependency Intent"}']))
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
    'apps/api/src/app/buildApp.ts',
    'apps/api/dist/foo.test.ts',
    'apps/api/test/../src/foo.test.ts',
    'packages/data-react/node_modules/lib/foo.test.ts',
    'packages/data-typebox/scripts/generate.test.ts',
    'packages/db/src/utils/enumValues.test.ts',
    'packages/data-react-extra/src/lib/rtk/generated/endpoints.generated.test.ts',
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
  exchange('api-tdd', 'test-qa', [failure, ready('Test'), sr], [t, sr])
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
  const tddCr = testFinding
  exchange('api-tdd', 'test-review', [tddCr, t, sr], [ready('Test', 'QA-001, CR-001'), sr])
  assert.throws(() =>
    exchange('api-tdd', 'test-review', [cr, t, sr], [ready('Test', 'QA-001, CR-001'), sr])
  )
})

test('rejects stale reviews, missing or invented correction IDs, and renumbered unresolved findings', () => {
  const correct = ready('Implementation', 'QA-001')
  for (const id of ['none', 'QA-001, QA-999']) {
    assert.throws(() =>
      exchange('api-tdd', 'test-qa', [failure, ready('Test'), sr], [ready('Test', id), sr])
    )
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

test('review compares the active SQ and QA IDs across handoffs independently of CR owners', () => {
  const amendment = revision(spec, 2)
  const verify = (tests: string, implementation: string) =>
    exchange(
      'api-review',
      'review-spec-change',
      [ready('Implementation', implementation), ready('Test', tests), amendment],
      [review('correction'), amendment]
    )
  verify('SQ-001, SQ-002', 'SQ-002, SQ-001')
  assert.throws(() => verify('SQ-001', 'none'), /QA or SQ/)
  assert.throws(() => verify('SQ-001', 'SQ-001, SQ-002'), /QA or SQ/)
  assert.throws(() => verify('none', 'none'), /accepted SQ/)
  const test = ready('Test', 'QA-001, SQ-002')
  const go = [review('correction'), amendment]
  const check = (ids: string) =>
    exchange(
      'api-review',
      'review-qa',
      [failure, ready('Implementation', ids), test, amendment],
      go
    )
  check('SQ-002, QA-001')
  assert.throws(() => check('QA-001'), /QA or SQ/)
  assert.throws(() => check('SQ-002, QA-001, QA-008'), /QA or SQ/)
})

test('amendment QA rejects an extra SQ absent from the original question block', () => {
  const amendment = revision(spec, 2)
  const verify = (ids: string) =>
    exchange(
      'api-qa',
      'qa-spec-change',
      [questions, decision, ready('Implementation', ids), review('correction'), amendment],
      [qa('correction'), amendment]
    )
  verify('SQ-001, CR-004')
  assert.throws(() => verify('SQ-001, SQ-002'), /SQ/)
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
    spawnSync(process.execPath, [path, ...args], { encoding: 'utf8', input })
  assert.equal(run(['--role', 'api-review'], wire(review(), sr)).status, 0)
  assert.notEqual(run(['--role', 'api-qa'], wire(review(), sr)).status, 0)
  assert.notEqual(run(['--role', 'api-qa', '--envelope'], '').status, 0)
})

test('preserves the prior correction of an untouched linked spec on a subsequent pass', () => {
  const refs = [spec + '#SR-001', transverse + '#SR-001']
  const batch = 'Linked SR Batch\n- Reason: Coupled public export.\n- Tickets: ' + refs.join(', ')
  const other = (text: string) => text.replaceAll(spec, transverse)
  const fix = testFinding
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

const feedback = [
  'Test Feedback',
  '- Spec: ' + spec,
  '- Findings:',
  '  - TF-001',
  '    - File: ' + internal,
  '    - Rule: UC-001 requires a mounted route.',
  '    - Observed: Missing assertion.',
  '    - Reproduction: Remove the mount and run the test.',
  '    - Required correction: Assert the versioned mount.'
].join('\n')
const response = (decision: string, ids = 'none') =>
  ready('Test', ids).replace(
    '- Feedback: none',
    '- Feedback:\n  - TF-001\n    - Decision: ' +
      decision +
      '\n    - Reason: Verified against UC-001.'
  )
const ruling = [
  'Feedback Ruling',
  '- Spec: ' + spec,
  '- Feedback:',
  '  - TF-001',
  '    - Decision: correct',
  '    - Reason: The required mount has no coverage.'
].join('\n')

test('TDD owns internal tests, test support and public tests, with impact and execution evidence', () => {
  const paths = [
    internal,
    'apps/api/test/fixtures/env.ts',
    'apps/api/test/utils/appTest.ts',
    'apps/api/src/app/repositories/findCoachByEmail.test.ts',
    'packages/data-react/scripts/rtk/generate.test.ts',
    'apps/api/test/utils/buildDummyApp.ts',
    'apps/api/vitest.config.js',
    'packages/data-react/src/__snapshots__/a.snap'
  ]
  validateResult(wire(ready('Test').replace(tests, paths.join(', ')), sr), { role: 'api-tdd' })
  for (const bad of [
    ready('Test').replace(/- Impact: .*\n/, ''),
    ready('Test').replace(/- Evidence: .*/, '- Evidence: none'),
    ready('Test').replace(tests, 'apps/api/test/utils/buildDummyApp.ts')
  ]) {
    assert.throws(() => validateResult(wire(bad, sr), { role: 'api-tdd' }))
  }
  assert.throws(() =>
    exchange('api-review', 'review', [ready('Implementation'), sr], [review(), sr])
  )
  assert.throws(() =>
    exchange(
      'api-review',
      'review',
      [ready('Implementation'), ready('Test').replace(tests, internal), sr],
      [review(), sr]
    )
  )
  assert.throws(() =>
    validateResult(wire(testFinding.replace('Owner: api-tdd', 'Owner: api-dev'), sr), {
      role: 'api-review'
    })
  )
})

test('Dev stops for feedback, TDD corrects or explains and Review sees the complete exchange', () => {
  const t = ready('Test')
  const i = ready('Implementation')
  exchange('api-dev', 'implementation', [t, sr], [feedback, sr])
  for (const choice of ['corrected', 'keep']) {
    const reply = response(choice)
    exchange('api-tdd', 'test-feedback', [feedback, t, sr], [reply, sr])
    exchange('api-dev', 'implementation', [feedback, reply, sr], [i, sr])
    exchange('api-review', 'review', [feedback, i, reply, sr], [review(), sr])
    assert.throws(() => exchange('api-dev', 'implementation', [reply, sr], [i, sr]))
    assert.throws(() => exchange('api-review', 'review', [i, reply, sr], [review(), sr]))
    assert.throws(() => exchange('api-review', 'review', [feedback, i, t, sr], [review(), sr]))
  }
  for (const bad of [
    t,
    response('ignore'),
    response('keep').replace('TF-001', 'TF-002'),
    response('keep').replace(/ {4}- Reason: .*/, '')
  ]) {
    assert.throws(() => exchange('api-tdd', 'test-feedback', [feedback, t, sr], [bad, sr]))
  }
  assert.throws(() =>
    exchange('api-dev', 'implementation', [t, sr], [feedback.replace('TF-001', 'TF-000'), sr])
  )
  assert.throws(() =>
    exchange(
      'api-dev',
      'implementation',
      [t, sr],
      [feedback.replace(internal, 'apps/api/src/main.ts'), sr]
    )
  )
})

test('a Dev-only retry can retain historical CR evidence after a TF adds a test', () => {
  const later = cr.replace('CR-001', 'CR-002')
  const history = ready('Implementation', 'CR-001')
  const latest = tests + ', ' + internal
  const corrected = response('corrected', 'CR-001').replace(tests, latest)
  const built = ready('Implementation', 'CR-002').replace(tests, latest)
  const resume = (state: string, result = built) =>
    exchange(
      'api-dev',
      'implementation-review',
      [later, feedback, history, state, sr],
      [result, sr]
    )
  resume(corrected)
  assert.throws(() => resume(response('keep', 'CR-001').replace(tests, latest)))
  assert.throws(() => resume(corrected, ready('Implementation', 'CR-002')))
  const unrelated = latest + ', apps/api/test/other.test.ts'
  assert.throws(() =>
    resume(corrected.replace(latest, unrelated), built.replace(latest, unrelated))
  )
  const recheck = (result: string) =>
    exchange(
      'api-review',
      'review-correction',
      [later, feedback, result, corrected, sr],
      [review('correction'), sr]
    )
  recheck(built)
  assert.throws(() => recheck(ready('Implementation', 'CR-002')))
})

test('an API ruling requires a prior TDD decision on every disputed ID', () => {
  const checked = [response('corrected'), sr]
  assert.throws(
    () => exchange('api-tdd', 'test-feedback', [feedback, ruling, ready('Test'), sr], checked),
    /TDD decision/
  )
  const second = feedback.slice(feedback.indexOf('  - TF-001')).replace('TF-001', 'TF-002')
  const report = feedback + '\n' + second.replace(internal, 'apps/api/test/utils/appTest.ts')
  const answer = response('corrected').replace(
    '- Addresses:',
    '  - TF-002\n    - Decision: keep\n    - Reason: Existing test is valid.\n- Addresses:'
  )
  const previous = response('corrected')
  exchange('api-tdd', 'test-feedback', [report, ruling, previous, sr], [answer, sr])
  const premature = ruling
    .replace('TF-001', 'TF-002')
    .replace('Decision: correct', 'Decision: keep')
  assert.throws(
    () => exchange('api-tdd', 'test-feedback', [report, premature, previous, sr], [answer, sr]),
    /TDD decision/
  )
})

test('a disputed decision gets technical arbitration without granting Review Go', () => {
  const keep = response('keep')
  const fixed = response('corrected')
  exchange('api-review', 'review-feedback', [feedback, keep, sr], [ruling, sr])
  assert.throws(() =>
    exchange('api-review', 'review-feedback', [feedback, keep, sr], [review(), sr])
  )
  assert.throws(() =>
    exchange(
      'api-review',
      'review-feedback',
      [feedback, keep, sr],
      [ruling.replace('TF-001', 'TF-002'), sr]
    )
  )
  exchange('api-tdd', 'test-feedback', [feedback, ruling, keep, sr], [fixed, sr])
  assert.throws(() =>
    exchange('api-tdd', 'test-feedback', [feedback, ruling, keep, sr], [keep, sr])
  )
  exchange(
    'api-dev',
    'implementation',
    [feedback, ruling, fixed, sr],
    [ready('Implementation'), sr]
  )
  exchange(
    'api-review',
    'review',
    [feedback, ruling, ready('Implementation'), fixed, sr],
    [review(), sr]
  )
})

test('feedback preserves nested QA, SQ and review state and supports a projected linked request', () => {
  const ids = 'QA-001, SQ-003, CR-001'
  const t = ready('Test', ids)
  const reply = response('keep', ids)
  const i = ready('Implementation', ids)
  exchange('api-dev', 'implementation-review', [testFinding, t, sr], [feedback, sr])
  exchange('api-tdd', 'test-feedback', [feedback, t, sr], [reply, sr])
  assert.throws(() =>
    exchange('api-tdd', 'test-feedback', [feedback, t, sr], [response('keep'), sr])
  )
  exchange('api-dev', 'implementation-review', [testFinding, feedback, reply, sr], [i, sr])
  exchange(
    'api-review',
    'review-correction',
    [testFinding, feedback, i, reply, sr],
    [review('correction'), sr]
  )
  exchange(
    'api-qa',
    'qa-correction',
    [failure, i, review('correction'), sr],
    [qa('correction'), sr]
  )
  const refs = [spec + '#SR-001', transverse + '#SR-001']
  const batch = 'Linked SR Batch\n- Reason: Coupled tests.\n- Tickets: ' + refs.join(', ')
  const other = ready('Test').replaceAll(spec, transverse)
  const tail = [batch, sr, revision(transverse)]
  exchange('api-dev', 'implementation', [t, other, ...tail], [feedback, sr], refs)
  exchange(
    'api-tdd',
    'test-feedback',
    [feedback, t, other, ...tail],
    [reply, sr, other, revision(transverse)],
    refs
  )
  assert.throws(() =>
    exchange(
      'api-tdd',
      'test-feedback',
      [feedback, t, other, ...tail],
      [reply, sr, other.replace(tests, internal), revision(transverse)],
      refs
    )
  )
})

test('Delivery checks all test files, including untracked files, on every Dev return', (context) => {
  const root = mkdtempSync(join(tmpdir(), 'test-integrity-'))
  context.after(() => rmSync(root, { force: true, recursive: true }))
  const cli = new URL('./validate.ts', import.meta.url).pathname
  const snapshot = join(root, 'baseline.json')
  const wrap = (input: string, ...args: string[]) =>
    spawnSync(process.execPath, [cli, '--role', 'api-dev', '--stage', 'implementation', ...args], {
      cwd: root,
      encoding: 'utf8',
      input
    })
  const envelope = wire(bindings['api-dev'], ready('Test'), sr)
  const result = envelope + '\nBEGIN ROLE RESULT\n' + wire(ready('Implementation'), sr)
  const blocked =
    envelope +
    '\nBEGIN ROLE RESULT\nBlocked\n- Role: api-dev\n- Target: app\n- Reason: Docker\n- Resume with: Docker'
  const interruption = envelope + '\nBEGIN ROLE RESULT\n' + wire(feedback, sr)
  for (const folder of [
    'apps/api/src/app',
    'apps/api/test/fixtures',
    'packages/data-react/src',
    'packages/data-typebox/src',
    'packages/config/dist/vitest',
    'packages/util-test/dist',
    'packages/util-fixture/src'
  ])
    mkdirSync(join(root, folder), { recursive: true })
  const file = join(root, internal)
  writeFileSync(file, 'original')
  const capture = () => wrap(envelope, '--envelope', '--snapshot', snapshot)
  const verify = (text = result) => wrap(text, '--exchange', '--snapshot', snapshot)
  assert.notEqual(wrap(envelope, '--envelope').status, 0)
  assert.notEqual(wrap(result, '--exchange').status, 0)
  assert.equal(capture().status, 0)
  assert.notEqual(capture().status, 0)
  writeFileSync(join(root, 'apps/api/src/main.ts'), 'implementation')
  assert.equal(verify().status, 0)
  assert.equal(verify(interruption).status, 0)
  assert.notEqual(verify(result.replace('Red: GET', 'Green: GET')).status, 0)
  writeFileSync(file, 'changed')
  for (const text of [result, blocked, interruption])
    assert.match(verify(text).stderr, /buildApp.test.ts/)
  renameSync(file, file + '.bak')
  assert.notEqual(verify().status, 0)
  writeFileSync(file, 'original')
  for (const path of [
    'apps/api/test/fixtures/seed.ts',
    'packages/data-react/src/new.test.tsx',
    'packages/data-typebox/src/new.test.ts',
    'packages/data-react/vitest.config.js',
    'packages/data-typebox/vitest.config.js',
    'apps/api/src/app/thing.spec.ts',
    'packages/config/dist/vitest/index.js',
    'packages/util-test/dist/index.js',
    'packages/util-fixture/src/shared.ts',
    'apps/api/tsconfig.test.json'
  ]) {
    const added = join(root, path)
    writeFileSync(added, 'unexpected')
    assert.notEqual(verify().status, 0)
    rmSync(added)
  }
  assert.equal(verify().status, 0)
})

test('one decision per TF, no invented history and a refusal leaves the contract unchanged', () => {
  const request = [feedback, ready('Test'), sr]
  const second = feedback
    .slice(feedback.indexOf('  - TF-001'))
    .replace('TF-001', 'TF-002')
    .replace(internal, 'apps/api/test/utils/appTest.ts')
  const multiple = feedback + '\n' + second
  const answer = response('keep').replace(
    '- Addresses:',
    '  - TF-002\n    - Decision: corrected\n    - Reason: Restored fixture.\n- Addresses:'
  )
  exchange('api-tdd', 'test-feedback', [multiple, ready('Test'), sr], [answer, sr])
  assert.throws(() =>
    exchange('api-tdd', 'test-feedback', [multiple, ready('Test'), sr], [response('keep'), sr])
  )
  assert.throws(() =>
    exchange('api-tdd', 'test-feedback', request, [response('keep').replace(tests, internal), sr])
  )
  assert.throws(() => exchange('api-tdd', 'test', [approved(), sr], [response('keep'), sr]))
  assert.throws(() =>
    exchange(
      'api-dev',
      'implementation',
      [feedback, response('keep'), sr],
      [feedback.replace('TF-001', 'TF-002'), sr]
    )
  )
  assert.throws(() =>
    exchange(
      'api-dev',
      'implementation',
      [feedback, response('keep'), sr],
      [feedback.replace(internal, 'apps/api/src/main.test.ts'), sr]
    )
  )
  assert.throws(() =>
    exchange('api-review', 'review-feedback', [feedback, ready('Test'), sr], [ruling, sr])
  )
  const upheld = ruling.replace('Decision: correct', 'Decision: keep')
  exchange('api-review', 'review-feedback', [feedback, response('keep'), sr], [upheld, sr])
  exchange(
    'api-dev',
    'implementation',
    [feedback, upheld, response('keep'), sr],
    [ready('Implementation'), sr]
  )
})

test('QA and source repairs retain the earlier TDD decision and accepted SQs', () => {
  const first = response('keep', 'SQ-001')
  const corrected = response('keep', 'SQ-001, QA-001')
  exchange('api-tdd', 'test-qa', [failure, feedback, first, sr], [corrected, sr])
  assert.throws(() =>
    exchange(
      'api-tdd',
      'test-qa',
      [failure, feedback, first, sr],
      [ready('Test', 'SQ-001, QA-001'), sr]
    )
  )
  exchange(
    'api-dev',
    'implementation-qa',
    [failure, feedback, corrected, sr],
    [ready('Implementation', 'SQ-001, QA-001'), sr]
  )
  exchange(
    'api-review',
    'review-qa',
    [failure, feedback, ready('Implementation', 'SQ-001, QA-001'), corrected, sr],
    [testFinding, sr]
  )
  exchange(
    'api-tdd',
    'test-review',
    [testFinding, feedback, corrected, sr],
    [response('keep', 'SQ-001, QA-001, CR-001'), sr]
  )
  assert.throws(() =>
    exchange(
      'api-tdd',
      'test-review',
      [testFinding, feedback, corrected, sr],
      [response('corrected', 'SQ-001, QA-001, CR-001'), sr]
    )
  )
})

test('linked implementation may not omit a retained suite outside the owner projection', () => {
  const refs = [spec + '#SR-001', transverse + '#SR-001']
  const batch = 'Linked SR Batch\n- Reason: Coupled tests.\n- Tickets: ' + refs.join(', ')
  const other = (text: string) => text.replaceAll(spec, transverse)
  const request = [cr, ready('Test'), other(ready('Test')), batch, sr, revision(transverse)]
  const first = ready('Implementation', 'CR-001')
  exchange(
    'api-dev',
    'implementation-review',
    request,
    [first, sr, other(ready('Implementation')), revision(transverse)],
    refs
  )
  assert.throws(() =>
    exchange(
      'api-dev',
      'implementation-review',
      request,
      [first, sr, other(ready('Implementation').replace(tests, internal)), revision(transverse)],
      refs
    )
  )
})

test('all implementation passes and all returns enforce the same snapshot policy', (context) => {
  const root = mkdtempSync(join(tmpdir(), 'nested-snapshot-'))
  context.after(() => rmSync(root, { force: true, recursive: true }))
  mkdirSync(join(root, 'apps/api'), { recursive: true })
  const manifests = ['packages/data-react/package.json', 'packages/data-typebox/package.json']
  for (const path of manifests) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), JSON.stringify({ scripts: { test: 'vitest' } }))
  }
  const cli = new URL('./validate.ts', import.meta.url).pathname
  const run = (stage: string, arg: string, input: string) =>
    spawnSync(
      process.execPath,
      [cli, '--role', 'api-dev', '--stage', stage, arg, '--snapshot', join(root, stage)],
      { cwd: root, encoding: 'utf8', input }
    )
  for (const [stage, finding, tests] of [
    ['implementation-review', cr, ready('Test')],
    ['implementation-qa', failure, ready('Test', 'QA-001')]
  ] as const) {
    const envelope = wire(bindings['api-dev'], finding, tests, sr)
    const result = envelope + '\nBEGIN ROLE RESULT\n' + wire(feedback, sr)
    assert.equal(run(stage, '--envelope', envelope).status, 0)
    for (const path of manifests) {
      const manifest = join(root, path)
      const scripts = { build: 'tsdown', test: 'vitest' }
      writeFileSync(manifest, JSON.stringify({ scripts }))
      assert.equal(run(stage, '--exchange', result).status, 0)
      for (const command of ['test', 'coverage']) {
        writeFileSync(manifest, JSON.stringify({ scripts: { ...scripts, [command]: 'true' } }))
        assert.ok(run(stage, '--exchange', result).stderr.includes(path), path)
      }
      writeFileSync(manifest, JSON.stringify({ scripts }))
    }
  }
})

const genericSuites = [
  'apps/api/scripts/openapi/generate.test.ts',
  'packages/data-react/scripts/rtk/generate.test.ts',
  'packages/data-react/src/lib/rtk/api/apiSlice.test.ts',
  'packages/data-react/src/lib/rtk/hooks/usePendingQuery.test.tsx',
  'packages/data-react/src/lib/rtk/generated/endpoints.generated.test.ts',
  'packages/data-react/src/lib/rtk/generated/usePendingQuery.generated.test.ts',
  'packages/data-typebox/scripts/generate.test.ts',
  'packages/data-typebox/src/lib/models.generated.test.ts'
] as const

function tddFixture(context: import('node:test').TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'tdd-integrity-'))
  context.after(() => rmSync(root, { force: true, recursive: true }))
  function write(path: string, value: string) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), value)
  }
  for (const file of genericSuites) write(file, 'original')
  const cli = new URL('./validate.ts', import.meta.url).pathname
  function pass(stage: Stage, request: string[], extra: string[] = []) {
    const envelope = wire(bindings['api-tdd'], ...request)
    const run = (input: string, ...args: string[]) =>
      spawnSync(process.execPath, [cli, '--role', 'api-tdd', '--stage', stage, ...extra, ...args], {
        cwd: root,
        encoding: 'utf8',
        input
      })
    const snapshot = ['--snapshot', join(root, stage + '.json')]
    return {
      finish: (...result: string[]) =>
        run(envelope + '\nBEGIN ROLE RESULT\n' + wire(...result), '--exchange', ...snapshot),
      start: (...flags: string[]) => run(envelope, '--envelope', ...snapshot, ...flags),
      withoutSnapshot: () => run(envelope, '--envelope')
    }
  }
  return { pass, root, write }
}

test('TDD may change business suites but cannot edit, move, remove or add generic suites', (t) => {
  const { root, write, pass } = tddFixture(t)
  const request = pass('test', [approved(), sr])
  const finish = () => request.finish(ready('Test'), sr)
  assert.match(request.withoutSnapshot().stderr, /--snapshot/)
  assert.equal(request.start().status, 0)
  assert.notEqual(request.start().status, 0)
  write(internal, 'new assembly test')
  write('apps/api/test/integrations/v2/sample.test.ts', 'new HTTP test')
  assert.equal(finish().status, 0)
  for (const file of genericSuites) {
    write(file, 'business case')
    assert.ok(finish().stderr.includes(file), file)
    write(file, 'original')
  }
  const file = join(root, genericSuites[0])
  renameSync(file, file + '.old')
  assert.match(finish().stderr, /Test integrity violation/)
  renameSync(file + '.old', file)
  for (const added of [
    'packages/data-react/test/feature.test.ts',
    'packages/data-react/src/extra.spec.tsx',
    'packages/data-react/src/lib/rtk/api/fixtures/response.ts',
    'packages/data-react/test/setup.ts',
    'packages/data-react/src/__snapshots__/response.snap',
    'packages/data-react/vitest.config.js',
    'packages/data-react/scripts/rtk/extra.test.ts',
    'packages/data-react/src/lib/rtk/extra.test.tsx',
    'packages/data-react/src/lib/rtk/extra suite.test.ts',
    'packages/data-typebox/scripts/extra.test.ts',
    'packages/data-typebox/src/lib/extra.test.ts',
    'apps/api/scripts/openapi/extra.test.ts',
    'packages/data-react/src/lib/rtk/generated/extra.generated.test.ts'
  ]) {
    write(added, 'new inventory')
    assert.ok(finish().stderr.includes(added), added)
    rmSync(join(root, added))
  }
  assert.equal(finish().status, 0)
  assert.notEqual(
    pass('test', [approved(), sr.replace('filter.', 'filter change.')]).finish(
      ready('Test'),
      sr.replace('filter.', 'filter change.')
    ).status,
    0
  )
})

test('a React fixture needs its own transverse grant and must be reported with a suite', (t) => {
  const { pass, write } = tddFixture(t)
  const fixture = 'packages/data-react/test/fixtures/document.json'
  const suite = 'packages/data-react/scripts/rtk/generate.test.ts'
  const ticket = revision(transverse)
  const request = pass('test', [approved().replace(spec, transverse), ticket])
  const finish = (paths: string) =>
    request.finish(ready('Test').replace(spec, transverse).replace(tests, paths), ticket)
  assert.equal(request.start('--allow-generic', transverse + '#SR-001=' + fixture).status, 0)
  write(fixture, 'synthetic OpenAPI document')
  assert.match(finish(suite).stderr, /Missing transverse Test Ready/)
  assert.notEqual(finish(fixture).status, 0)
  assert.equal(finish(suite + ', ' + fixture).status, 0)
  write(suite, 'unapproved suite edit')
  assert.match(finish(suite + ', ' + fixture).stderr, /Test integrity violation/)
})

test('TDD corrections and blocked returns check the same protected scope', (t) => {
  const { write, pass } = tddFixture(t)
  for (const [stage, finding, result] of [
    ['test-review', testFinding, ready('Test', 'CR-001')],
    ['test-qa', failure, ready('Test', 'QA-001')],
    ['test-feedback', feedback, response('corrected')]
  ] as const) {
    const request = pass(stage, [finding, ready('Test'), sr])
    assert.equal(request.start().status, 0)
    assert.equal(request.finish(result, sr).status, 0)
    write(genericSuites[1], 'changed')
    assert.match(request.finish(result, sr).stderr, /Test integrity violation/)
    const blocked =
      'Blocked\n- Role: api-tdd\n- Target: app\n- Reason: Docker\n- Resume with: Docker'
    assert.match(request.finish(blocked).stderr, /Test integrity violation/)
    write(genericSuites[1], 'original')
  }
})

test('a linked transverse approval only permits named suites reported by that member', (t) => {
  const { pass, write } = tddFixture(t)
  const file = genericSuites[4]
  const business = spec + '#SR-001'
  const shared = transverse + '#SR-001'
  const refs = business + ', ' + shared
  const batch = 'Linked SR Batch\n- Reason: Coupled tests.\n- Tickets: ' + refs
  const request = pass(
    'test',
    [approved(), approved().replace(spec, transverse), batch, sr, revision(transverse)],
    ['--tickets', refs]
  )
  const start = (ref: string) => request.start('--allow-generic', ref + '=' + file)
  assert.notEqual(start(business).status, 0)
  assert.notEqual(start(transverse + '#SR-002').status, 0)
  assert.equal(start(shared).status, 0)
  const businessResult = ready('Test')
  const sharedResult = businessResult.replace(spec, transverse)
  const finish = () =>
    request.finish(businessResult, sr, sharedResult.replace(tests, file), revision(transverse))
  write(file, 'approved generic assertion')
  assert.equal(finish().status, 0)
  assert.notEqual(
    request.finish(businessResult.replace(tests, file), sr, sharedResult, revision(transverse))
      .status,
    0
  )
  write(genericSuites[5], 'outside approval')
  assert.match(finish().stderr, /Test integrity violation/)
})

test('API grants, implementation targets and review findings cannot claim DB work', (t) => {
  const { pass } = tddFixture(t)
  const request = pass('test', [approved().replace(spec, transverse), revision(transverse)])
  for (const path of [
    'packages/data-typebox/scripts/generate.test.ts',
    'packages/db/src/generate.test.ts'
  ]) {
    assert.notEqual(request.start('--allow-generic', transverse + '#SR-001=' + path).status, 0)
    assert.throws(() =>
      validateResult(wire(ready('Implementation').replace(target, path), sr), { role: 'api-dev' })
    )
    assert.throws(() =>
      validateResult(wire(testFinding.replace(internal, path), sr), { role: 'api-review' })
    )
    assert.throws(() =>
      validateResult(wire(feedback.replace(internal, path), sr), { role: 'api-dev' })
    )
  }
})

test('a transverse ticket alone grants no protected edits', (t) => {
  const { pass, write } = tddFixture(t)
  const ticket = revision(transverse)
  const request = pass('test', [approved().replace(spec, transverse), ticket])
  assert.equal(request.start().status, 0)
  write(genericSuites[1], 'unapproved')
  assert.match(
    request.finish(ready('Test').replace(spec, transverse), ticket).stderr,
    /Test integrity violation/
  )
})

test('a linked correction cannot authorize an edit for an unaffected transverse ticket', (t) => {
  const { pass } = tddFixture(t)
  const shared = transverse + '#SR-001'
  const refs = spec + '#SR-001, ' + shared
  const batch = 'Linked SR Batch\n- Reason: Coupled tests.\n- Tickets: ' + refs
  const request = pass(
    'test-review',
    [
      testFinding,
      ready('Test'),
      ready('Test').replace(spec, transverse),
      batch,
      sr,
      revision(transverse)
    ],
    ['--tickets', refs]
  )
  const grant = shared + '=' + genericSuites[1]
  assert.notEqual(request.start('--allow-generic', grant).status, 0)
  assert.equal(request.start().status, 0)
})
