import { existsSync, mkdirSync } from 'node:fs'

const OUTPUT_DIR = 'dist' as const
const OUTPUT_FILE = 'dist/openapi.json' as const

describe('generate', () => {
  beforeAll(() => {
    vi.spyOn(console, 'info').mockImplementation(() => {
      /* NOOP */
    })
    mkdirSync(OUTPUT_DIR, { recursive: true })
  })

  afterEach(() => {
    vi.clearAllMocks()
    vi.doUnmock('@/app')
    vi.doUnmock('@/app/plugins')
    vi.resetModules()
  })

  afterAll(() => {
    vi.restoreAllMocks()
  })

  it('generates an openapi.json file', async () => {
    await import('./generate')
    expect(existsSync(OUTPUT_FILE)).toBe(true)
    expect(console.info).toHaveBeenCalledExactlyOnceWith('✅ dist/openapi.json')
  })

  it('wires the OpenAPI build through the shared core helpers and swagger plugin', async () => {
    const steps: string[] = []
    const fakeApp = {
      close: vi.fn().mockResolvedValue(undefined),
      ready: vi.fn().mockResolvedValue(undefined),
      register: vi.fn().mockImplementation(async () => {
        steps.push('app.register')
      }),
      swagger: vi.fn().mockReturnValue({ openapi: '3.1.0' })
    }
    const createBaseAppMock = vi.fn().mockReturnValue(fakeApp)
    const registerCorePluginsMock = vi.fn().mockImplementation(async () => {
      steps.push('registerCorePlugins')
    })
    const registerCoreFeaturesMock = vi.fn().mockImplementation(async () => {
      steps.push('registerCoreFeatures')
    })
    const swaggerPluginMock = { name: 'swagger.plugin.mock' }

    vi.doMock('@/app', () => ({
      createBaseApp: createBaseAppMock,
      registerCoreFeatures: registerCoreFeaturesMock,
      registerCorePlugins: registerCorePluginsMock
    }))
    vi.doMock('@/app/plugins', () => ({
      swaggerPlugin: swaggerPluginMock
    }))

    const { ENV, buildOpenAPIApp } = await import('./generate')

    vi.clearAllMocks()
    steps.length = 0

    await expect(buildOpenAPIApp(ENV)).resolves.toBe(fakeApp)

    expect(createBaseAppMock).toHaveBeenCalledExactlyOnceWith(ENV)
    expect(registerCorePluginsMock).toHaveBeenCalledExactlyOnceWith(fakeApp)
    expect(fakeApp.register).toHaveBeenCalledExactlyOnceWith(swaggerPluginMock)
    expect(registerCoreFeaturesMock).toHaveBeenCalledExactlyOnceWith(fakeApp)
    expect(steps).toStrictEqual(['registerCorePlugins', 'app.register', 'registerCoreFeatures'])
  })

  it('does not logs when --quiet', async () => {
    vi.spyOn(process, 'argv', 'get').mockReturnValue(['node', 'generate', '--quiet'])
    await import('./generate')
    expect(existsSync(OUTPUT_FILE)).toBe(true)
    expect(console.info).not.toHaveBeenCalled()
  })
})
