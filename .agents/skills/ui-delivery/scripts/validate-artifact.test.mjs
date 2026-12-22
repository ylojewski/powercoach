import assert from "node:assert/strict";
import test from "node:test";

import { validateArtifactBatchText, validateArtifactText } from "./validate-artifact.mjs";

const REVISION_TICKET = `Spec Revision Ticket
- ID: SR-002
- Spec: packages/ui/docs/design-system/components/Button.md
- From revision: 1
- To revision: 2
- Reason: Button is a single-part component and exposes Button directly.
- Scope:
  - Expose the public Button API as Button instead of Button.Root. Spec changes: lines 20-44.
- Non-scope:
  - Do not change unrelated Button behavior.
`;

test("accepts a complete correction Test Ready artifact", () => {
  const result = validateArtifactText(`Test Ready
- Spec: packages/ui/docs/design-system/components/Button.md
- Test: packages/ui/src/components/Button/Button.test.tsx
- Contracts: UC-001 and EX-001
- Addresses: QA-001
- Untestable findings: none

${REVISION_TICKET}
`, { role: "ui-tdd" });

  assert.deepEqual(result.issues, []);
  assert.equal(result.type, "Test Ready");
});

test("accepts an artifact carrying PM Visual Assets before the revision ticket", () => {
  const result = validateArtifactText(`Test Ready
- Spec: packages/ui/docs/design-system/components/Button.md
- Test: packages/ui/src/components/Button/Button.test.tsx
- Contracts: UC-001 and EX-001
- Addresses: QA-001
- Untestable findings: none

PM Visual Assets
- /Users/yann/Desktop/button-bug.mov
- /Users/yann/Desktop/button-reference.png

${REVISION_TICKET}
`, { role: "ui-tdd" });

  assert.deepEqual(result.issues, []);
  assert.equal(result.type, "Test Ready");
});

test("rejects an artifact type returned by the wrong role", () => {
  const result = validateArtifactText(`QA Go
- Spec: packages/ui/docs/design-system/components/Button.md
- Pass: initial
`, { role: "ui-review" });

  assert.ok(
    result.issues.includes("Artifact type QA Go is not allowed for ui-review")
  );
});

test("requires explicit PM approval on Specification Ready", () => {
  const result = validateArtifactText(`Specification Ready
- Spec: packages/ui/docs/design-system/components/Button.md
- Approval: inferred
- Addresses: none
`, { role: "ui-po" });

  assert.ok(result.issues.includes("Approval must be explicit PM/user go"));
});

test("rejects markdown formatting in artifact path fields", () => {
  const result = validateArtifactText(`Specification Ready
- Spec: \`packages/ui/docs/design-system/components/Button.md\`
- Approval: explicit PM/user go
- Addresses: none
`, { role: "ui-po" });

  assert.ok(result.issues.includes("Spec must not use backticks or markdown formatting"));
  assert.ok(result.issues.includes("Artifact must not contain backticks"));
});

test("rejects backticks anywhere in artifact prose", () => {
  const result = validateArtifactText(`Review Ko
- Spec: packages/ui/docs/design-system/components/Button.md
- Target: packages/ui/src/components/Button
- Pass: correction
- Findings:
  - CR-001
    - Owner: ui-tdd
    - File: packages/ui/src/components/Button/Button.test.tsx:10
    - Rule: public contract
    - Observed: copied \`Heading\` classes
    - Required correction: cover public composition
`, { role: "ui-review" });

  assert.ok(result.issues.includes("Artifact must not contain backticks"));
});

test("accepts QA-origin Specification Ready traceability", () => {
  const result = validateArtifactText(`Specification Ready
- Spec: packages/ui/docs/design-system/components/Button.md
- Approval: explicit PM/user go
- Addresses: SQ-001

${REVISION_TICKET}
`, { role: "ui-po" });

  assert.deepEqual(result.issues, []);
});

test("accepts animation test and target paths under src/animations", () => {
  const result = validateArtifactText(`Implementation Ready
- Spec: packages/ui/docs/design-system/animations/RevealAnimation.md
- Test: packages/ui/src/animations/RevealAnimation/RevealAnimation.test.tsx
- Target: packages/ui/src/animations/RevealAnimation
- Addresses: none

Spec Revision Ticket
- ID: SR-001
- Spec: packages/ui/docs/design-system/animations/RevealAnimation.md
- From revision: none
- To revision: 1
- Reason: Initial RevealAnimation specification.
- Scope:
  - Implement the initial RevealAnimation contract. Spec changes: lines 1-220.
- Non-scope:
  - None.
`, { role: "ui-dev" });

  assert.deepEqual(result.issues, []);
});

test("rejects artifacts after specification without a revision ticket", () => {
  const result = validateArtifactText(`Test Ready
- Spec: packages/ui/docs/design-system/components/Button.md
- Test: packages/ui/src/components/Button/Button.test.tsx
- Contracts: UC-001
- Addresses: none
- Untestable findings: none
`, { role: "ui-tdd" });

  assert.ok(result.issues.includes("Artifact must contain exactly one Spec Revision Ticket"));
});

test("rejects SR-000 in single and linked UI results", () => {
  const spec = "packages/ui/docs/design-system/components/Button.md";
  const result = `QA Go
- Spec: ${spec}
- Pass: initial

${REVISION_TICKET.replace("SR-002", "SR-000")}`;
  const role = "ui-qa";
  assert.ok(validateArtifactText(result, { role }).issues.length);
  for (const expected of ["SR-000", `${spec}#SR-000`]) {
    const batch = validateArtifactBatchText(result, { expectedTickets: [expected], role });
    assert.ok(batch.issues.some((issue) => issue.includes("Expected ticket")));
  }
});

test("rejects revision tickets whose ID and revision do not match", () => {
  const result = validateArtifactText(`Specification Ready
- Spec: packages/ui/docs/design-system/components/Button.md
- Approval: explicit PM/user go
- Addresses: none

Spec Revision Ticket
- ID: SR-003
- Spec: packages/ui/docs/design-system/components/Button.md
- From revision: 1
- To revision: 2
- Reason: Button API correction.
- Scope:
  - Expose Button directly. Spec changes: lines 20-44.
- Non-scope:
  - Leave unrelated behavior unchanged.
`, { role: "ui-po" });

  assert.ok(result.issues.includes("Spec Revision Ticket ID must match To revision"));
});

test("rejects revision ticket scope written as an authoring task", () => {
  const result = validateArtifactText(`Specification Ready
- Spec: packages/ui/docs/design-system/components/Button.md
- Approval: explicit PM/user go
- Addresses: none

Spec Revision Ticket
- ID: SR-002
- Spec: packages/ui/docs/design-system/components/Button.md
- From revision: 1
- To revision: 2
- Reason: Button API correction.
- Scope:
  - Document Button as a single-part component. Spec changes: lines 20-44.
- Non-scope:
  - Leave unrelated behavior unchanged.
`, { role: "ui-po" });

  assert.ok(
    result.issues.includes(
      "Spec Revision Ticket Scope item 1 must describe the public change, not an authoring task"
    )
  );
});

test("rejects revision ticket scope without per-item spec lines", () => {
  const result = validateArtifactText(`Specification Ready
- Spec: packages/ui/docs/design-system/components/Button.md
- Approval: explicit PM/user go
- Addresses: none

Spec Revision Ticket
- ID: SR-002
- Spec: packages/ui/docs/design-system/components/Button.md
- From revision: 1
- To revision: 2
- Reason: Button API correction.
- Scope:
  - Expose Button directly.
- Non-scope:
  - Leave unrelated behavior unchanged.
`, { role: "ui-po" });

  assert.ok(
    result.issues.includes(
      'Spec Revision Ticket Scope item 1 must end with "Spec changes: lines <line-range>."'
    )
  );
});

test("rejects revision ticket scope that repeats revision numbers", () => {
  const result = validateArtifactText(`Specification Ready
- Spec: packages/ui/docs/design-system/components/Button.md
- Approval: explicit PM/user go
- Addresses: none

Spec Revision Ticket
- ID: SR-002
- Spec: packages/ui/docs/design-system/components/Button.md
- From revision: 1
- To revision: 2
- Reason: Button API correction.
- Scope:
  - Expose Button directly. Spec changes from revision 1 to revision 2: lines 20-44.
- Non-scope:
  - Leave unrelated behavior unchanged.
`, { role: "ui-po" });

  assert.ok(
    result.issues.includes(
      'Spec Revision Ticket Scope item 1 must use "Spec changes: lines ..." without repeating revision numbers'
    )
  );
});

test("rejects SR identifiers in Addresses", () => {
  const result = validateArtifactText(`Implementation Ready
- Spec: packages/ui/docs/design-system/components/Button.md
- Test: packages/ui/src/components/Button/Button.test.tsx
- Target: packages/ui/src/components/Button
- Addresses: SR-002

${REVISION_TICKET}
`, { role: "ui-dev" });

  assert.ok(result.issues.includes("Addresses must not contain SR-002"));
});

test("rejects technical advice responding to several question IDs", () => {
  const result = validateArtifactText(`Technical Specification Advice
- Responds to: TQ-001, TQ-002
- Answers: combined answer
- Base UI references: none
- Risks or open questions: none
`, { role: "ui-dev-advice" });

  assert.ok(result.issues.includes("Responds to must be TQ-###"));
});

test("accepts technical questions from ui-po for ui-dev advice", () => {
  const result = validateArtifactText(`Technical Question For ui-dev
- ID: TQ-001
- Component or animation: Button
- Spec: packages/ui/docs/design-system/components/Button.md
- Context: Need public anatomy advice before spec approval.
- Questions:
  1. Which public parts are necessary?
`, { role: "ui-po" });

  assert.deepEqual(result.issues, []);
});

test("accepts multiple Product Questions separated by blank lines", () => {
  const result = validateArtifactText(`Product Questions
- PQ-001
  - Context: First unresolved product decision.
  - Question: What should the first behavior be?

- PQ-002
  - Context: Second unresolved product decision.
  - Question: What should the second behavior be?
`, { role: "ui-po" });

  assert.deepEqual(result.issues, []);
});

test("recovers a former technical question without changing its original text or author role", () => {
  const question = `Technical Question For ds-dev
- ID: TQ-001
- Component or animation: Button
- Spec: packages/ui/docs/design-system/components/Button.md
- Context: Need anatomy advice.
- Questions:
  1. Which public parts are necessary?`;
  for (const role of ["ui-po", "ds-po"]) {
    const result = validateArtifactBatchText(question, { role });
    assert.deepEqual(result.issues, []);
    assert.equal(result.type, "Technical Question For ui-dev");
    assert.equal(result.artifacts[0].text, question);
  }
  assert.ok(validateArtifactText(question, { role: "ui-qa" }).issues.length);
});

test("accepts current and former review owners only for the two correction roles", () => {
  const review = (owner) => `Review Ko
- Spec: packages/ui/docs/design-system/components/Button.md
- Target: packages/ui/src/components/Button
- Pass: correction
- Findings:
  - CR-001
    - Owner: ${owner}
    - File: packages/ui/src/components/Button/Button.tsx:10
    - Rule: public contract
    - Observed: mismatch
    - Required correction: use the public name

${REVISION_TICKET}`;
  for (const owner of ["ui-tdd", "ui-dev", "ds-tdd", "ds-dev"]) {
    const result = validateArtifactText(review(owner), { role: "ui-review" });
    assert.deepEqual(result.issues, []);
  }
  const invalid = validateArtifactText(review("ds-po"), { role: "ds-review" });
  assert.deepEqual(invalid.issues, ["Invalid Review Ko owner: ds-po"]);
});

test("rejects a dependency request mixed into a local authoring result", () => {
  const proposal = JSON.stringify({
    acceptance: "The example renders.",
    capability: "example.preview",
    intent: "Provide a preview.",
    kind: "Dependency Intent",
    provider: "manager",
    requester: "ui"
  }, null, 2);
  const result = validateArtifactBatchText(`Product Questions
- PQ-001
  - Context: The example supports a preview.
  - Question: Should we include it?

${proposal}`, { role: "ui-po" });
  assert.ok(result.issues.length);
});

test("requires context for Spec Questions", () => {
  const result = validateArtifactText(`Spec Questions
- SQ-001
  - Spec: packages/ui/docs/design-system/components/Button.md
  - Question: Should keyboard focus receive a product treatment?
`, { role: "ui-qa" });

  assert.ok(result.issues.includes("SQ-001 missing field: Context"));
});

test("rejects malformed Review Ko owners, IDs, and fields", () => {
  const result = validateArtifactText(`Review Ko
- Spec: packages/ui/docs/design-system/components/Button.md
- Target: packages/ui/src/components/Button
- Pass: correction
- Findings:
  - CR-001
    - Owner: ui-po
    - File: packages/ui/src/components/Button/Button.tsx:10
    - Rule: public contract
    - Observed: mismatch
`, { role: "ui-review" });

  assert.ok(result.issues.includes("CR-001 missing field: Required correction"));
  assert.ok(result.issues.includes("Invalid Review Ko owner: ui-po"));
});

test("rejects duplicate stable QA finding IDs", () => {
  const finding = `  - QA-001
    - Contract: UC-001
    - Expected: expected
    - Observed: observed
    - Evidence: report.md
    - Required correction: correct it
`;
  const result = validateArtifactText(`QA Ko
- Spec: packages/ui/docs/design-system/components/Button.md
- Pass: correction
- Findings:
${finding}${finding}`, { role: "ui-qa" });

  assert.ok(result.issues.includes("Duplicate QA-* identifier"));
});

test("accepts linked batch implementation artifacts when tickets match", () => {
  const result = validateArtifactBatchText(`Implementation Ready
- Spec: packages/ui/docs/design-system/animations/RevealAnimation.md
- Test: packages/ui/src/animations/RevealAnimation/RevealAnimation.test.tsx
- Target: packages/ui/src/animations/RevealAnimation
- Addresses: none

Spec Revision Ticket
- ID: SR-002
- Spec: packages/ui/docs/design-system/animations/RevealAnimation.md
- From revision: 1
- To revision: 2
- Reason: Add inline mode.
- Scope:
  - Add inline mode. Spec changes: lines 80-120.
- Non-scope:
  - Leave unrelated behavior unchanged.

Implementation Ready
- Spec: packages/ui/docs/design-system/components/Button.md
- Test: packages/ui/src/components/Button/Button.test.tsx
- Target: packages/ui/src/components/Button
- Addresses: none

Spec Revision Ticket
- ID: SR-004
- Spec: packages/ui/docs/design-system/components/Button.md
- From revision: 3
- To revision: 4
- Reason: Compose inline reveal mode.
- Scope:
  - Compose inline reveal mode. Spec changes: lines 130-155.
- Non-scope:
  - Leave unrelated behavior unchanged.
`, {
    expectedTickets: ["SR-002", "SR-004"],
    role: "ui-dev"
  });

  assert.deepEqual(result.issues, []);
  assert.equal(result.type, "Artifact Batch");
});

test("accepts linked batch specification artifacts from ui-po with repeated raw SR IDs", () => {
  const result = validateArtifactBatchText(`Specification Ready
- Spec: packages/ui/docs/design-system/components/Autocomplete.md
- Approval: explicit PM/user go
- Addresses: none

Spec Revision Ticket
- ID: SR-001
- Spec: packages/ui/docs/design-system/components/Autocomplete.md
- From revision: none
- To revision: 1
- Reason: Initial Autocomplete specification.
- Scope:
  - Define the initial Autocomplete public contract. Spec changes: lines 1-220.
- Non-scope:
  - Leave unrelated component contracts unchanged.

Specification Ready
- Spec: packages/ui/docs/design-system/components/Input.md
- Approval: explicit PM/user go
- Addresses: none

Spec Revision Ticket
- ID: SR-002
- Spec: packages/ui/docs/design-system/components/Input.md
- From revision: 1
- To revision: 2
- Reason: Add Autocomplete integration support.
- Scope:
  - Expose the Input contract required by Autocomplete. Spec changes: lines 80-120.
- Non-scope:
  - Leave unrelated Input behavior unchanged.

Specification Ready
- Spec: packages/ui/docs/design-system/components/BottomSheet.md
- Approval: explicit PM/user go
- Addresses: none

Spec Revision Ticket
- ID: SR-002
- Spec: packages/ui/docs/design-system/components/BottomSheet.md
- From revision: 1
- To revision: 2
- Reason: Add Autocomplete mobile presentation support.
- Scope:
  - Expose the BottomSheet contract required by Autocomplete. Spec changes: lines 140-168.
- Non-scope:
  - Leave unrelated BottomSheet behavior unchanged.
`, {
    expectedTickets: [
      "packages/ui/docs/design-system/components/Autocomplete.md#SR-001",
      "packages/ui/docs/design-system/components/Input.md#SR-002",
      "packages/ui/docs/design-system/components/BottomSheet.md#SR-002"
    ],
    role: "ui-po"
  });

  assert.deepEqual(result.issues, []);
  assert.equal(result.type, "Artifact Batch");
  assert.deepEqual(result.artifacts.map((artifact) => artifact.ticketIdentity), [
    "packages/ui/docs/design-system/components/Autocomplete.md#SR-001",
    "packages/ui/docs/design-system/components/Input.md#SR-002",
    "packages/ui/docs/design-system/components/BottomSheet.md#SR-002"
  ]);
});

test("rejects linked batch artifacts with the same spec and SR identity twice", () => {
  const result = validateArtifactBatchText(`Specification Ready
- Spec: packages/ui/docs/design-system/components/Button.md
- Approval: explicit PM/user go
- Addresses: none

Spec Revision Ticket
- ID: SR-002
- Spec: packages/ui/docs/design-system/components/Button.md
- From revision: 1
- To revision: 2
- Reason: Button API correction.
- Scope:
  - Expose Button directly. Spec changes: lines 20-44.
- Non-scope:
  - Leave unrelated behavior unchanged.

Specification Ready
- Spec: packages/ui/docs/design-system/components/Button.md
- Approval: explicit PM/user go
- Addresses: none

Spec Revision Ticket
- ID: SR-002
- Spec: packages/ui/docs/design-system/components/Button.md
- From revision: 1
- To revision: 2
- Reason: Button API correction.
- Scope:
  - Expose Button directly. Spec changes: lines 20-44.
- Non-scope:
  - Leave unrelated behavior unchanged.
`, {
    expectedTickets: [
      "packages/ui/docs/design-system/components/Button.md#SR-002",
      "packages/ui/docs/design-system/components/Button.md#SR-002"
    ],
    role: "ui-po"
  });

  assert.ok(
    result.issues.includes(
      "Linked batch artifacts must not duplicate Spec Revision Ticket identities"
    )
  );
});

test("rejects linked batch artifacts that do not cover expected tickets", () => {
  const result = validateArtifactBatchText(`Implementation Ready
- Spec: packages/ui/docs/design-system/animations/RevealAnimation.md
- Test: packages/ui/src/animations/RevealAnimation/RevealAnimation.test.tsx
- Target: packages/ui/src/animations/RevealAnimation
- Addresses: none

Spec Revision Ticket
- ID: SR-002
- Spec: packages/ui/docs/design-system/animations/RevealAnimation.md
- From revision: 1
- To revision: 2
- Reason: Add inline mode.
- Scope:
  - Add inline mode. Spec changes: lines 80-120.
- Non-scope:
  - Leave unrelated behavior unchanged.
`, {
    expectedTickets: ["SR-002", "SR-004"],
    role: "ui-dev"
  });

  assert.ok(
    result.issues.includes("Artifact tickets must exactly match expected linked SR batch tickets")
  );
});

const button = "packages/ui/docs/design-system/components/Button.md";
const go = `QA Go\n- Spec: ${button}\n- Pass: initial\n\n${REVISION_TICKET}`;
const batch = `${go}\n${go.replaceAll("Button.md", "Input.md")}`;
const linked = {
  expectedTickets: [`${button}#SR-002`, "packages/ui/docs/design-system/components/Input.md#SR-002"],
  role: "ui-qa"
};

test("distinguishes an interrupted linked batch from a partial response", () => {
  const blocked = `Blocked
- Role: ui-qa
- Target: storybook
- Reason: lost browser control
- Resume with: a working connection

PM Visual Assets
- /tmp/Button.png`;
  const result = validateArtifactBatchText(blocked, linked);
  assert.deepEqual(result.issues, []);
  assert.equal(result.type, "Blocked");
  assert.ok(validateArtifactBatchText(`${go}\n${blocked}`, linked).issues.length);
  assert.ok(validateArtifactBatchText(go, linked).issues.length);
  assert.ok(validateArtifactBatchText(blocked.replace("- Reason: lost browser control", ""), linked).issues.length);
});

test("requires explicit batch membership, qualified collisions and one active revision per spec", () => {
  const validate = (text, expectedTickets) =>
    validateArtifactBatchText(text, { expectedTickets, role: "ui-qa" }).issues;
  assert.deepEqual(validate(batch, linked.expectedTickets), []);
  assert.ok(validate(batch).length);
  assert.ok(validate(batch, ["SR-002", "SR-002"]).length);
  const next = go.replace("SR-002", "SR-003").replace("From revision: 1", "From revision: 2").replace("To revision: 2", "To revision: 3");
  assert.ok(validate(`${go}\n${next}`, ["SR-002", "SR-003"]).length);
  assert.ok(validate(`${go}\n${next}`, [`${button}#SR-002`, `${button}#SR-003`]).length);
});

test("checks UI verdict and ticket fields independently", () => {
  const validate = (text) => validateArtifactText(text, { role: "ui-qa" }).issues;
  assert.deepEqual(validate(go), []);
  assert.ok(validate(go.replace(`- Spec: ${button}`, "")).length);
  assert.ok(validate(go.replace("Pass: initial", "Pass: initial\n- Pass: correction")).length);
  assert.ok(validate(go.replace("ID: SR-002", "ID: SR-002\n- ID: SR-003")).length);
  assert.ok(validate(go.replace("QA Go", "QA Go\nQA Ko")).length);
});

test("checks every SQ in the UI result against its own ticket", () => {
  const item = `- SQ-001
  - Spec: ${button}
  - Context: New trigger
  - Question: Keep it?`;
  const next = item.replace("SQ-001", "SQ-002");
  const validate = (last) => validateArtifactText(
    `Spec Questions\n${item}\n${last}\n\n${REVISION_TICKET}`, { role: "ui-qa" }
  ).issues;
  assert.deepEqual(validate(next), []);
  assert.ok(validate(next.replace("Button.md", "Input.md")).length);
  assert.ok(validate(next.replace(`  - Spec: ${button}`, "")).length);
});

test("requires a single nonempty question list and a single blocker reason", () => {
  const technical = `Technical Question For ui-dev
- ID: TQ-001
- Component or animation: Button
- Spec: ${button}
- Context: Need anatomy advice.
- Questions:`;
  const validate = (text) => validateArtifactText(text, { role: "ui-po" }).issues;
  assert.ok(validate(technical).length);
  assert.ok(validate(`${technical}\n  1. Which state?\n- Questions:\n  1. Which API?`).length);
  assert.ok(validate(`Blocked
- Role: ui-po
- Target: Button
- Reason: missing evidence
- Reason: other
- Resume with: the asset`).length);
});


test("UI PO may link only accepted SQs to an approved spec", () => {
  const check = (addresses) => validateArtifactText(`Specification Ready
- Spec: ${button}
- Approval: explicit PM/user go
- Addresses: ${addresses}

${REVISION_TICKET}`, { role: "ui-po" }).issues;
  assert.deepEqual(check("SQ-001, SQ-002"), []);
  for (const invalid of ["CR-001", "SQ-001, QA-002", "none, SQ-001", "SQ-001, SQ-001"]) {
    assert.ok(check(invalid).length, invalid);
  }
});

test("UI public test and implementation targets match the spec family for each linked ticket", () => {
  const implementation = `Implementation Ready
- Spec: ${button}
- Test: packages/ui/src/components/Button/Button.test.tsx
- Target: packages/ui/src/components/Button
- Addresses: CR-001, QA-001, SQ-001

${REVISION_TICKET}`;
  const check = (text) => validateArtifactText(text, { role: "ui-dev" }).issues;
  assert.deepEqual(check(implementation), []);
  for (const invalid of [
    implementation.replace("Button.test.tsx", "Input.test.tsx"),
    implementation.replace("src/components", "src/animations"),
    implementation.replace("Button/Button.test.tsx", "../other/Button.test.tsx"),
    implementation.replace("src/components/Button\n", "src/components/Input\n")
  ]) assert.ok(check(invalid).length, invalid);
  const input = implementation.replaceAll("Button", "Input");
  const pair = (second) => validateArtifactBatchText(implementation + "\n" + second, { ...linked, role: "ui-dev" }).issues;
  assert.deepEqual(pair(input), []);
  assert.ok(pair(input.replace("Input.test.tsx", "Button.test.tsx")).length);
  const review = `Review Go\n- Spec: ${button}\n- Target: packages/ui/src/components/Input\n- Pass: initial\n\n${REVISION_TICKET}`;
  assert.ok(validateArtifactText(review, { role: "ui-review" }).issues.length);
});

test("UI ticket references and review findings require real line numbers", () => {
  const check = (lines) => validateArtifactText(go.replace("20-44", lines), { role: "ui-qa" }).issues;
  assert.deepEqual(check("1, 20-44, 80"), []);
  for (const invalid of ["0", "20-0", "44-20", "20-44, 60-50"]) {
    assert.ok(check(invalid).length, invalid);
  }
  const review = `Review Ko
- Spec: ${button}
- Target: packages/ui/src/components/Button
- Pass: correction
- Findings:
  - CR-001
    - Owner: ui-dev
    - File: packages/ui/src/components/Button/Button.tsx:10
    - Rule: public contract
    - Observed: mismatch
    - Required correction: use the public name

${REVISION_TICKET}`;
  const validate = (text) => validateArtifactText(text, { role: "ui-review" }).issues;
  assert.deepEqual(validate(review), []);
  assert.ok(validate(review.replace(":10", ":0")).length);
  assert.ok(validate(review.replace("ui/src/components/Button/Button.tsx", "ui/../db/File.ts")).length);
  assert.ok(validate(review.replace("Review Ko", "Review Go")).length);
});
