import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { tsImport } from 'tsx/esm/api'

vi.mock('node:url', { spy: true })

function createFixture() {
  const directory = mkdtempSync(join(tmpdir(), 'powercoach-react-'))
  onTestFinished(() => rmSync(directory, { force: true, recursive: true }))
  const packageRoot = resolve(import.meta.dirname, '../..')
  for (const file of ['api/apiSlice.ts', 'hooks/usePendingQuery.ts']) {
    const target = join(directory, file)
    mkdirSync(dirname(target), { recursive: true })
    copyFileSync(join(packageRoot, 'src/lib/react', file), target)
  }
  symlinkSync(join(packageRoot, 'node_modules'), join(directory, 'node_modules'), 'dir')
  writeFileSync(join(directory, 'package.json'), '{"type":"module"}')
  return directory
}

async function generateFixture(directory: string, withQuery: boolean) {
  const schemaFile = join(directory, withQuery ? 'get-and-post.json' : 'post-only.json')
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

  // Redirect only the generator's input and output roots. RTK and TSX run against real files.
  const locations = new Map([
    [new URL('../../src/lib/react/', import.meta.url).href, directory],
    [import.meta.resolve('@powercoach/api/openapi.json'), schemaFile]
  ])
  const urls = await vi.importActual<typeof import('node:url')>('node:url')
  vi.mocked(fileURLToPath).mockImplementation(
    (url) => locations.get(url.toString()) ?? urls.fileURLToPath(url)
  )
  vi.resetModules()
  await import('./generate')
  const output = join(directory, 'generated')
  return {
    endpoints: await tsImport(
      pathToFileURL(join(output, 'endpoints.generated.ts')).href,
      import.meta.url
    ),
    pending: await tsImport(
      pathToFileURL(join(output, 'usePendingQuery.generated.ts')).href,
      import.meta.url
    )
  }
}

describe('react:generate', () => {
  afterEach(() => vi.mocked(fileURLToPath).mockRestore())

  it('creates both modules from a new query and mutation, and wraps only the eager query', async () => {
    const { endpoints, pending } = await generateFixture(createFixture(), true)
    expect(endpoints.useV2WidgetsGetQuery).toBeTypeOf('function')
    expect(endpoints.useLazyV2WidgetsGetQuery).toBeTypeOf('function')
    expect(endpoints.useV2WidgetsPostMutation).toBeTypeOf('function')
    expect(Object.keys(pending)).toEqual(['usePendingV2WidgetsGetQuery'])
    expect(pending.usePendingV2WidgetsGetQuery).toBeTypeOf('function')
  })

  it('removes a previously generated wrapper when only a mutation remains', async () => {
    const directory = createFixture()
    const previous = await generateFixture(directory, true)
    expect(previous.pending.usePendingV2WidgetsGetQuery).toBeTypeOf('function')

    const { endpoints, pending } = await generateFixture(directory, false)
    expect(endpoints.useV2WidgetsGetQuery).toBeUndefined()
    expect(endpoints.useV2WidgetsPostMutation).toBeTypeOf('function')
    expect(Object.keys(pending)).toEqual([])
  })
})
