import { inspectSpec, inspectSpecFile, runSpecCli, slug } from '../../../shared/scripts/spec.ts'

const specRoot = 'apps/api/docs/specifications'
const allowedPath = new RegExp(`^(v[1-9]\\d*|transverse)/(?:${slug}/)*${slug}\\.md$`)

export function validateSpec(markdown: string, pathWithinSpecs: string): string[] {
  const { errors, contractSource, content } = inspectSpec(markdown)
  const path = allowedPath.exec(pathWithinSpecs)
  if (!path) errors.push('Use a versioned feature or transverse lowercase Markdown path')
  if (path && path[1] !== 'transverse') {
    const featurePath = '/' + pathWithinSpecs.slice(0, -'.md'.length)
    const method = '\\b(?:GET|HEAD|POST|PUT|PATCH|DELETE|OPTIONS|TRACE)'
    const separator = '(?:\\s+|\\s*\\|\\s*)'
    const operation = new RegExp(method + separator + featurePath + '(?=[/\\s?|]|$)')
    if (!contractSource.some((line) => operation.test(line.replaceAll('`', '')))) {
      errors.push(
        `Public Contract needs an HTTP method and ${featurePath} path or a child operation`
      )
    }
  }
  const internalPath =
    /(?:^|[^\w-])@\/(?:features|app|core|lib|types|utils|src|test|scripts)(?![\w-])/m
  const internalDataPath =
    /(?:^|[^\w-])(?:apps\/api|packages\/(?:db|data(?:\/(?:react|typebox))?)|@powercoach\/(?:api|db|data-react|data-typebox))\/(?:src|scripts|dist)(?![\w-])/m
  if (internalPath.test(content) || internalDataPath.test(content)) {
    errors.push('Use public operations and package imports instead of internal source paths')
  }
  return errors
}

export function validateSpecFile(specPath: string, root = process.cwd()): string[] {
  return inspectSpecFile(specPath, root, specRoot, allowedPath, validateSpec)
}

if (import.meta.main) runSpecCli(validateSpecFile)
