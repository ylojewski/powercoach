import { readFileSync, realpathSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

const specRoot = 'apps/api/docs/specifications'
const slug = '[a-z][a-z0-9]*(?:-[a-z0-9]+)*'
const allowedPath = new RegExp(`^(v[1-9]\\d*|transverse)/(?:${slug}/)*${slug}\\.md$`)
const required = ['Overview', 'Public Contract', 'Examples', 'Use Cases'] as const

interface Section {
  name: string
  lines: string[]
}

function readMarkdown(markdown: string) {
  const lines = markdown.replace(/^\uFEFF/, '').split(/\r?\n/)
  // Code examples can contain headings, control labels or a GitHub-style fenced example.
  const prose: string[] = []
  let fence: string | undefined
  for (const line of lines) {
    if (fence) {
      if (line.trim().startsWith(fence) && line.trim().replaceAll(fence.charAt(0), '') === '') {
        fence = undefined
      }
      prose.push('')
      continue
    }
    const opening = /^ {0,3}(`{3,}|~{3,})/.exec(line)
    if (opening) fence = opening[1]
    prose.push(opening ? '' : line)
  }
  return { lines, prose, openFence: Boolean(fence) }
}

function inspectMetadata(lines: string[], errors: string[]) {
  const end = lines.indexOf('---', 1)
  if (lines[0] !== '---' || end < 0) {
    errors.push('Start the spec with revision and date frontmatter')
    return 0
  }
  const fields = new Map<string, string>()
  for (const line of lines.slice(1, end)) {
    if (!line.trim()) continue
    const [, name, value] = /^(revision|date):\s*(\S+)\s*$/.exec(line) ?? []
    if (!name || !value || fields.has(name)) {
      errors.push('Frontmatter accepts revision and date exactly once each')
      continue
    }
    fields.set(name, value)
  }
  if (!/^[1-9]\d*$/.test(fields.get('revision') ?? '')) {
    errors.push('Use a positive integer revision')
  }
  const date = fields.get('date') ?? ''
  const timestamp = Date.parse(date + 'T00:00:00Z')
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(timestamp) ||
    new Date(timestamp).toISOString().slice(0, 10) !== date
  ) {
    errors.push('Use a calendar approval date in YYYY-MM-DD format')
  }
  return end + 1
}

function blocks(section: Section | undefined, prefix: 'EX' | 'UC', errors: string[]) {
  const found: { id: string; lines: string[] }[] = []
  let previous = 0
  for (const line of section?.lines ?? []) {
    if (/^###\s/.test(line)) {
      const match = new RegExp(`^### (${prefix}-(\\d{3})) - (\\S.*)$`).exec(line)
      if (!match?.[1]) {
        errors.push(`Use ### ${prefix}-NNN - Title inside ${section?.name}`)
        continue
      }
      const number = Number(match[2])
      if (number <= previous || number === 0) {
        errors.push(`${prefix} IDs must be positive, unique and increasing: ${match[1]}`)
      }
      previous = number
      found.push({ id: match[1], lines: [] })
    } else {
      found.at(-1)?.lines.push(line)
    }
  }
  if (!found.length) errors.push(`At least one ${prefix} is required`)
  return found
}

function checkCases(sections: Section[], errors: string[]) {
  const examples = blocks(
    sections.find(({ name }) => name === 'Examples'),
    'EX',
    errors
  )
  const cases = blocks(
    sections.find(({ name }) => name === 'Use Cases'),
    'UC',
    errors
  )
  const known = new Set(cases.map(({ id }) => id))
  const covered = new Set<string>()
  for (const example of examples) {
    for (const label of ['Context:', 'Expected behavior:']) {
      if (
        !example.lines.some((line) => line.startsWith(label) && line.slice(label.length).trim())
      ) {
        errors.push(`${example.id} needs a nonempty ${label} line`)
      }
    }
    const covers = example.lines.filter((line) => line.startsWith('Covers:'))
    const [coverageLine] = covers
    if (
      !coverageLine ||
      covers.length !== 1 ||
      !/^Covers:\s*UC-\d{3}(?:\s*,\s*UC-\d{3})*\s*$/.test(coverageLine)
    ) {
      errors.push(`${example.id} needs one Covers: UC-NNN list`)
      continue
    }
    for (const id of coverageLine.match(/UC-\d{3}/g) ?? []) {
      if (!known.has(id)) errors.push(`${example.id} references unknown ${id}`)
      covered.add(id)
    }
  }
  for (const useCase of cases) {
    let last = -1
    for (const keyword of ['Given', 'When', 'Then']) {
      const index = useCase.lines.findIndex((line) => new RegExp(`^${keyword}\\s+\\S`).test(line))
      if (index <= last) errors.push(`${useCase.id} needs Given, When and Then in order`)
      last = Math.max(last, index)
    }
    if (!covered.has(useCase.id)) errors.push(`${useCase.id} has no covering example`)
  }
}

export function validateSpec(markdown: string, pathWithinSpecs: string): string[] {
  const errors: string[] = []
  const path = allowedPath.exec(pathWithinSpecs)
  if (!path) errors.push('Use a versioned feature or transverse lowercase Markdown path')
  const { lines, prose, openFence } = readMarkdown(markdown)
  if (openFence) errors.push('Close the Markdown code fence')
  const bodyStart = inspectMetadata(lines, errors)
  const body = prose.slice(bodyStart)
  const titles = body.filter((line) => /^# \S/.test(line))
  if (titles.length !== 1 || body.find((line) => line.trim()) !== titles[0]) {
    errors.push('Start the public document with one H1 title')
  }
  const sections: Section[] = []
  const contractSource: string[] = []
  for (const [index, line] of body.entries()) {
    const heading = /^## (\S.*)$/.exec(line)?.[1]
    if (heading) sections.push({ name: heading.trim(), lines: [] })
    else {
      const current = sections.at(-1)
      current?.lines.push(line)
      if (current?.name === 'Public Contract') contractSource.push(lines[bodyStart + index] ?? '')
    }
  }
  let previous = -1
  for (const name of required) {
    const matches = sections.filter((section) => section.name === name)
    const index = sections.findIndex((section) => section.name === name)
    if (matches.length !== 1 || index <= previous) {
      errors.push(`The ${name} section must occur once, in public specification order`)
    } else if (
      ['Public Contract', 'Overview'].includes(name) &&
      !(name === 'Public Contract' ? contractSource : (matches[0]?.lines ?? [])).some((line) =>
        line.trim()
      )
    ) {
      errors.push(`The ${name} section needs public content`)
    }
    previous = Math.max(index, previous)
  }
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
  if (
    body.some((line) =>
      /^(?:#{1,6}\s+)?(?:Spec Revision Ticket|Specification Ready|Implementation Ready|Review Go|QA Go|QA Ko)\s*$/.test(
        line.trim()
      )
    )
  ) {
    errors.push('Keep delivery control artifacts outside the public specification')
  }
  if (
    /(?:^|[^\w-])(?:apps\/api\/src\/|packages\/data\/src\/|@\/features\/|@\/app\/|@\/core\/)/m.test(
      lines.slice(bodyStart).join('\n')
    )
  ) {
    errors.push('Use public operations and package imports instead of internal source paths')
  }
  checkCases(sections, errors)
  return errors
}

export function validateSpecFile(specPath: string, root = process.cwd()): string[] {
  const directory = resolve(root, specRoot)
  const candidate = resolve(root, specPath)
  const path = relative(directory, candidate).split(sep).join('/')
  if (!allowedPath.test(path))
    return [`Expected a spec under ${specRoot}/vN or ${specRoot}/transverse`]
  const resolvedRoot = realpathSync(directory)
  const resolvedFile = realpathSync(candidate)
  if (!resolvedFile.startsWith(join(resolvedRoot, sep)))
    return ['Spec resolves outside the documentation root']
  return validateSpec(readFileSync(resolvedFile, 'utf8'), path)
}

if (import.meta.main) {
  try {
    if (process.argv.length !== 3 || !process.argv[2])
      throw new Error('Usage: node validate.ts <spec-path>')
    const issues = validateSpecFile(process.argv[2])
    if (issues.length) throw new Error(issues.join('\n'))
    console.log(`Validated ${process.argv[2]}`)
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}
