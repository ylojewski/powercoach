import { dirname, resolve } from 'node:path'

const mocks = vi.hoisted(() => ({
  createRequire: vi.fn(),
  generateEndpoints: vi.fn(),
  mkdirSync: vi.fn(),
  readFileSync: vi.fn(),
  rmSync: vi.fn(),
  writeFileSync: vi.fn()
}))

vi.mock('node:fs', () => ({
  mkdirSync: mocks.mkdirSync,
  readFileSync: mocks.readFileSync,
  rmSync: mocks.rmSync,
  writeFileSync: mocks.writeFileSync
}))

vi.mock('node:module', () => ({ createRequire: mocks.createRequire }))

vi.mock('@rtk-query/codegen-openapi', () => ({
  generateEndpoints: mocks.generateEndpoints
}))

const OPENAPI_FILE = '/virtual/apps/api/dist/openapi.json'
const ROOT = resolve(import.meta.dirname, '../..')
const API_FILE = 'src/core/react/api/generated/index.generated.ts'
const PENDING_QUERIES_FILE = 'src/core/react/hooks/usePendingQuery.generated.ts'
const OUTPUT_FILE = resolve(ROOT, API_FILE)
const CLIENT =
  'export const { useGetExerciseCodeQuery, useLazyGetExerciseCodeQuery, useGetReferencesQuery } = injectedRtkApi'

describe('store:generate', () => {
  const resolveOpenApi = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.resetModules()
    vi.spyOn(console, 'info').mockImplementation(() => undefined)

    resolveOpenApi.mockReturnValue(OPENAPI_FILE)
    mocks.createRequire.mockReturnValue({ resolve: resolveOpenApi })
    mocks.generateEndpoints.mockResolvedValue(undefined)
    mocks.readFileSync.mockReturnValue(CLIENT)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('generates pending query hooks in a separate file from the generated client', async () => {
    await import('./generate')

    expect(resolveOpenApi).toHaveBeenCalledExactlyOnceWith('@powercoach/api/openapi.json')
    expect(mocks.generateEndpoints).toHaveBeenCalledExactlyOnceWith({
      apiFile: './src/core/react/api/apiSlice.ts',
      apiImport: 'apiSlice',
      exportName: 'apiSlice',
      hooks: { lazyQueries: true, mutations: true, queries: true },
      outputFile: OUTPUT_FILE,
      schemaFile: OPENAPI_FILE
    })
    expect(mocks.mkdirSync).toHaveBeenCalledExactlyOnceWith(dirname(OUTPUT_FILE), {
      recursive: true
    })
    expect(mocks.readFileSync).toHaveBeenCalledExactlyOnceWith(OUTPUT_FILE, 'utf8')
    expect(mocks.writeFileSync).toHaveBeenNthCalledWith(
      1,
      resolve(ROOT, PENDING_QUERIES_FILE),
      [
        "import { usePendingQuery } from './usePendingQuery'",
        "import { useGetExerciseCodeQuery, useGetReferencesQuery } from '../api'",
        '',
        'export const usePendingGetExerciseCodeQuery = usePendingQuery(useGetExerciseCodeQuery)',
        'export const usePendingGetReferencesQuery = usePendingQuery(useGetReferencesQuery)'
      ].join('\n'),
      'utf8'
    )
    expect(mocks.writeFileSync).toHaveBeenNthCalledWith(
      2,
      resolve(ROOT, 'src/core/react/index.generated.ts'),
      "export * from './api'\nexport * from './hooks/usePendingQuery.generated'\n",
      'utf8'
    )
    expect(console.info).toHaveBeenNthCalledWith(1, `✅ ${API_FILE}`)
    expect(console.info).toHaveBeenNthCalledWith(2, `✅ ${PENDING_QUERIES_FILE}`)
  })

  it('does not log the generated files in quiet mode', async () => {
    vi.spyOn(process, 'argv', 'get').mockReturnValue(['node', 'generate', '--quiet'])

    await import('./generate')

    expect(console.info).not.toHaveBeenCalled()
  })
})
