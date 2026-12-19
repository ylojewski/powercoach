import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import { specRoot, validateSpec, validateSpecFile } from './validate.ts'

const rules = `Allowed states: An assigned pair exists in memberships.
Rejected states: An unregistered pair cannot be assigned.
Preservation: Existing assignments keep the same identifiers.`
const contract = `---
revision: 2
date: 2026-07-14
---
# Assignments

## Overview
Consumers can rely on a membership for every assignment.

## Public Contract
${rules}

## Examples
### EX-001 - Missing membership
Context: A belongs only to B.
Assign A to C.
Expected behavior: Reject the assignment and preserve B.
Covers: UC-001

## Use Cases
### UC-001 - Preserve a valid pair
Given A belongs only to B
When assigning A to C
Then the assignment fails and the original pair remains`

test('validates domain and transverse contracts separately', () => {
  const pkg = contract.replace(
    rules,
    'Consumers: @powercoach/data-typebox importers.\nGuarantees: A key per exported table.'
  )
  assert.deepEqual(validateSpec(contract, 'membership/assignments.md'), [])
  assert.deepEqual(validateSpec(pkg, 'transverse/generation.md'), [])
  assert.ok(
    validateSpec(contract, 'transverse/generation.md').some((e) => e.includes('Guarantees'))
  )
  assert.ok(validateSpec(pkg, 'assignments.md').some((e) => e.includes('Preservation')))
})

test('rejects missing evidence and hidden control or implementation details', () => {
  for (const bad of [
    contract.replace('2026-07-14', '2026-02-29'),
    contract.replace('Covers: UC-001', 'Covers: UC-002'),
    contract.replace(rules, '~~~\n' + rules + '\n~~~'),
    contract.replace('Rejected states:', 'Rejected:'),
    contract + '\nQA Go',
    contract + '\npackages/data-typebox/src/lib/models.generated.ts',
    contract + '\n~~~\n@powercoach/db/src/index.ts\n~~~'
  ])
    assert.ok(validateSpec(bad, 'assignments.md').length > 0)
})

test('confines DB documents to the spec tree, including symlinks', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'db-spec-'))
  t.after(() => rmSync(root, { force: true, recursive: true }))
  mkdirSync(join(root, specRoot), { recursive: true })
  writeFileSync(join(root, specRoot, 'pairs.md'), contract)
  writeFileSync(join(root, 'outside.md'), contract)
  symlinkSync(join(root, 'outside.md'), join(root, specRoot, 'link.md'))
  assert.deepEqual(validateSpecFile(`${specRoot}/pairs.md`, root), [])
  assert.ok(validateSpecFile(`${specRoot}/link.md`, root).length)
  assert.ok(validateSpecFile('outside.md', root).length)
})
