#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

import { inspectSpecFile, readMarkdown, specs } from "../../shared/scripts/spec.ts";

const REQUIRED_SECTIONS = ["Overview", "Anatomy", "Examples", "Use Cases"];
const STANDARD_SECTIONS = new Set([
  ...REQUIRED_SECTIONS,
  "Accessibility",
  "Behavior",
  "Motion"
]);
const PACKAGE_NAME = "@powercoach/ui";
const PASCAL_CASE_NAME = /^[A-Z][A-Za-z0-9]*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function unique(values) {
  return new Set(values).size === values.length;
}

function monotonic(values) {
  const numbers = values.map((value) => Number(value.split("-")[1]));
  return numbers.every((value, index) => index === 0 || value > numbers[index - 1]);
}

function exportAllows(exportsField, subpath) {
  if (subpath === ".") return Boolean(exportsField?.["."]);
  if (exportsField?.[subpath]) return true;

  return Object.keys(exportsField ?? {}).some((key) => {
    if (!key.includes("*")) return false;
    const [prefix, suffix] = key.split("*");
    return subpath.startsWith(prefix) && subpath.endsWith(suffix);
  });
}

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return null;

  const values = {};
  const unknown = [];
  const duplicates = [];

  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const fieldMatch = trimmed.match(/^([A-Za-z]+):\s*(.+)$/);
    if (!fieldMatch) {
      unknown.push(trimmed);
      continue;
    }

    const [, key, value] = fieldMatch;
    if (!["revision", "date"].includes(key)) unknown.push(key);
    if (Object.hasOwn(values, key)) duplicates.push(key);
    values[key] = value.trim();
  }

  return { duplicates, unknown, values };
}

export function validateSpecText(
  markdown,
  {
    expectedName,
    kind,
    packageExports
  } = {}
) {
  const issues = [];
  const frontmatter = parseFrontmatter(markdown);
  // JSX and imports use the full examples. Only prose defines headings and coverage.
  const { openFence, prose: lines } = readMarkdown(markdown);
  if (openFence) issues.push("Close the Markdown code fence");
  const prose = lines.join("\n");
  const titles = [...prose.matchAll(/^# ([^\n]+)$/gm)].map((match) => match[1].trim());
  const sections = [];
  const exampleBlocks = [];
  const useCaseBlocks = [];
  for (const block of prose.split(/(?=^#{1,3} )/m)) {
    const heading = block.match(/^## (.+)/);
    if (heading) sections.push(heading[1].trim());
    const id = block.match(/^### ((?:EX|UC)-\d+)\b/)?.[1];
    if (!id) continue;
    const example = id.startsWith("EX-");
    const expected = example ? "Examples" : "Use Cases";
    if (sections.at(-1) !== expected) issues.push(`${id} must be in ${expected}`);
    (example ? exampleBlocks : useCaseBlocks).push({ block, id });
  }
  const allExamples = exampleBlocks.map(({ id }) => id);
  const allUseCases = useCaseBlocks.map(({ id }) => id);

  const examples = allExamples.filter((id) => /^EX-\d{3}$/.test(id));
  const useCases = allUseCases.filter((id) => /^UC-\d{3}$/.test(id));

  if (!frontmatter) {
    issues.push("Spec must start with revision/date frontmatter");
  } else {
    const revision = frontmatter.values.revision;
    const date = frontmatter.values.date;

    for (const key of frontmatter.duplicates) {
      issues.push(`Duplicate spec metadata: ${key}`);
    }
    if (frontmatter.unknown.length > 0) {
      issues.push("Spec frontmatter must contain only revision and date");
    }
    if (!revision) {
      issues.push("Spec frontmatter missing revision");
    } else if (!/^[1-9]\d*$/.test(revision)) {
      issues.push("Spec revision must be a positive integer");
    }
    if (!date) {
      issues.push("Spec frontmatter missing date");
    } else if (!ISO_DATE.test(date)) {
      issues.push("Spec date must use YYYY-MM-DD");
    } else {
      const parsed = new Date(`${date}T00:00:00Z`);
      if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
        issues.push("Spec date must be a calendar date");
      }
    }
  }

  if (titles.length !== 1) issues.push("Spec must contain exactly one H1 title");
  const title = titles[0];
  if (title && !PASCAL_CASE_NAME.test(title)) {
    issues.push("Spec title must be a PascalCase public name");
  }
  if (expectedName && title !== expectedName) {
    issues.push(`Spec title must match filename: ${expectedName}`);
  }
  if (kind === "animations" && title && !title.endsWith("Animation")) {
    issues.push("Reusable animation name must end with Animation");
  }
  if (kind === "components" && title && PASCAL_CASE_NAME.test(title)) {
    // A public part appears in a section or JSX. Prose may describe a Base UI
    // primitive or explicitly say that a Root export does not exist.
    const publicParts = new Set(
      sections.filter((section) => section !== title && !STANDARD_SECTIONS.has(section))
    );
    const tags = new RegExp(`<${title}(?:\\.([A-Z][A-Za-z0-9]*)|(Root))\\b`, "g");
    for (const [, part, root] of markdown.matchAll(tags)) publicParts.add(part ?? root);

    if (publicParts.size === 1 && publicParts.has("Root")) {
      issues.push("Single-part component specs must use the component name, not Root");
    }
  }

  for (const section of REQUIRED_SECTIONS) {
    if (!sections.includes(section)) issues.push(`Missing section: ${section}`);
    else if (sections.indexOf(section) !== sections.lastIndexOf(section)) issues.push(`Duplicate section: ${section}`);
  }
  const requiredSectionPositions = REQUIRED_SECTIONS
    .map((section) => sections.indexOf(section))
    .filter((position) => position >= 0);
  if (
    requiredSectionPositions.some(
      (position, index) =>
        index > 0 && position <= requiredSectionPositions[index - 1]
    )
  ) {
    issues.push("Required sections are out of order");
  }
  if (examples.length === 0) issues.push("No EX-* example found");
  if (useCases.length === 0) issues.push("No UC-* use case found");
  if (allExamples.some((id) => !/^EX-\d{3}$/.test(id))) {
    issues.push("EX-* identifiers must use three digits");
  }
  if (allUseCases.some((id) => !/^UC-\d{3}$/.test(id))) {
    issues.push("UC-* identifiers must use three digits");
  }
  if (!unique(examples)) issues.push("Duplicate EX-* identifier");
  if (!unique(useCases)) issues.push("Duplicate UC-* identifier");
  if (!monotonic(examples)) issues.push("EX-* identifiers must increase");
  if (!monotonic(useCases)) issues.push("UC-* identifiers must increase");

  const covered = new Set();

  for (const { block, id: exampleId } of exampleBlocks) {
    if (!/^Context:[ \t]*\S.*$/m.test(block)) {
      issues.push(`${exampleId} has no Context: value`);
    }
    if (!/^Expected behavior:[ \t]*\S.*$/m.test(block)) {
      issues.push(`${exampleId} has no Expected behavior: value`);
    }
    const lists = block.match(/^Covers:.*(?:\n[ \t]*UC-.*)*/gm) ?? [];
    const [list] = lists;
    if (lists.length !== 1 || !/^Covers:\s*UC-\d{3}(?:\s*,\s*UC-\d{3})*\s*$/.test(list)) {
      issues.push(`${exampleId} needs one Covers: UC-NNN list`);
      continue;
    }
    const ids = list.match(/UC-\d{3}/g);
    if (!unique(ids)) issues.push(`${exampleId} lists a use case more than once`);
    for (const id of ids) {
      covered.add(id);
      if (!useCases.includes(id)) issues.push(`${exampleId} covers unknown ${id}`);
    }
  }

  for (const useCase of useCases) {
    if (!covered.has(useCase)) issues.push(`${useCase} is not covered by an example`);
  }

  for (const { block, id: useCaseId } of useCaseBlocks) {
    for (const step of ["Given", "When", "Then"]) {
      if (!new RegExp(`^${step}[ \\t]+\\S.*$`, "m").test(block)) {
        issues.push(`${useCaseId} has no ${step} step`);
      }
    }
  }

  if (packageExports) {
    const imports = [
      ...markdown.matchAll(/from\s+["'](@powercoach\/ui(?:\/[^"']+)?)["']/g)
    ].map((match) => match[1]);

    for (const specifier of imports) {
      const suffix = specifier.slice(PACKAGE_NAME.length);
      const subpath = suffix ? `.${suffix}` : ".";
      if (!exportAllows(packageExports, subpath)) {
        issues.push(`Package does not export ${specifier}`);
      }
    }
  }

  return {
    date: frontmatter?.values.date,
    examples,
    issues,
    revision: frontmatter?.values.revision,
    useCases
  };
}

export function validateSpecFile(specPath, packageJsonPath) {
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));
  let result;
  const issues = inspectSpecFile(
    path.resolve(specPath),
    path.dirname(packageJsonPath),
    "docs/design-system",
    specs.ui.relative,
    (markdown, relativePath) => {
      const [, kind, expectedName] = specs.ui.relative.exec(relativePath);
      result = validateSpecText(markdown, { expectedName, kind, packageExports: packageJson.exports });
      return result.issues;
    }
  );
  return result ?? { examples: [], issues, useCases: [] };
}

function runCli() {
  const specArgument = process.argv[2];
  if (!specArgument) {
    console.error("Usage: validate-spec.mjs <spec-path>");
    process.exitCode = 2;
    return;
  }

  const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
  const repositoryRoot = path.resolve(scriptDirectory, "../../../..");
  const specPath = path.resolve(process.cwd(), specArgument);
  const packageJsonPath = path.join(repositoryRoot, "packages/ui/package.json");
  const result = validateSpecFile(specPath, packageJsonPath);

  if (result.issues.length > 0) {
    console.error("Spec Validation: blocked");
    for (const issue of result.issues) console.error(`- ${issue}`);
    process.exitCode = 1;
    return;
  }

  console.log("Spec Validation: go");
  console.log(`- Spec: ${path.relative(repositoryRoot, specPath)}`);
  console.log(`- Revision: ${result.revision}`);
  console.log(`- Date: ${result.date}`);
  console.log(`- Examples: ${result.examples.length}`);
  console.log(`- Use cases: ${result.useCases.length}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) runCli();
