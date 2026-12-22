#!/usr/bin/env node

import fs from "node:fs";
import process from "node:process";

import {
  artifactBody,
  blockForHeader,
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
  "manager-dev": ["Implementation Ready", "Blocked"],
  "manager-dev-advice": ["Technical Manager Advice", "Blocked"],
  "manager-po": [
    "Product Questions",
    "Technical Question For manager-dev",
    "Feature Spec Ready",
    "Design System Intent Required",
    "Blocked"
  ],
  "manager-qa": ["QA Go", "QA Ko", "Spec Questions", "Blocked"],
  "manager-review": ["Review Go", "Review Ko", "Blocked"],
  "manager-tdd": ["Test Ready", "Blocked"]
};

const ARTIFACT_TYPES = Object.values(ROLE_TYPES).flat();
const SPEC_PATH = specs.manager.path;
const MANAGER_PATH = /^apps\/manager\/.+/;
const TEST_PATH = /^apps\/manager\/.+\.test\.(ts|tsx)$/;
const TICKET_TYPES = new Set([
  "Feature Spec Ready",
  "Test Ready",
  "Implementation Ready",
  "Review Go",
  "Review Ko",
  "QA Go",
  "QA Ko",
  "Spec Questions"
]);

function validatePlain(value, field, issues) {
  if (value?.includes("`")) issues.push(`${field} must not use backticks`);
}

function validatePath(value, regex, field, issues) {
  validatePlain(value, field, issues);
  if (value && (!regex.test(value) || value.split("/").includes(".."))) issues.push(`Invalid ${field}: ${value}`);
}

function validateTicket(text, issues, { required, spec } = {}) {
  const { block, count } = blockForHeader(text, "Spec Revision Ticket");
  if (!required && count === 0) return;
  if (count !== 1) {
    issues.push("Artifact must contain exactly one Spec Revision Ticket");
    return;
  }

  const id = requireField(block, "ID", issues);
  validatePlain(id, "Spec Revision Ticket ID", issues);

  const ticketSpec = requireField(block, "Spec", issues);
  validatePath(ticketSpec, SPEC_PATH, "Spec Revision Ticket Spec", issues);
  if (spec && ticketSpec && spec !== ticketSpec) issues.push("Spec Revision Ticket Spec must match artifact Spec");

  const fromRevision = requireField(block, "From revision", issues);
  const toRevision = requireField(block, "To revision", issues);
  validatePlain(fromRevision, "From revision", issues);
  validatePlain(toRevision, "To revision", issues);
  validateTicketRevisions(id, fromRevision, toRevision, issues);
  validatePlain(requireField(block, "Reason", issues), "Reason", issues);
  requireHeader(block, "Scope", issues);
  requireHeader(block, "Non-scope", issues);
  return ticketSpec;
}

export function validateArtifactText(text, { role } = {}) {
  const issues = [];
  const normalized = artifactBody(text.trim(), ARTIFACT_TYPES, issues);
  const type = normalized.split(/\r?\n/, 1)[0]?.trim();
  const allowed = ROLE_TYPES[role];

  if (!allowed) issues.push(`Unknown role: ${role ?? "<missing>"}`);
  if (!type) issues.push("Artifact is empty");
  if (allowed && !allowed.includes(type)) issues.push(`Artifact type ${type || "<missing>"} is not allowed for ${role}`);
  const ticketSpec = validateTicket(text.trim(), issues, {
    required: TICKET_TYPES.has(type),
    spec: fieldValue(normalized, "Spec")
  });

  if (type === "Blocked") {
    for (const field of ["Role", "Target", "Reason", "Resume with"]) {
      validatePlain(requireField(normalized, field, issues), field, issues);
    }
  }

  if (type === "Product Questions") {
    validateItemBlocks(normalized, "PQ", ["Context", "Question"], issues);
  }

  if (type === "Technical Question For manager-dev") {
    const id = requireField(normalized, "ID", issues);
    validatePlain(id, "ID", issues);
    if (id && !/^TQ-\d{3}$/.test(id)) issues.push("ID must be TQ-###");
    validatePath(requireField(normalized, "Spec", issues), SPEC_PATH, "Spec", issues);
    requireField(normalized, "Context", issues);
    requireHeader(normalized, "Questions", issues);
  }

  if (type === "Technical Manager Advice") {
    const respondsTo = requireField(normalized, "Responds to", issues);
    validatePlain(respondsTo, "Responds to", issues);
    if (respondsTo && !/^TQ-\d{3}$/.test(respondsTo)) issues.push("Responds to must be TQ-###");
    requireHeader(normalized, "Answers", issues);
    requireHeader(normalized, "Risks or open questions", issues);
  }

  if (type === "Feature Spec Ready") {
    validatePath(requireField(normalized, "Spec", issues), SPEC_PATH, "Spec", issues);
    const approval = requireField(normalized, "Approval", issues);
    validatePlain(approval, "Approval", issues);
    if (approval && approval !== "explicit PM/user go") issues.push("Approval must be explicit PM/user go");
    validateAddresses(normalized, issues, { specOnly: true });
  }

  if (type === "Design System Intent Required") {
    for (const field of ["Feature", "Manager spec", "User need", "Missing UI capability", "Consumer scenario", "Proposed DS intent"]) {
      validatePlain(requireField(normalized, field, issues), field, issues);
    }
  }

  if (type === "Test Ready") {
    validatePath(requireField(normalized, "Spec", issues), SPEC_PATH, "Spec", issues);
    validatePath(requireField(normalized, "Test", issues), TEST_PATH, "Test", issues);
    validatePlain(requireField(normalized, "Contracts", issues), "Contracts", issues);
    validateAddresses(normalized, issues);
    requireHeader(normalized, "Untestable findings", issues);
  }

  if (type === "Implementation Ready") {
    validatePath(requireField(normalized, "Spec", issues), SPEC_PATH, "Spec", issues);
    validatePath(requireField(normalized, "Test", issues), TEST_PATH, "Test", issues);
    validatePath(requireField(normalized, "Target", issues), MANAGER_PATH, "Target", issues);
    validateAddresses(normalized, issues);
  }

  if (type === "Review Ko") {
    validatePath(requireField(normalized, "Spec", issues), SPEC_PATH, "Spec", issues);
    validatePath(requireField(normalized, "Target", issues), MANAGER_PATH, "Target", issues);
    validateItemBlocks(normalized, "CR", ["Owner", "File", "Rule", "Observed", "Required correction"], issues);
    validateReviewFiles(normalized, "apps/manager/", issues);
    for (const [, owner] of normalized.matchAll(/^[\t ]*-[\t ]+Owner:[\t ]*(.+)$/gm)) {
      if (!["manager-tdd", "manager-dev"].includes(owner.trim())) {
        issues.push(`Invalid Review Ko owner: ${owner.trim()}`);
      }
    }
  }

  if (type === "Review Go") {
    validatePath(requireField(normalized, "Spec", issues), SPEC_PATH, "Spec", issues);
    validatePath(requireField(normalized, "Target", issues), MANAGER_PATH, "Target", issues);
  }

  if (type === "QA Ko") {
    validatePath(requireField(normalized, "Spec", issues), SPEC_PATH, "Spec", issues);
    validateItemBlocks(normalized, "QA", ["Contract", "Expected", "Observed", "Evidence", "Required correction"], issues);
  }

  if (type === "QA Go") {
    validatePath(requireField(normalized, "Spec", issues), SPEC_PATH, "Spec", issues);
  }

  if (type === "Spec Questions") {
    validateItemBlocks(normalized, "SQ", ["Spec", "Context", "Question"], issues, ticketSpec);
  }

  return { issues, type };
}

async function runCli() {
  const roleIndex = process.argv.indexOf("--role");
  const role = roleIndex >= 0 ? process.argv[roleIndex + 1] : undefined;
  const file = process.argv.find((argument, index) => index > 1 && index !== roleIndex && index !== roleIndex + 1 && !argument.startsWith("--"));
  const text = file ? fs.readFileSync(file, "utf8") : await readStdin();
  const result = validateArtifactText(text, { role });

  if (result.issues.length > 0) {
    for (const issue of result.issues) console.error(issue);
    process.exit(1);
  }
}

if (import.meta.main) {
  runCli().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  });
}
