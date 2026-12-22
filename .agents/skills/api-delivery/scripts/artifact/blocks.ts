import { apiSpecPath as specPath } from '../../../api-po/scripts/spec/validate.ts'
import { isOwnedPath, isTestFile, validTests } from '../../../shared/scripts/integrity.ts'

// Public wire format shared by the validator and its CLI.
export const roles = {
  'api-delivery': ['Delivery Result'],
  'api-dev': ['Implementation Ready', 'Test Feedback'],
  'api-dev-advice': ['Technical Specification Advice'],
  'api-po': ['Product Questions', 'Technical Question For api-dev', 'Specification Ready'],
  'api-qa': ['QA Go', 'QA Ko', 'Spec Questions'],
  'api-review': ['Review Go', 'Review Ko', 'Feedback Ruling'],
  'api-tdd': ['Test Ready']
} as const

export type Role = keyof typeof roles
export const ticketed = new Set([
  'Specification Ready',
  'Test Ready',
  'Implementation Ready',
  'Test Feedback',
  'Feedback Ruling',
  'Review Go',
  'Review Ko',
  'QA Go',
  'QA Ko',
  'Spec Questions'
])
export { specPath }
const ticketId = /^SR-(?!000)\d{3}$/
const rawBlocks = new Map([
  ['PM Intent', 'PM INTENT'],
  ['PM Answers', 'PM ANSWERS'],
  ['PM Decision', 'PM DECISION']
])
const headers = new Set<string>([
  ...Object.values(roles).flat(),
  'Blocked',
  'Delivery Recovery',
  'PM Visual Assets',
  'Spec Revision Ticket',
  'Linked SR Batch',
  ...rawBlocks.keys()
])

export interface Block {
  name: string
  source?: string
  fields: Record<string, string>
  items: { id: string; fields: Record<string, string> }[]
}
export function check(value: unknown, message: string): asserts value {
  if (!value) throw new Error(message)
}
export function csv(value: string | undefined) {
  check(value, 'Expected a comma-separated field')
  const values = value.split(',').map((part) => part.trim())
  check(
    values.every(Boolean) && new Set(values).size === values.length,
    'Expected distinct comma-separated values'
  )
  return values
}
function ids(value: string, pattern: RegExp) {
  check(
    csv(value).every((id) => pattern.test(id) && !id.endsWith('-000')),
    'Invalid identifiers: ' + value
  )
}
function shape(fields: Record<string, string>, required: string[]) {
  check(
    Object.keys(fields).length === required.length &&
      required.every((key) => Object.hasOwn(fields, key)),
    'Expected fields ' + required.join(', ')
  )
}

function parseContent(name: string, lines: string[]): Block {
  const fields: Record<string, string> = Object.create(null)
  const items: Block['items'] = []
  let current = fields
  let field = ''
  let itemIndent = -1
  for (const line of lines.filter((line) => line.trim())) {
    check(!line.includes('`'), 'Backticks are reserved for verbatim PM input')
    if (name === 'Test Ready' && field === 'Untestable findings' && line.startsWith('  ')) {
      fields[field] += '\n' + line
      continue
    }
    const item = line.match(/^( *)(?:- )((?:PQ|SQ|CR|QA|TF)-\d{3})$/)
    if (item && item[1] !== undefined && item[2]) {
      itemIndent = item[1].length
      check(
        itemIndent === (['Product Questions', 'Spec Questions'].includes(name) ? 0 : 2),
        'Invalid finding or question indentation'
      )
      current = Object.create(null)
      items.push({ fields: current, id: item[2] })
      field = ''
      continue
    }
    const match = line.match(/^( *)- ([A-Za-z][A-Za-z /-]*):(?: (.*))?$/)
    if (
      match &&
      match[1] !== undefined &&
      match[2] &&
      (match[1].length === 0 || (itemIndent >= 0 && match[1].length === itemIndent + 2))
    ) {
      if (match[1].length === 0) {
        current = fields
        itemIndent = -1
      }
      field = match[2]
      check(!Object.hasOwn(current, field), 'Duplicate field ' + field)
      current[field] = match[3]?.trim() ?? ''
      continue
    }
    check(
      field && /^ {2}(?:- |\d+\. )\S/.test(line) && current === fields,
      'Unexpected line: ' + line
    )
    current[field] += (current[field] ? '\n' : '') + line.trim()
  }
  return { fields, items, name, source: [name, ...lines].join('\n').trimEnd() }
}

// The PM payload is opaque. A quoted role, artifact title or Markdown fence inside
// BEGIN/END cannot introduce another block or select a mode.
export function parse(text: string): [Block, ...Block[]] {
  const lines = text.trim().replaceAll('\r\n', '\n').split('\n')
  const result: Block[] = []
  for (let cursor = 0; cursor < lines.length;) {
    const name = lines[cursor++]
    if (!name) continue
    check(headers.has(name), 'Unknown block: ' + name)
    const marker = rawBlocks.get(name)
    if (marker) {
      check(lines[cursor++] === 'BEGIN ' + marker, 'Missing BEGIN ' + marker)
      const end = lines.indexOf('END ' + marker, cursor)
      check(
        end > cursor && lines.slice(cursor, end).join('\n').trim(),
        'Missing or empty ' + marker
      )
      result.push({ fields: { text: lines.slice(cursor, end).join('\n') }, items: [], name })
      cursor = end + 1
    } else {
      const start = cursor
      while (cursor < lines.length && !headers.has(lines[cursor] ?? '')) cursor++
      if (name === 'PM Visual Assets') {
        const refs = lines.slice(start, cursor).filter((line) => line.trim())
        check(
          refs.length && refs.every((line) => /^- \S/.test(line)),
          'PM Visual Assets requires verbatim references'
        )
        result.push({ fields: { text: refs.join('\n') }, items: [], name })
      } else result.push(parseContent(name, lines.slice(start, cursor)))
    }
  }
  const [first, ...rest] = result
  check(first, 'Empty artifact')
  return [first, ...rest]
}

export function ticketRef(block: Block) {
  return block.fields.Spec + '#' + block.fields.ID
}
export function specOf(block: Block) {
  return block.fields.Spec ?? block.items[0]?.fields.Spec
}
export function matchRefs(actual: string[], expected: string[]) {
  const references = expected.map((ref) => ref.split('#'))
  const qualified = references.every(
    (parts) => parts.length === 2 && specPath.test(parts[0] ?? '') && ticketId.test(parts[1] ?? '')
  )
  const raw = references.every((parts) => parts.length === 1 && ticketId.test(parts[0] ?? ''))
  check(qualified || raw, 'Use either all qualified or all raw ticket references')
  const keys = qualified ? actual : actual.map((ref) => ref.split('#')[1] ?? '')
  check(
    new Set(expected).size === expected.length &&
      new Set(keys).size === keys.length &&
      keys.length === expected.length &&
      keys.every((key) => expected.includes(key)),
    'Ticket set differs from requested set (qualify repeated SR IDs by spec)'
  )
}

const fieldsByType: Record<string, string[]> = {
  Blocked: ['Role', 'Target', 'Reason', 'Resume with'],
  'Delivery Recovery': ['Reason', 'Required result', 'Constraint'],
  'Delivery Result': ['Status', 'Spec', 'Roles', 'Request', 'Blocker'],
  'Feedback Ruling': ['Spec', 'Feedback'],
  'Implementation Ready': ['Spec', 'Test', 'Target', 'Addresses'],
  'Linked SR Batch': ['Reason', 'Tickets'],
  'Product Questions': [],
  'QA Go': ['Spec', 'Pass', 'Evidence'],
  'QA Ko': ['Spec', 'Pass', 'Findings'],
  'Review Go': ['Spec', 'Target', 'Pass'],
  'Review Ko': ['Spec', 'Target', 'Pass', 'Findings'],
  'Spec Questions': [],
  'Spec Revision Ticket': [
    'ID',
    'Spec',
    'From revision',
    'To revision',
    'Reason',
    'Scope',
    'Non-scope'
  ],
  'Specification Ready': ['Spec', 'Approval', 'Addresses'],
  'Technical Question For api-dev': ['ID', 'Target', 'Spec', 'Context', 'Questions'],
  'Technical Specification Advice': [
    'Responds to',
    'Answers',
    'References',
    'Risks or open questions'
  ],
  'Test Feedback': ['Spec', 'Findings'],
  'Test Ready': [
    'Spec',
    'Test',
    'Impact',
    'Evidence',
    'Contracts',
    'Feedback',
    'Addresses',
    'Untestable findings'
  ]
}
const itemsByType: Record<string, [string, string[]]> = {
  'Feedback Ruling': ['TF', ['Decision', 'Reason']],
  'Product Questions': ['PQ', ['Context', 'Question']],
  'QA Ko': ['QA', ['Contract', 'Expected', 'Observed', 'Evidence', 'Required correction']],
  'Review Ko': ['CR', ['Owner', 'File', 'Rule', 'Observed', 'Required correction']],
  'Spec Questions': ['SQ', ['Spec', 'Context', 'Question']],
  'Test Feedback': ['TF', ['File', 'Rule', 'Observed', 'Reproduction', 'Required correction']],
  'Test Ready': ['TF', ['Decision', 'Reason']]
}
export function validateBlock(block: Block) {
  const { name, fields, items } = block
  if (rawBlocks.has(name) || name === 'PM Visual Assets') return
  const schema = fieldsByType[name]
  check(schema, 'Unknown artifact type ' + name)
  shape(fields, schema)
  for (const [field, value] of Object.entries(fields)) {
    if (field === 'Findings') check(!value, 'Findings must contain item blocks')
    else if (field === 'Feedback') {
      check(
        items.length ? !value : name === 'Test Ready' && value === 'none',
        'Expected feedback decisions or none'
      )
    } else check(value, 'Empty ' + field)
  }
  const itemType = itemsByType[name]
  if (name === 'Test Ready') {
    check(fields.Impact !== 'none', 'Missing test impact analysis')
    check(
      /^(Red|Green): \S/.test(fields.Evidence ?? ''),
      'Expected Red or Green execution evidence'
    )
  }
  if (itemType && !(name === 'Test Ready' && fields.Feedback === 'none' && !items.length)) {
    check(
      items.length > 0 && new Set(items.map((item) => item.id)).size === items.length,
      'Expected distinct findings or questions'
    )
    for (const { id, fields: child } of items) {
      check(id.startsWith(itemType[0] + '-') && !id.endsWith('-000'), 'Invalid item ID ' + id)
      shape(child, itemType[1])
      check(Object.values(child).every(Boolean), 'Empty field of ' + id)
      if (child.Spec)
        check(specPath.test(child.Spec) && child.Spec === specOf(block), 'Question spec mismatch')
      if (name === 'Test Feedback')
        check(
          child.File && isTestFile('api', child.File),
          'Feedback requires a test or test support path'
        )
      if (child.Decision)
        check(
          child.Decision === 'keep' ||
            child.Decision === (name === 'Test Ready' ? 'corrected' : 'correct'),
          'Invalid feedback decision'
        )
      if (child.Owner) {
        check(['api-tdd', 'api-dev'].includes(child.Owner), 'Unknown finding owner')
        const location = child.File?.match(/^(.+):([1-9]\d*)$/)
        check(
          location?.[1] && isOwnedPath('api', location[1]),
          'CR requires a source file and line'
        )
        if (isTestFile('api', location[1]))
          check(child.Owner === 'api-tdd', 'Only TDD can correct tests')
      }
    }
  } else check(items.length === 0, 'Unexpected findings in ' + name)
  if (fields.Spec && name !== 'Delivery Result')
    check(specPath.test(fields.Spec), 'Invalid API spec path')
  if (fields.Test)
    check(
      validTests('api', csv(fields.Test)),
      'Expected API or RTK test paths with at least one executable suite'
    )
  if (fields.Target && ['Implementation Ready', 'Review Go', 'Review Ko'].includes(name))
    check(
      isOwnedPath('api', fields.Target) && !isTestFile('api', fields.Target),
      'Expected an API or RTK production target'
    )
  if (fields.Approval)
    check(fields.Approval === 'explicit PM/user go', 'Approval must record explicit PM/user go')
  if (fields.Addresses && fields.Addresses !== 'none')
    ids(fields.Addresses, name === 'Specification Ready' ? /^SQ-\d{3}$/ : /^(CR|QA|SQ)-\d{3}$/)
  if (fields.Contracts) ids(fields.Contracts, /^(UC|EX)-\d{3}$/)
  if (fields.Pass) check(['initial', 'correction'].includes(fields.Pass), 'Unknown pass')
  if (name === 'Technical Question For api-dev' || name === 'Technical Specification Advice') {
    check(
      /^TQ-(?!000)\d{3}$/.test(fields.ID ?? fields['Responds to'] ?? ''),
      'Expected one TQ identifier'
    )
  }
  if (name === 'Spec Revision Ticket') {
    check(fields.ID && fields.Scope && fields['Non-scope'], 'Incomplete revision ticket')
    const from = fields['From revision'] ?? ''
    const to = fields['To revision'] ?? ''
    check(
      ticketId.test(fields.ID) &&
        /^[1-9]\d*$/.test(to) &&
        Number(fields.ID.slice(3)) === Number(to),
      'SR must match target revision'
    )
    check(
      (from === 'none' && to === '1') ||
        (/^[1-9]\d*$/.test(from) && Number(to) === Number(from) + 1),
      'Ticket revisions must be consecutive'
    )
    for (const line of fields.Scope.split('\n')) {
      const scope = /^- .+ Spec changes: lines (\d+(?:-\d+)?(?:, \d+(?:-\d+)?)*)\.$/.exec(line)
      check(
        scope?.[1] &&
          scope[1].split(', ').every((range) => {
            const [start = 0, end = start] = range.split('-').map(Number)
            return start > 0 && end >= start
          }),
        'Scope requires exact changed spec line ranges'
      )
    }
    check(
      fields['Non-scope'].split('\n').every((line) => line.startsWith('- ')),
      'Non-scope requires bullets'
    )
  }
}
