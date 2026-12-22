#!/usr/bin/env node

import fs from "node:fs";
import process from "node:process";
import { fileURLToPath } from "node:url";

import {
  TICKET_ID,
  artifactBody,
  blockForHeader,
  escapeRegExp,
  fieldValue,
  readStdin,
  requireField,
  requireHeader,
  validateAddresses,
  validateItemBlocks,
  validateReviewFiles,
  validateTicketRevisions
} from "../../shared/scripts/artifact.mjs";
import { specs } from "../../shared/scripts/spec.ts";

const ROLE_TYPES = {
  "ui-dev": ["Implementation Ready", "Blocked"],
  "ui-dev-advice": ["Technical Specification Advice", "Blocked"],
  "ui-po": [
    "Product Questions",
    "Technical Question For ui-dev",
    "Specification Ready",
    "Blocked"
  ],
  "ui-qa": ["QA Go", "QA Ko", "Spec Questions", "Blocked"],
  "ui-review": ["Review Go", "Review Ko", "Blocked"],
  "ui-tdd": ["Test Ready", "Blocked"]
};

// Keep saved handoffs readable without rewriting their tickets or evidence.
const LEGACY_QUESTION = "Technical Question For ds-dev";

function currentRole(role) {
  return role?.replace(/^ds-/, "ui-");
}

const ARTIFACT_TYPES = [...new Set([LEGACY_QUESTION, ...Object.values(ROLE_TYPES).flat()])].sort(
  (a, b) => b.length - a.length
);
const BATCH_RESULT_ROLES = new Set([
  "ui-po",
  "ui-tdd",
  "ui-dev",
  "ui-review",
  "ui-qa"
]);

const SPEC_PATH = specs.ui.path;
const REVISION_TICKET_TYPES = new Set([
  "Specification Ready",
  "Test Ready",
  "Implementation Ready",
  "Review Ko",
  "Review Go",
  "QA Ko",
  "QA Go",
  "Spec Questions"
]);

function splitArtifactText(text) {
  const normalized = text.trim();
  if (!normalized) return [];

  const headers = [...normalized.matchAll(
    new RegExp(
      `^(${ARTIFACT_TYPES.map(escapeRegExp).join("|")})[\\t ]*$`,
      "gm"
    )
  )];

  if (headers.length <= 1) return [normalized];

  return headers.map((header, index) =>
    normalized.slice(
      header.index,
      headers[index + 1]?.index ?? normalized.length
    ).trim()
  );
}

function validatePlainField(value, field, issues) {
  if (value?.includes("`")) {
    issues.push(`${field} must not use backticks or markdown formatting`);
  }
}

function listFieldItems(text, field) {
  const lines = text.split(/\r?\n/);
  const startIndex = lines.findIndex((line) =>
    new RegExp(`^[\\t ]*-[\\t ]+${escapeRegExp(field)}:[\\t ]*$`).test(line)
  );

  if (startIndex < 0) return [];

  const items = [];
  for (const line of lines.slice(startIndex + 1)) {
    if (/^-[\t ]+[A-Z][^:\n]*:/.test(line)) break;

    const match = line.match(/^[\t ]{2,}-[\t ]+(.+)$/);
    if (match) items.push(match[1].trim());
  }

  return items;
}

function unique(values) {
  return new Set(values).size === values.length;
}

function sameMultiset(left, right) {
  if (left.length !== right.length) return false;

  const counts = new Map();
  for (const value of left) counts.set(value, (counts.get(value) ?? 0) + 1);

  for (const value of right) {
    const count = counts.get(value);
    if (!count) return false;
    if (count === 1) counts.delete(value);
    else counts.set(value, count - 1);
  }

  return counts.size === 0;
}

function validateSpecPath(value, field, issues) {
  validatePlainField(value, field, issues);
  if (value && !SPEC_PATH.test(value)) {
    issues.push(`${field} must be a Powercoach UI spec path`);
  }
}

function validateFamily(text, ticketSpec, issues, ...fields) {
  const family = SPEC_PATH.exec(ticketSpec);
  if (!family) return;
  const [, kind, name] = family;
  const target = `packages/ui/src/${kind}/${name}`;
  for (const field of fields) {
    const value = requireField(text, field, issues);
    const expected = field === "Test" ? `${target}/${name}.test.tsx` : target;
    if (value && value !== expected && !(field === "Target" && value === target + "/")) {
      issues.push(`${field} must match the spec family: ${expected}`);
    }
  }
}

function validatePass(value, issues) {
  validatePlainField(value, "Pass", issues);
  if (value && !["initial", "correction"].includes(value)) {
    issues.push("Pass must be initial or correction");
  }
}

function validateRevisionTicketScope(text, issues) {
  const items = listFieldItems(text, "Scope");
  if (items.length === 0) {
    issues.push("Spec Revision Ticket Scope must contain at least one bullet");
    return;
  }

  for (const [index, item] of items.entries()) {
    const field = `Spec Revision Ticket Scope item ${index + 1}`;
    validatePlainField(item, field, issues);

    if (/^(Document|Update|Describe|Mention|Write|Revise)\b/i.test(item)) {
      issues.push(`${field} must describe the public change, not an authoring task`);
    }

    if (/\bSpec(?:ification)? changes from revision\b/i.test(item)) {
      issues.push(`${field} must use "Spec changes: lines ..." without repeating revision numbers`);
    }

    const ranges = item.match(/\bSpec changes: lines (\d+(?:-\d+)?(?:, \d+(?:-\d+)?)*)\.$/)?.[1];
    if (!ranges) {
      issues.push(`${field} must end with "Spec changes: lines <line-range>."`);
      continue;
    }
    for (const range of ranges.split(", ")) {
      const [start, end = start] = range.split("-").map(Number);
      if (start < 1 || end < start || !Number.isSafeInteger(end)) {
        issues.push(`${field} has an invalid line range: ${range}`);
      }
    }
  }
}

function validateRevisionTicket(text, issues, { required, spec } = {}) {
  const { block, count } = blockForHeader(text, "Spec Revision Ticket");

  if (!required && count === 0) return;
  if (count !== 1) {
    issues.push("Artifact must contain exactly one Spec Revision Ticket");
    return;
  }

  const id = requireField(block, "ID", issues);
  validatePlainField(id, "ID", issues);

  const ticketSpec = requireField(block, "Spec", issues);
  validateSpecPath(ticketSpec, "Spec Revision Ticket Spec", issues);
  if (spec && ticketSpec && spec !== ticketSpec) {
    issues.push("Spec Revision Ticket Spec must match artifact Spec");
  }

  const fromRevision = requireField(block, "From revision", issues);
  const toRevision = requireField(block, "To revision", issues);
  validatePlainField(fromRevision, "From revision", issues);
  validatePlainField(toRevision, "To revision", issues);
  validateTicketRevisions(id, fromRevision, toRevision, issues);

  validatePlainField(requireField(block, "Reason", issues), "Reason", issues);
  requireHeader(block, "Scope", issues);
  validateRevisionTicketScope(block, issues);
  requireHeader(block, "Non-scope", issues);
  return ticketSpec;
}

function revisionTicketRef(text) {
  const { block, count } = blockForHeader(text, "Spec Revision Ticket");
  if (count !== 1) return null;

  const id = fieldValue(block, "ID");
  const spec = fieldValue(block, "Spec");

  if (!id || !spec) return null;

  return {
    id,
    identity: `${spec}#${id}`,
    spec
  };
}

function normalizeExpectedTickets(value) {
  if (!value) return [];

  return value
    .split(",")
    .map((ticket) => ticket.trim())
    .filter(Boolean);
}

function isTicketReference(ticket) {
  const [spec, id, ...extra] = ticket.split("#");
  return !extra.length && SPEC_PATH.test(spec) && TICKET_ID.test(id);
}

function expectedTicketIssues(expectedTickets) {
  const issues = [];
  const hasIds = expectedTickets.some((ticket) => TICKET_ID.test(ticket));
  const hasReferences = expectedTickets.some(isTicketReference);

  for (const ticket of expectedTickets) {
    if (!TICKET_ID.test(ticket) && !isTicketReference(ticket)) {
      issues.push(
        `Expected ticket must be SR-### or packages/ui/docs/design-system/<kind>/<Name>.md#SR-###: ${ticket}`
      );
    }
  }

  if (hasIds && !unique(expectedTickets)) {
    issues.push("Repeated SR IDs require spec-qualified references");
  }
  if (hasIds && hasReferences) {
    issues.push("Expected linked SR batch tickets must not mix raw IDs and spec-qualified references");
  }

  return issues;
}

function ticketKeysForExpected(ticketRefs, expectedTickets) {
  const useIdentity = expectedTickets.some(isTicketReference);
  return ticketRefs.map((ticketRef) => useIdentity ? ticketRef.identity : ticketRef.id);
}

export function validateArtifactText(text, { role } = {}) {
  const issues = [];
  const normalized = artifactBody(text.trim(), ARTIFACT_TYPES, issues);
  const header = normalized.split(/\r?\n/, 1)[0]?.trim();
  const type = header === LEGACY_QUESTION ? "Technical Question For ui-dev" : header;
  const allowed = ROLE_TYPES[currentRole(role)];

  if (!allowed) issues.push(`Unknown role: ${role ?? "<missing>"}`);
  if (!type) issues.push("Artifact is empty");
  if (allowed && !allowed.includes(type)) {
    issues.push(`Artifact type ${type || "<missing>"} is not allowed for ${role}`);
  }

  if (issues.length > 0 && !type) return { issues, type: null };

  const ticketSpec = validateRevisionTicket(text.trim(), issues, {
    required: REVISION_TICKET_TYPES.has(type),
    spec: fieldValue(normalized, "Spec")
  });

  if (type === "Blocked") {
    for (const field of ["Role", "Target", "Reason", "Resume with"]) {
      validatePlainField(requireField(normalized, field, issues), field, issues);
    }
  }

  if (type === "Product Questions") {
    validateItemBlocks(normalized, "PQ", ["Context", "Question"], issues);
  }

  if (type === "Technical Question For ui-dev") {
    const id = requireField(normalized, "ID", issues);
    validatePlainField(id, "ID", issues);
    if (id && !/^TQ-\d{3}$/.test(id)) issues.push("ID must be TQ-###");
    validatePlainField(
      requireField(normalized, "Component or animation", issues),
      "Component or animation",
      issues
    );
    validateSpecPath(requireField(normalized, "Spec", issues), "Spec", issues);
    requireField(normalized, "Context", issues);
    requireHeader(normalized, "Questions", issues);
    if (!/^- Questions:[\t ]*$/m.test(normalized)) issues.push("Expected a Questions list");
  }

  if (type === "Technical Specification Advice") {
    const respondsTo = requireField(normalized, "Responds to", issues);
    validatePlainField(respondsTo, "Responds to", issues);
    if (respondsTo && !/^TQ-\d{3}$/.test(respondsTo)) {
      issues.push("Responds to must be TQ-###");
    }
    for (const field of [
      "Answers",
      "Base UI references",
      "Risks or open questions"
    ]) {
      requireHeader(normalized, field, issues);
    }
  }

  if (type === "Specification Ready") {
    validateSpecPath(requireField(normalized, "Spec", issues), "Spec", issues);
    const approval = requireField(normalized, "Approval", issues);
    validatePlainField(approval, "Approval", issues);
    if (approval && approval !== "explicit PM/user go") {
      issues.push("Approval must be explicit PM/user go");
    }
    validateAddresses(normalized, issues, { specOnly: true });
  }

  if (type === "Test Ready") {
    validateSpecPath(requireField(normalized, "Spec", issues), "Spec", issues);
    validateFamily(normalized, ticketSpec, issues, "Test");
    validatePlainField(requireField(normalized, "Contracts", issues), "Contracts", issues);
    validateAddresses(normalized, issues);
    requireHeader(normalized, "Untestable findings", issues);
  }

  if (type === "Implementation Ready") {
    validateSpecPath(requireField(normalized, "Spec", issues), "Spec", issues);
    validateFamily(normalized, ticketSpec, issues, "Test", "Target");
    validateAddresses(normalized, issues);
  }

  if (type === "Review Ko") {
    validateSpecPath(requireField(normalized, "Spec", issues), "Spec", issues);
    validateFamily(normalized, ticketSpec, issues, "Target");
    validatePass(requireField(normalized, "Pass", issues), issues);
    validateItemBlocks(
      normalized,
      "CR",
      ["Owner", "File", "Rule", "Observed", "Required correction"],
      issues
    );
    validateReviewFiles(normalized, "packages/ui/", issues);
    for (const owner of [...normalized.matchAll(/^\s*-\s+Owner:\s*(.+)$/gm)]) {
      validatePlainField(owner[1].trim(), "Owner", issues);
      if (!["ui-tdd", "ui-dev"].includes(currentRole(owner[1].trim()))) {
        issues.push(`Invalid Review Ko owner: ${owner[1].trim()}`);
      }
    }
  }

  if (type === "Review Go") {
    validateSpecPath(requireField(normalized, "Spec", issues), "Spec", issues);
    validateFamily(normalized, ticketSpec, issues, "Target");
    validatePass(requireField(normalized, "Pass", issues), issues);
  }

  if (type === "QA Ko") {
    validateSpecPath(requireField(normalized, "Spec", issues), "Spec", issues);
    validatePass(requireField(normalized, "Pass", issues), issues);
    validateItemBlocks(
      normalized,
      "QA",
      ["Contract", "Expected", "Observed", "Evidence", "Required correction"],
      issues
    );
  }

  if (type === "QA Go") {
    validateSpecPath(requireField(normalized, "Spec", issues), "Spec", issues);
    validatePass(requireField(normalized, "Pass", issues), issues);
  }

  if (type === "Spec Questions") {
    validateItemBlocks(
      normalized,
      "SQ",
      ["Spec", "Context", "Question"],
      issues,
      ticketSpec
    );
    for (const match of normalized.matchAll(/^\s*-\s+Spec:\s*(.+)$/gm)) {
      validateSpecPath(match[1].trim(), "Spec", issues);
    }
  }

  return { issues, type };
}

export function validateArtifactBatchText(text, { role, expectedTickets = [] } = {}) {
  const artifacts = splitArtifactText(text);
  const normalized = text.trim();

  if (artifacts.length <= 1) {
    const result = validateArtifactText(artifacts[0] ?? "", { role });
    const ticketRefs = [revisionTicketRef(artifacts[0] ?? "")].filter(Boolean);
    const issues = [...result.issues, ...expectedTicketIssues(expectedTickets)];
    const ticketKeys = ticketKeysForExpected(ticketRefs, expectedTickets);

    // A standalone blocker interrupts the whole batch without claiming any verdict.
    const interrupted = result.type === "Blocked" && ticketRefs.length === 0;
    if (!interrupted && expectedTickets.length > 0 && !sameMultiset(ticketKeys, expectedTickets)) {
      issues.push("Artifact tickets must exactly match expected linked SR batch tickets");
    }

    return {
      artifacts: [{
        text: artifacts[0] ?? "",
        ticketId: ticketRefs[0]?.id ?? null,
        ticketIdentity: ticketRefs[0]?.identity ?? null,
        type: result.type
      }],
      issues,
      type: result.type
    };
  }

  const issues = [...expectedTicketIssues(expectedTickets)];
  if (!expectedTickets.length) issues.push("Multiple results require an explicit linked batch");
  const firstHeader = normalized.match(
    new RegExp(
      `^(${ARTIFACT_TYPES.map(escapeRegExp).join("|")})[\\t ]*$`,
      "m"
    )
  );
  const prelude = firstHeader?.index ? normalized.slice(0, firstHeader.index).trim() : "";
  if (prelude) {
    issues.push("Linked batch response must start with the first result artifact");
  }

  const results = artifacts.map((artifact) => validateArtifactText(artifact, { role }));

  if (!BATCH_RESULT_ROLES.has(currentRole(role))) {
    issues.push(`Role ${role ?? "<missing>"} does not accept linked batch responses`);
  }

  for (const [index, result] of results.entries()) {
    for (const issue of result.issues) {
      issues.push(`Artifact ${index + 1}: ${issue}`);
    }
    if (result.type === "Blocked") {
      issues.push("Blocked must be returned alone, not inside a linked batch response");
    }
  }

  const ticketRefs = artifacts.map(revisionTicketRef).filter(Boolean);
  const ticketIdentities = ticketRefs.map((ticketRef) => ticketRef.identity);
  if (ticketRefs.length !== artifacts.length) {
    issues.push("Every linked batch artifact must contain one Spec Revision Ticket");
  }
  if (!unique(ticketIdentities)) {
    issues.push("Linked batch artifacts must not duplicate Spec Revision Ticket identities");
  } else if (!unique(ticketRefs.map((ticket) => ticket.spec))) {
    issues.push("Only one active revision is allowed per spec");
  }
  if (
    expectedTickets.length > 0
    && !sameMultiset(ticketKeysForExpected(ticketRefs, expectedTickets), expectedTickets)
  ) {
    issues.push("Artifact tickets must exactly match expected linked SR batch tickets");
  }

  return {
    artifacts: artifacts.map((artifact, index) => ({
      text: artifact,
      ticketId: revisionTicketRef(artifact)?.id ?? null,
      ticketIdentity: revisionTicketRef(artifact)?.identity ?? null,
      type: results[index]?.type ?? null
    })),
    issues,
    type: "Artifact Batch"
  };
}

async function runCli() {
  const roleIndex = process.argv.indexOf("--role");
  const role = roleIndex >= 0 ? process.argv[roleIndex + 1] : undefined;
  const ticketsIndex = process.argv.indexOf("--tickets");
  const expectedTickets = normalizeExpectedTickets(
    ticketsIndex >= 0 ? process.argv[ticketsIndex + 1] : ""
  );
  const file = process.argv.find(
    (argument, index) =>
      index > 1
      && index !== roleIndex
      && index !== roleIndex + 1
      && index !== ticketsIndex
      && index !== ticketsIndex + 1
      && !argument.startsWith("--")
  );
  const text = file ? fs.readFileSync(file, "utf8") : await readStdin();
  const result = validateArtifactBatchText(text, { expectedTickets, role });

  if (result.issues.length > 0) {
    console.error("Artifact Validation: blocked");
    for (const issue of result.issues) console.error(`- ${issue}`);
    process.exitCode = 1;
    return;
  }

  console.log("Artifact Validation: go");
  console.log(`- Role: ${currentRole(role)}`);
  console.log(`- Type: ${result.type}`);
  if (result.artifacts.length > 1) {
    console.log(`- Artifacts: ${result.artifacts.length}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await runCli();
