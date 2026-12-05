import { type Options } from '@fastify/ajv-compiler'
import { flushAsync, spyOnConsole, spyOnStdout, stubEnv } from '@powercoach/util-test'
import { type FastifyPluginAsync, type FastifyRequest } from 'fastify'
import { Client } from 'pg'
import { z } from 'zod'

import {
  ERROR_PLUGIN_NAME,
  HELMET_PLUGIN_NAME,
  SCHEMAS_PLUGIN_NAME,
  SENSIBLE_PLUGIN_NAME,
  SWAGGER_PLUGIN_NAME,
  coachPlugin,
  errorPlugin,
  helmetPlugin,
  schemasPlugin,
  sensiblePlugin
} from '@/app/plugins'
import { type Env, resetCachedEnv } from '@/core'
import {
  EXERCISES_FEATURE_NAME,
  HEALTH_FEATURE_NAME,
  REFERENCES_FEATURE_NAME,
  exercisesFeature,
  healthFeature,
  referencesFeature,
  rosterFeature,
  settingsFeature
} from '@/features'
import { createRealEnv, invalidEnv, testEnv } from '@/test/fixtures'
import { getAjvOptions } from '@/test/utils'

import { ajvOptions } from './ajvOptions'
import {
  type AppFastifyInstance,
  buildApp,
  registerCoreFeatures,
  registerCorePlugins
} from './buildApp'
import { REQUEST_ID_HEADER, REQUEST_ID_LOG_LABEL } from './constants'

spyOnConsole(['error'])

describe('buildApp', () => {
  let databaseUrl: string | undefined

  beforeEach(() => {
    databaseUrl ??= process.env.DATABASE_URL

    resetCachedEnv()
    vi.clearAllMocks()
    vi.unstubAllEnvs()

    if (databaseUrl) {
      vi.stubEnv('DATABASE_URL', databaseUrl)
    }
  })

  describe('when using the passed configuration', () => {
    it('succeed if valid', async () => {
      const env = createRealEnv()
      const app = await buildApp({ env })
      const endSpy = vi.spyOn(app.pg, 'end')

      await app.ready()

      expect(app.hasDecorator('env')).toBe(true)
      expect(app.env).toStrictEqual<Env>(env)

      expect(app.hasDecorator('db')).toBe(true)
      expect(app.db).toBeDefined()
      expect(typeof app.db.client.select).toBe('function')
      expect(typeof app.db.client.insert).toBe('function')
      expect(typeof app.db.client.update).toBe('function')
      expect(typeof app.db.client.delete).toBe('function')
      expect(typeof app.db.coach.findCoachByEmail).toBe('function')

      await app.close()

      expect(endSpy).toHaveBeenCalledOnce()
    })

    it('fails if invalid', async () => {
      await expect(buildApp({ env: invalidEnv })).rejects.toThrow(/^Invalid environment/i)
    })

    it('fails if connection to database cannot be established', async () => {
      const error = Object.assign(new Error('Connection refused'), { code: 'ECONNREFUSED' })
      const connectSpy = vi.spyOn(Client.prototype, 'connect').mockRejectedValueOnce(error)

      try {
        await expect(buildApp({ env: testEnv })).rejects.toBe(error)
      } finally {
        connectSpy.mockRestore()
      }
    })
  })

  describe('when using the environment configuration', () => {
    it('succeed if valid', async () => {
      const env = createRealEnv()
      stubEnv(env)
      const app = await buildApp()
      await app.ready()
      expect(app.env).toStrictEqual<Env>(env)
      await app.close()
    })

    it('fails if invalid', async () => {
      stubEnv(invalidEnv)
      await expect(buildApp()).rejects.toThrow(/^Invalid environment/i)
    })

    it('fails if connection to database cannot be established', async () => {
      stubEnv(testEnv)
      const error = Object.assign(new Error('Connection refused'), { code: 'ECONNREFUSED' })
      const connectSpy = vi.spyOn(Client.prototype, 'connect').mockRejectedValueOnce(error)

      try {
        await expect(buildApp()).rejects.toBe(error)
      } finally {
        connectSpy.mockRestore()
      }
    })
  })

  describe('production instance', () => {
    let app: AppFastifyInstance
    let stdoutSpy: ReturnType<typeof spyOnStdout>

    beforeEach(async () => {
      stdoutSpy = spyOnStdout()
      app = await buildApp({ env: createRealEnv('production') })
    })

    afterEach(async () => {
      stdoutSpy.mock.mockRestore()
      await app.close()
    })

    it('starts with a predefined set of options', async () => {
      await app.ready()
      expect(getAjvOptions(app)).toStrictEqual<Options>(ajvOptions)
      expect(app.hasPlugin(HELMET_PLUGIN_NAME)).toBe(true)
      expect(app.hasPlugin(SENSIBLE_PLUGIN_NAME)).toBe(true)
      expect(app.hasPlugin(ERROR_PLUGIN_NAME)).toBe(true)
      expect(app.hasPlugin(SCHEMAS_PLUGIN_NAME)).toBe(true)
      expect(app.hasPlugin(EXERCISES_FEATURE_NAME)).toBe(true)
      expect(app.hasPlugin(HEALTH_FEATURE_NAME)).toBe(true)
      expect(app.hasPlugin(REFERENCES_FEATURE_NAME)).toBe(true)

      expect(app.hasRoute({ method: 'GET', url: '/v1/exercises/code' })).toBe(true)
      expect(app.hasRoute({ method: 'GET', url: '/v1/references' })).toBe(true)
      expect(app.hasRoute({ method: 'GET', url: '/v1/coach/roster' })).toBe(true)
      expect(app.hasRoute({ method: 'GET', url: '/v1/coach/settings' })).toBe(true)
      expect(app.hasRoute({ method: 'GET', url: '/v1/health' })).toBe(true)
    })

    it('generates a reliable request id if none is given', async () => {
      const uuidSchema = z.uuid()
      const url = '/test-request-id' as const

      app.get(url, (_, reply) => reply.send({ status: 'ok' }))

      const firstResponse = await app.inject({ url })
      const firstRequestId = firstResponse.headers[REQUEST_ID_HEADER]

      const secondResponse = await app.inject({ url })
      const secondRequestId = secondResponse.headers[REQUEST_ID_HEADER]

      const thirdResponse = await app.inject({ headers: { [REQUEST_ID_HEADER]: 'fake-id' }, url })
      const thirdRequestId = thirdResponse.headers[REQUEST_ID_HEADER]

      expect(uuidSchema.safeParse(firstRequestId)).toMatchObject(
        expect.objectContaining({ success: true })
      )
      expect(uuidSchema.safeParse(secondRequestId)).toMatchObject(
        expect.objectContaining({ success: true })
      )
      expect(firstRequestId).not.toBe(secondRequestId)
      expect(thirdRequestId).toBe('fake-id')
    })

    it('logs relevant information', async () => {
      const url = '/test-log' as const

      app.get(url, async (request, reply) => {
        request.log.info({ req: request })
        return reply.send({ status: 'ok' })
      })

      await app.inject({ headers: { authorization: 'Bearer secret' }, url })
      await flushAsync()

      const logs = stdoutSpy.json<{ req: FastifyRequest }[]>()

      // Asserts disableRequestLogging is true
      expect(logs.length).toBe(1)
      expect(logs[0]).toMatchObject(
        expect.objectContaining({
          req: expect.objectContaining({
            // Asserts headers serialization and redaction
            headers: expect.objectContaining({ authorization: '[Redacted]' })
          }),
          // Asserts REQUEST_ID_LOG_LABEL is used
          [REQUEST_ID_LOG_LABEL]: expect.any(String)
        })
      )
    })

    it('does not register swagger on the standard application instance', async () => {
      await app.ready()

      expect(app.hasPlugin(SWAGGER_PLUGIN_NAME)).toBe(false)
      expect(() => app.swagger()).toThrow()
    })
  })
})

describe('registerCorePlugins', () => {
  it('registers the standard runtime plugins', async () => {
    const app = {
      register: vi.fn().mockResolvedValue(undefined)
    } as unknown as AppFastifyInstance

    await registerCorePlugins(app)

    expect(app.register).toHaveBeenCalledTimes(4)
    expect(app.register).toHaveBeenCalledWith(helmetPlugin)
    expect(app.register).toHaveBeenCalledWith(sensiblePlugin)
    expect(app.register).toHaveBeenCalledWith(errorPlugin)
    expect(app.register).toHaveBeenCalledWith(schemasPlugin)
  })
})

describe('registerCoreFeatures', () => {
  it('registers the public features and the protected /v1/coach scope', async () => {
    const registerCoach = vi.fn().mockResolvedValue(undefined)
    const coach = { register: registerCoach } as unknown as AppFastifyInstance
    const register = vi.fn(async (plugin: FastifyPluginAsync, options: { prefix: string }) => {
      if (options.prefix === '/v1/coach') await plugin(coach, {})
    })
    const app = { register } as unknown as AppFastifyInstance

    await registerCoreFeatures(app)

    expect(register).toHaveBeenCalledTimes(4)
    expect(register).toHaveBeenCalledWith(exercisesFeature, { prefix: '/v1/exercises' })
    expect(register).toHaveBeenCalledWith(referencesFeature, { prefix: '/v1/references' })
    expect(register).toHaveBeenCalledWith(expect.any(Function), { prefix: '/v1/coach' })
    expect(register).toHaveBeenCalledWith(healthFeature, { prefix: '/v1/health' })
    expect(registerCoach.mock.calls).toStrictEqual([
      [coachPlugin],
      [rosterFeature, { prefix: '/roster' }],
      [settingsFeature, { prefix: '/settings' }]
    ])
  })
})
