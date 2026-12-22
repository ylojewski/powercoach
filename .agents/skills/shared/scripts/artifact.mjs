import { Buffer } from "node:buffer";
import process from "node:process";

export const TICKET_ID = /^SR-(?!000)\d{3}$/;

export function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function fieldValue(text, field) {
  return text.match(new RegExp(`^[\\t ]*-[\\t ]+${escapeRegExp(field)}:[\\t ]*(.+)$`, "m"))?.[1].trim();
}

// Validate control fields only in their own result, outside attached evidence and tickets.
export function artifactBody(text, types, issues) {
  const lines = text.split(/\r?\n/);
  if (lines.slice(1).some((line) => types.includes(line.trim()))) {
    issues.push("Expected exactly one result per artifact");
  }
  if (text.includes("`")) issues.push("Artifact must not contain backticks");
  if (/"kind"\s*:\s*"Dependency Intent"/.test(text)) {
    issues.push("A Dependency Intent must be validated separately");
  }

  const assets = blockForHeader(text, "PM Visual Assets");
  if (assets.count > 1) issues.push("Duplicate PM Visual Assets");
  const body = text.split(/^Spec Revision Ticket[\t ]*$/m, 1)[0].trimEnd();
  const [main, annex] = body.split(/^PM Visual Assets[\t ]*$/m);
  if (assets.count && (annex === undefined || !annex.trim() || /^-\s+[\w -]+:/m.test(annex))) {
    issues.push("Expected only asset paths before the ticket");
  }
  if (["Review Go", "QA Go"].includes(lines[0].trim()) &&
      /^[\t ]*-[\t ]+(?:Findings:|(?:CR|QA|SQ)-\d+\b)/m.test(main)) {
    issues.push("A Go verdict cannot carry findings or questions");
  }
  return main.trimEnd();
}

export function blockForHeader(text, header) {
  const matches = [...text.matchAll(new RegExp(`^${escapeRegExp(header)}[\\t ]*$`, "gm"))];
  if (matches.length !== 1) return { block: null, count: matches.length };
  return { block: text.slice(matches[0].index), count: matches.length };
}

function fieldMarker(text, field, issues) {
  const pattern = new RegExp(`^[\\t ]*-[\\t ]+${escapeRegExp(field)}:`, "gm");
  const matches = [...text.matchAll(pattern)];
  if (matches.length > 1) issues.push(`Duplicate field: ${field}`);
  return matches[0];
}

export function requireField(text, field, issues) {
  fieldMarker(text, field, issues);
  const value = fieldValue(text, field);
  if (!value) issues.push(`Missing field: ${field}`);
  return value;
}

export function requireHeader(text, field, issues) {
  const marker = fieldMarker(text, field, issues);
  if (!marker) {
    issues.push(`Missing field: ${field}`);
    return;
  }
  const lines = text.slice(marker.index + marker[0].length).split(/\r?\n/);
  const first = lines.find((line) => line.trim());
  if (!first || (!lines[0].trim() && /^-\s+[^:]+:/.test(first))) {
    issues.push(`Empty field: ${field}`);
  }
}

export function validateAddresses(text, issues, { specOnly = false } = {}) {
  const value = requireField(text, "Addresses", issues);
  if (!value || value === "none") return;
  const ids = value.split(/(?:[\s,;/+&]|\b(?:and|et)\b)+/).filter(Boolean);
  if (!ids.length) issues.push("Addresses must be none or contain correction IDs");
  if (new Set(ids).size !== ids.length) issues.push("Duplicate correction ID in Addresses");
  for (const id of ids) {
    if (!/^(CR|QA|SQ)-\d{3}$/.test(id) || (specOnly && !id.startsWith("SQ-"))) {
      issues.push(`Addresses must not contain ${id}`);
    }
  }
}

export function validateReviewFiles(text, root, issues) {
  for (const [, file] of text.matchAll(/^[\t ]*-[\t ]+File:[\t ]*(.+)$/gm)) {
    const location = file.trim();
    if (!location.startsWith(root) || location.split("/").includes("..") ||
        !/[^/]:[1-9]\d*$/.test(location)) {
      issues.push(`Invalid Review Ko file location: ${location}`);
    }
  }
}

export function validateItemBlocks(text, prefix, fields, issues, ticketSpec) {
  const markers = [...text.matchAll(new RegExp(`^[\\t ]*-[\\t ]+(${prefix}-\\d{3})[\\t ]*$`, "gm"))];
  const ids = markers.map((match) => match[1]);
  if (ids.length === 0) issues.push(`No ${prefix}-* item found`);
  if (new Set(ids).size !== ids.length) issues.push(`Duplicate ${prefix}-* identifier`);

  for (const [index, marker] of markers.entries()) {
    const id = marker[1];
    const block = text.slice(marker.index, markers[index + 1]?.index ?? text.length);
    for (const field of fields) {
      fieldMarker(block, field, issues);
      const value = fieldValue(block, field);
      if (!value) issues.push(`${id} missing field: ${field}`);
      if (field === "Spec" && ticketSpec && value && value !== ticketSpec) {
        issues.push(`${id} Spec must match its ticket`);
      }
    }
  }
}

export function validateTicketRevisions(id, fromRevision, toRevision, issues) {
  const validId = TICKET_ID.test(id);
  const positive = /^[1-9]\d*$/;
  if (id && !validId) issues.push("Spec Revision Ticket ID must be SR-###");
  if (fromRevision && fromRevision !== "none" && !positive.test(fromRevision)) {
    issues.push("From revision must be a positive integer or none");
  }
  if (!positive.test(toRevision)) {
    if (toRevision) issues.push("To revision must be a positive integer");
    return;
  }

  const toNumber = Number(toRevision);
  if (validId && Number(id.slice(3)) !== toNumber) {
    issues.push("Spec Revision Ticket ID must match To revision");
  }
  if (fromRevision === "none" && toNumber !== 1) {
    issues.push("New specs must use From revision none and To revision 1");
  }
  if (positive.test(fromRevision) && toNumber !== Number(fromRevision) + 1) {
    issues.push("To revision must be exactly From revision + 1");
  }
}

export async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}
