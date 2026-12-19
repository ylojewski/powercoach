import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { findPackageJSON } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { register, tsImport } from 'tsx/esm/api'

vi.mock('node:url', { spy: true })

function createFixture() {
  const directory = mkdtempSync(join(tmpdir(), 'powercoach-react-'))
  onTestFinished(() => rmSync(directory, { force: true, recursive: true }))
  const manifest = findPackageJSON(import.meta.url)
  assert.isDefined(manifest)
  const root = dirname(manifest)
  const tsconfig = join(directory, 'tsconfig.src.json')
  copyFileSync(manifest, join(directory, 'package.json'))
  copyFileSync(join(root, 'tsconfig.src.json'), tsconfig)
  symlinkSync(join(root, 'node_modules'), join(directory, 'node_modules'), 'dir')
  const rtk = join(directory, 'src/lib/rtk')
  for (const file of ['index.ts', 'api/apiSlice.ts', 'hooks/usePendingQuery.ts']) {
    const target = join(rtk, file)
    mkdirSync(dirname(target), { recursive: true })
    copyFileSync(join(root, 'src/lib/rtk', file), target)
  }
  onTestFinished(register({ tsconfig }))
  // tsImport creates a separate loader, including when called by the generator.
  const load = (file: string) => tsImport(file, { parentURL: import.meta.url, tsconfig })
  vi.doMock('tsx/esm/api', () => ({ tsImport: load }))
  return { load, rtk }
}

async function generateFixture(
  { load, rtk }: ReturnType<typeof createFixture>,
  withQuery: boolean
) {
  const schemaFile = join(rtk, withQuery ? 'get-and-post.json' : 'post-only.json')
  const responses = { 200: { description: 'Success' } }
  writeFileSync(
    schemaFile,
    JSON.stringify({
      info: { title: 'Hooks fixture', version: '1' },
      openapi: '3.0.3',
      paths: {
        '/v2/widgets': {
          ...(withQuery && { get: { operationId: 'v2WidgetsGet', responses } }),
          post: { operationId: 'v2WidgetsPost', responses }
        }
      }
    })
  )

  // Fail before generation if an output would escape the fixture.
  const endpoints = join(rtk, 'generated/endpoints.generated.ts')
  const pending = join(rtk, 'generated/usePendingQuery.generated.ts')
  const locations = new Map([
    [import.meta.resolve('@/lib/rtk'), join(rtk, 'index.ts')],
    [import.meta.resolve('@powercoach/api/openapi.json'), schemaFile]
  ])
  vi.mocked(fileURLToPath).mockImplementation((url) => {
    const location = locations.get(url.toString())
    assert.isDefined(location, `Unexpected generator path: ${url}`)
    return location
  })
  vi.resetModules()
  await import('./generate')
  return {
    endpoints: await load(pathToFileURL(endpoints).href),
    pending: await load(pathToFileURL(pending).href)
  }
}

describe('react:generate', () => {
  afterEach(() => {
    vi.mocked(fileURLToPath).mockRestore()
    vi.doUnmock('tsx/esm/api')
  })

  it('creates both modules from a new query and mutation, and wraps only the eager query', async () => {
    const { endpoints, pending } = await generateFixture(createFixture(), true)
    expect(endpoints.useV2WidgetsGetQuery).toBeTypeOf('function')
    expect(endpoints.useLazyV2WidgetsGetQuery).toBeTypeOf('function')
    expect(endpoints.useV2WidgetsPostMutation).toBeTypeOf('function')
    expect(Object.keys(pending)).toEqual(['usePendingV2WidgetsGetQuery'])
    expect(pending.usePendingV2WidgetsGetQuery).toBeTypeOf('function')
  })

  it('removes a previously generated wrapper when only a mutation remains', async () => {
    const fixture = createFixture()
    const previous = await generateFixture(fixture, true)
    expect(previous.pending.usePendingV2WidgetsGetQuery).toBeTypeOf('function')

    const { endpoints, pending } = await generateFixture(fixture, false)
    expect(endpoints.useV2WidgetsGetQuery).toBeUndefined()
    expect(endpoints.useV2WidgetsPostMutation).toBeTypeOf('function')
    expect(Object.keys(pending)).toEqual([])
  })
})
