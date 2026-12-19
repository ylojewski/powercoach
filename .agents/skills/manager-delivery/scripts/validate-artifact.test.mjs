import assert from "node:assert/strict";
import test from "node:test";

import { validateArtifactText } from "./validate-artifact.mjs";

const legacy = `Design System Intent Required
- Feature: Search
- Manager spec: none yet
- User need: Clear an active filter.
- Missing UI capability: Clear action
- Consumer scenario: A user can clear the filter from the field.
- Proposed DS intent: Expose a clear action for the search field.

PM Visual Assets
- /tmp/filter.png`;

test("accepts a legacy UI proposal only from the Manager author", () => {
  const result = validateArtifactText(legacy, { role: "manager-po" });
  assert.deepEqual(result.issues, []);
  assert.equal(result.type, "Design System Intent Required");
  assert.ok(validateArtifactText(legacy, { role: "manager-dev" }).issues.length);
});

test("rejects ambiguous legacy proposals before recovery", () => {
  for (const text of [
    legacy.replace("- Proposed DS intent:", "- Missing:"),
    legacy + "\n- Proposed DS intent: Also change the navigation."
  ]) {
    assert.ok(validateArtifactText(text, { role: "manager-po" }).issues.length);
  }
});

test("keeps outgoing dependency requests separate from local questions", () => {
  const proposal = JSON.stringify({
    acceptance: "Results match the filter.",
    capability: "example.filter",
    intent: "Support filtering.",
    kind: "Dependency Intent",
    provider: "api",
    requester: "manager"
  });
  const questions = `Product Questions
- PQ-001
  - Context: The selection can be cleared.
  - Question: Should that restore all results?`;
  const po = { role: "manager-po" };
  assert.deepEqual(validateArtifactText(questions, po).issues, []);
  assert.ok(validateArtifactText(proposal, po).issues.length);
  assert.ok(validateArtifactText(questions + "\n" + proposal, po).issues.length);
});
