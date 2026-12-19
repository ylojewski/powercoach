import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

const excluded = new Set(['node_modules', 'dist', 'coverage', '.git', '.turbo'])
const suite = /\.(?:test|spec)\.[cm]?[jt]sx?$/
const support =
  /(?:^|\/)(?:tests?|__tests__|fixtures?|__fixtures__|mocks?|__mocks__|__snapshots__)\/|\.snap$|\/(?:vitest(?:\.[\w-]+)*\.[cm]?[jt]s|tsconfig\.test\.json)$/

const roots = {
  api: ['apps/api', 'packages/data/react'],
  db: ['packages/db', 'packages/data/typebox']
} as const
type Area = keyof typeof roots
type Writer = `${Area}-${'dev' | 'tdd'}`

export function isOwnedPath(area: Area, path: string) {
  return (
    roots[area].some((root) => path === root || path.startsWith(root + '/')) &&
    path.split('/').every((part) => /^[\w.-]+$/.test(part) && part !== '.' && part !== '..')
  )
}

export function isTestFile(area: Area, path: string) {
  return (
    isOwnedPath(area, path) &&
    !path.split('/').some((part) => excluded.has(part)) &&
    (suite.test(path) || support.test(path))
  )
}

export function validTests(area: Area, paths: string[]) {
  return paths.every((path) => isTestFile(area, path)) && paths.some((path) => suite.test(path))
}

// Scan every filename, including ones that could not be granted as valid artifact paths.
function protectedSuite(path: string) {
  return (
    suite.test(path) &&
    (path.startsWith('apps/api/scripts/openapi/') ||
      path.startsWith('packages/data/react/scripts/rtk/') ||
      path.startsWith('packages/data/react/src/lib/rtk/') ||
      path.startsWith('packages/data/typebox/scripts/') ||
      path.startsWith('packages/data/typebox/src/lib/') ||
      /(?:\/generate|\.generated)\.(?:test|spec)\./.test(path))
  )
}

export function isGenericSuite(area: Area, path: string) {
  return isTestFile(area, path) && protectedSuite(path)
}

function owner(role: Writer) {
  return role === 'api-dev' || role === 'api-tdd' ? 'api' : 'db'
}

interface Snapshot {
  request: string
  role: Writer
  files: Record<string, string>
  grants: Record<string, string>
}

function hash(data: string | Buffer) {
  return createHash('sha256').update(data).digest('hex')
}

// Walk the working tree, including files that are still untracked after TDD.
function inventory(role: Writer) {
  const files: Record<string, string> = {}
  const area = owner(role)
  const dev = role.endsWith('-dev')
  if (!roots[area].some((root) => existsSync(root)))
    throw new Error('Run test inventory from the repository root')

  // TDD can edit local business tests. Tests in the other scope stay read-only.
  function visit(folder: string, scope: 'all' | 'tests' | 'generic') {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      if (excluded.has(entry.name)) continue
      const path = folder + '/' + entry.name
      if (entry.isDirectory()) visit(path, scope)
      else if (
        scope === 'generic'
          ? protectedSuite(path)
          : scope === 'all' || suite.test(path) || support.test(path)
      ) {
        if (!entry.isFile()) throw new Error('Expected regular test file: ' + path)
        files[path] = hash(readFileSync(path))
      }
    }
  }

  const manifests = dev ? ['package.json', 'packages/config/package.json'] : []
  for (const [scope, folders] of Object.entries(roots)) {
    const protectAll = dev || scope !== area
    for (const folder of folders) {
      if (!existsSync(folder)) continue
      visit(folder, protectAll ? 'tests' : 'generic')
      if (protectAll) manifests.push(folder + '/package.json')
    }
  }
  for (const path of manifests) {
    if (!existsSync(path)) continue
    const { scripts = {} } = JSON.parse(readFileSync(path, 'utf8'))
    const commands = Object.entries(scripts)
      .filter(([name]) => /test|coverage/.test(name))
      .sort()
    files[path] = hash(JSON.stringify(commands))
  }
  if (!dev) return files
  for (const folder of [
    'packages/util-test/src',
    'packages/util-test/dist',
    'packages/util-fixture/src',
    'packages/util-fixture/dist',
    'packages/config/src/vitest',
    'packages/config/dist/vitest'
  ]) {
    if (existsSync(folder)) visit(folder, 'all')
  }
  for (const config of ['packages/config/src/ts/test.json', 'packages/config/dist/ts/test.json']) {
    if (existsSync(config)) files[config] = hash(readFileSync(config))
  }
  return files
}

export function capture(
  path: string,
  envelope: string,
  role: Writer,
  grants: Record<string, string>
) {
  for (const file of Object.keys(grants)) {
    if (!role.endsWith('-tdd') || !isGenericSuite(owner(role), file) || !grants[file])
      throw new Error('Invalid generic suite grant: ' + file)
  }
  const snapshot: Snapshot = {
    files: inventory(role),
    grants,
    request: hash(envelope.replaceAll('\r\n', '\n').trim()),
    role
  }
  writeFileSync(path, JSON.stringify(snapshot, null, 2), { flag: 'wx', mode: 0o600 })
}

export function verify(path: string, envelope: string, role: Writer) {
  const snapshot: Snapshot = JSON.parse(readFileSync(path, 'utf8'))
  const { request, files, grants } = snapshot
  if (role !== snapshot.role || hash(envelope.replaceAll('\r\n', '\n').trim()) !== request)
    throw new Error('Snapshot belongs to a different ' + role + ' request')
  const current = inventory(role)
  const paths = new Set([...Object.keys(files), ...Object.keys(current)])
  const changed = [...paths].filter((file) => current[file] !== files[file])
  const forbidden: string[] = []
  const approved: { file: string; spec: string }[] = []
  for (const file of changed) {
    const spec = grants[file]
    if (role.endsWith('-tdd') && isGenericSuite(owner(role), file) && spec)
      approved.push({ file, spec })
    else forbidden.push(file)
  }
  if (forbidden.length) throw new Error('Test integrity violation: ' + forbidden.join(', '))
  return approved
}
