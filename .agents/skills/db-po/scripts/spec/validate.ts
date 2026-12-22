import { inspectSpec, inspectSpecFile, runSpecCli, specs } from '../../../shared/scripts/spec.ts'

const { relative: allowedPath, root: specRoot } = specs.db
export { specRoot }

export function isDbSpec(path: string) {
  return specs.db.path.test(path)
}

export function validateSpec(markdown: string, pathWithinSpecs: string): string[] {
  const { errors, sections, content } = inspectSpec(markdown)
  if (!allowedPath.test(pathWithinSpecs)) errors.push('Use a lowercase DB Markdown path')
  const contract = sections.find(({ name }) => name === 'Public Contract')
  const required = pathWithinSpecs.startsWith('transverse/')
    ? ['Consumers', 'Guarantees']
    : ['Allowed states', 'Rejected states', 'Preservation']
  for (const label of required) {
    if (
      !contract?.lines.some(
        (line) => line.startsWith(label + ':') && line.slice(label.length + 1).trim()
      )
    ) {
      errors.push(`Public Contract needs a nonempty ${label}: line`)
    }
  }
  const internalPath =
    /(?:^|[^\w-])(?:(?:packages|@powercoach)\/(?:db|data-typebox)\/(?:src|scripts|dist)|@\/(?:core|lib|types|utils))(?![\w-])/m
  if (internalPath.test(content))
    errors.push('Describe persisted outcomes and public exports instead of internal paths')
  return errors
}

export function validateSpecFile(specPath: string, root = process.cwd()) {
  return inspectSpecFile(specPath, root, specRoot, allowedPath, validateSpec)
}

if (import.meta.main) runSpecCli(validateSpecFile)
