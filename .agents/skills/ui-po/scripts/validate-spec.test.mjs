import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";

import { validateSpecFile, validateSpecText } from "./validate-spec.mjs";

const VALID_SPEC = `---
revision: 1
date: 2026-07-02
---

# Example

## Overview

## Anatomy

## Examples

### EX-001 - Example

Context: A consumer renders the example.

Expected behavior: The documented behavior is visible.

Covers: UC-001

\`\`\`tsx
import { Button } from '@powercoach/ui'
\`\`\`

## Use Cases

### UC-001 - Behavior

Given a consumer
When it renders
Then it works
`;

test("accepts mapped contracts and an exported package entry", () => {
  const result = validateSpecText(VALID_SPEC, {
    packageExports: { ".": { import: "./dist/index.js" } }
  });

  assert.deepEqual(result.issues, []);
  assert.deepEqual(result.examples, ["EX-001"]);
  assert.equal(result.revision, "1");
  assert.equal(result.date, "2026-07-02");
  assert.deepEqual(result.useCases, ["UC-001"]);
});

test("rejects unmapped use cases and unavailable package subpaths", () => {
  const result = validateSpecText(
    VALID_SPEC.replace("Covers: UC-001", "Covers: UC-999").replace(
      "@powercoach/ui",
      "@powercoach/ui/button"
    ),
    { packageExports: { ".": { import: "./dist/index.js" } } }
  );

  assert.ok(result.issues.includes("EX-001 covers unknown UC-999"));
  assert.ok(result.issues.includes("UC-001 is not covered by an example"));
  assert.ok(result.issues.includes("Package does not export @powercoach/ui/button"));
});

test("rejects malformed names, identifiers, examples, and use cases", () => {
  const result = validateSpecText(`# bad-name

## Anatomy

## Overview

## Examples

### EX-1 - Example

Covers: UC-1

## Use Cases

### UC-1 - Behavior

Given
When
Then
`);

  assert.ok(result.issues.includes("Spec must start with revision/date frontmatter"));
  assert.ok(result.issues.includes("Spec title must be a PascalCase public name"));
  assert.ok(result.issues.includes("Required sections are out of order"));
  assert.ok(result.issues.includes("EX-* identifiers must use three digits"));
  assert.ok(result.issues.includes("UC-* identifiers must use three digits"));
  assert.ok(result.issues.includes("EX-1 has no Context: value"));
  assert.ok(result.issues.includes("EX-1 has no Expected behavior: value"));
  assert.ok(result.issues.includes("UC-1 has no Given step"));
  assert.ok(result.issues.includes("UC-1 has no When step"));
  assert.ok(result.issues.includes("UC-1 has no Then step"));
});

test("rejects malformed revision metadata", () => {
  const result = validateSpecText(VALID_SPEC.replace(
    "revision: 1\ndate: 2026-07-02",
    "revision: zero\ndate: 02-07-2026\nstatus: draft"
  ));

  assert.ok(result.issues.includes("Spec frontmatter must contain only revision and date"));
  assert.ok(result.issues.includes("Spec revision must be a positive integer"));
  assert.ok(result.issues.includes("Spec date must use YYYY-MM-DD"));
});

test("checks filename identity and reusable animation naming", () => {
  const result = validateSpecText(VALID_SPEC, {
    expectedName: "RevealAnimation",
    kind: "animations",
    packageExports: { ".": { import: "./dist/index.js" } }
  });

  assert.ok(result.issues.includes("Spec title must match filename: RevealAnimation"));
  assert.ok(result.issues.includes("Reusable animation name must end with Animation"));
});

test("rejects single-part component specs that expose Root", () => {
  const result = validateSpecText(
    VALID_SPEC.replace(
      "## Use Cases",
      "## Root\n\n### Props\n\n## Use Cases"
    ).replace(
      "import { Button } from '@powercoach/ui'",
      "import { Example } from '@powercoach/ui'\n\n<Example.Root />"
    ),
    {
      kind: "components",
      packageExports: { ".": { import: "./dist/index.js" } }
    }
  );

  assert.ok(
    result.issues.includes("Single-part component specs must use the component name, not Root")
  );
});

test("rejects repeated metadata and impossible dates, including invalid leap days", () => {
  for (const date of ["2026-02-29", "2024-02-30", "2026-13-01", "2026-04-31"]) {
    assert.ok(validateSpecText(VALID_SPEC.replace("2026-07-02", date)).issues.length, date);
  }
  assert.deepEqual(validateSpecText(VALID_SPEC.replace("2026-07-02", "2024-02-29")).issues, []);
  for (const duplicate of ["revision: 2", "date: 2026-07-02"]) {
    assert.ok(validateSpecText(VALID_SPEC.replace("revision: 1", `revision: 1\n${duplicate}`)).issues.length);
  }
});

test("a component's own heading does not make Root a valid second part", () => {
  const validate = (example, parts) => validateSpecText(
    VALID_SPEC.replace("## Use Cases", `${parts}\n\n## Use Cases`)
      .replace("import { Button } from '@powercoach/ui'", example),
    { kind: "components" }
  ).issues;
  assert.deepEqual(validate("<Example />", "## Example"), []);
  assert.deepEqual(validate("<Example />", "## Example\n\nBase UI Example.Root. No ExampleRoot export."), []);
  assert.deepEqual(validate("<Example.Root><Example.Item /></Example.Root>", "## Root\n\n## Item"), []);
  for (const example of ["<Example.Root />", "<ExampleRoot />"]) {
    assert.ok(validate(example, "## Example").length, example);
  }
});

test("Covers includes wrapped use case references and checks every continuation", () => {
  const two = VALID_SPEC.replace("Covers: UC-001", "Covers: UC-001,\nUC-002") +
    "\n### UC-002 - More\n\nGiven a user\nWhen ready\nThen done\n";
  assert.deepEqual(validateSpecText(two).issues, []);
  const unknown = two.replace("UC-001,\nUC-002", "UC-001,\nUC-002,\nUC-999");
  assert.ok(validateSpecText(unknown).issues.includes("EX-001 covers unknown UC-999"));
});

test("a second Covers field or a malformed continuation cannot hide an unknown case", () => {
  for (const list of ["UC-001\nCovers: UC-999", "UC-001,\nUC-bad", "UC-001, UC-001"]) {
    const invalid = VALID_SPEC.replace("Covers: UC-001", "Covers: " + list);
    assert.ok(validateSpecText(invalid).issues.length, list);
  }
  const code = VALID_SPEC.replace("import { Button }", "Covers: UC-999\nimport { Button }");
  assert.deepEqual(validateSpecText(code).issues, []);
});

test("UI examples and cases cannot borrow content from another section or a code fence", () => {
  const noContext = VALID_SPEC.replace("Context: A consumer renders the example.", "");
  for (const invalid of [
    noContext.replace("## Use Cases", "## Behavior\nContext: Other section\n## Use Cases"),
    noContext.replace("import { Button }", "Context: Code only\nimport { Button }"),
    VALID_SPEC.replace("Then it works", "## Other\nThen it works"),
    VALID_SPEC.replace("## Examples", "## Examples\n## Behavior"),
    VALID_SPEC.replace("## Use Cases", "## Use Cases\n## Motion"),
    VALID_SPEC.replace("## Use Cases", "## Use Cases\n## Use Cases")
  ]) assert.ok(validateSpecText(invalid).issues.length, invalid);
  const code = VALID_SPEC.replace("import { Button }", "### UC-999 - example code\nimport { Button }");
  assert.deepEqual(validateSpecText(code).issues, []);
});

test("UI files stay under the selected package and follow the path accepted by Delivery", (t) => {
  const root = mkdtempSync(join(tmpdir(), "ui-spec-"));
  t.after(() => rmSync(root, { force: true, recursive: true }));
  const pkg = join(root, "packages/ui");
  const manifest = join(pkg, "package.json");
  const feature = "docs/design-system/components/Example.md";
  const valid = join(pkg, feature);
  const external = join(root, feature);
  const nested = join(pkg, "docs/design-system/components/extra/Example.md");
  for (const file of [valid, external, nested]) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, VALID_SPEC);
  }
  writeFileSync(manifest, JSON.stringify({ exports: { ".": "./index.js" } }));
  const check = (file) => validateSpecFile(file, manifest);
  assert.deepEqual(check(valid).issues, []);
  assert.equal(check(valid).revision, "1");
  assert.deepEqual(check(valid).useCases, ["UC-001"]);
  for (const file of [external, nested]) assert.ok(check(file).issues.length, file);
  const link = join(dirname(valid), "Linked.md");
  symlinkSync(external, link);
  assert.match(check(link).issues.join("\n"), /outside the documentation root/);
});

test("UI checks skip fenced prose, detect unterminated examples and keep standalone revisions", () => {
  assert.deepEqual(validateSpecText(VALID_SPEC.replace("revision: 1", "revision: 1000")).issues, []);
  assert.deepEqual(validateSpecText(VALID_SPEC.replaceAll("\n", "\r\n")).issues, []);
  assert.ok(validateSpecText(VALID_SPEC + "\n~~~tsx\nunclosed\n").issues.length);
});
