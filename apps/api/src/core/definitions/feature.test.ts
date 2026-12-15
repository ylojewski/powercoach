import { Type } from '@sinclair/typebox'
import Fastify from 'fastify'

import { mockRepository } from '@/test/utils'
import { type Repository } from '@/types'

import { REQUEST_FEATURE_NAME } from '../constants'
import { defineFeature, registerFeature } from './feature'
import { definePlugin } from './plugin'

describe('registerFeature', () => {
  it('uses the deepest feature for headers and route tags with one pair of hooks per tree', async ({
    onTestFinished
  }) => {
    const app = Fastify()
    onTestFinished(() => app.close())
    let headerCalls: [string, unknown][] = []
    app.addHook('onRequest', async (_request, reply) => {
      headerCalls = vi.spyOn(reply, 'header').mock.calls
    })
    const hooks = vi.spyOn(app, 'addHook')
    const schema = {
      querystring: Type.Object({ page: Type.Optional(Type.Integer()) }),
      tags: ['old']
    }
    const leaf = defineFeature({
      namespace: 'leaf',
      setup(scope, { repository }) {
        expectTypeOf(repository).toEqualTypeOf<Repository>()
        scope.get('/list', { schema }, async (request) => request.routeOptions.schema?.tags)
      }
    })
    const parent = defineFeature({
      children: [leaf],
      namespace: 'parent',
      setup(scope) {
        scope.get('/', async (request) => request.routeOptions.schema?.tags)
      }
    })
    app.get('/outside', async (request) => ({ tags: request.routeOptions.schema?.tags }))

    await registerFeature(app, parent, { repository: mockRepository() })
    expect(hooks.mock.calls.filter(([name]) => name === 'onRequest')).toHaveLength(1)
    expect(hooks.mock.calls.filter(([name]) => name === 'onRoute')).toHaveLength(1)
    const root = await app.inject('/parent')
    expect(root.headers[REQUEST_FEATURE_NAME]).toBe('powercoach.parent.feature')
    expect(root.json()).toStrictEqual(['parent'])
    const child = await app.inject('/parent/leaf/list?page=1')
    expect(child.headers[REQUEST_FEATURE_NAME]).toBe('powercoach.parent.leaf.feature')
    expect(headerCalls.filter(([key]) => key === REQUEST_FEATURE_NAME)).toStrictEqual([
      [REQUEST_FEATURE_NAME, 'powercoach.parent.leaf.feature']
    ])
    expect(child.json()).toStrictEqual(['leaf'])
    expect(schema.tags).toStrictEqual(['old'])
    const invalid = await app.inject('/parent/leaf/list?page=invalid')
    expect(invalid.statusCode).toBe(400)
    expect(invalid.headers[REQUEST_FEATURE_NAME]).toBe('powercoach.parent.leaf.feature')
    const outside = await app.inject('/outside')
    expect(outside.headers[REQUEST_FEATURE_NAME]).toBeUndefined()
    expect(outside.json()).toStrictEqual({})
  })

  it('mounts the same definitions under two versions with distinct Fastify names, options and scopes', async ({
    onTestFinished
  }) => {
    const app = Fastify()
    onTestFinished(() => app.close())
    const first = mockRepository()
    const second = mockRepository()
    first.isDatabaseOk.mockResolvedValue(true)
    second.isDatabaseOk.mockResolvedValue(false)
    const statusSchema = Type.Object({ healthy: Type.Boolean() }, { $id: 'CoachStatus' })
    const context = definePlugin<{ repository: Repository }>({
      namespace: 'context',
      setup(scope) {
        expect(scope.getSchema('CoachStatus')).toBeDefined()
        scope.decorateRequest('scoped')
      }
    })
    const roster = defineFeature({
      decorators: { request: ['scoped'] },
      namespace: 'roster',
      setup(scope, { repository }) {
        scope.get('/', { schema: { response: { 200: Type.Ref(statusSchema) } } }, async () => ({
          healthy: await repository.isDatabaseOk()
        }))
      }
    })
    const coach = defineFeature({
      children: [roster],
      namespace: 'coach',
      plugins: [context],
      schemas: [statusSchema],
      setup(scope) {
        expect(scope.getSchema('CoachStatus')).toBeDefined()
        expect(scope.hasRequestDecorator('scoped')).toBe(true)
      }
    })
    const health = defineFeature({
      namespace: 'health',
      setup(scope) {
        expect(scope.getSchema('CoachStatus')).toBeUndefined()
        scope.get('/', async () => ({ hasContext: scope.hasRequestDecorator('scoped') }))
      }
    })
    const children = [coach, health]

    await registerFeature(app, defineFeature({ children, namespace: 'v1' }), { repository: first })
    await registerFeature(app, defineFeature({ children, namespace: 'v2' }), { repository: second })
    expect(app.getSchema('CoachStatus')).toBeUndefined()
    expect(app.hasRequestDecorator('scoped')).toBe(false)
    for (const [version, healthy] of [
      ['v1', true],
      ['v2', false]
    ] as const) {
      const prefix = `powercoach.${version}`
      for (const name of [
        `${prefix}.feature`,
        `${prefix}.coach.feature`,
        `${prefix}.coach.context.plugin`,
        `${prefix}.coach.roster.feature`,
        `${prefix}.health.feature`
      ]) {
        expect(app.printPlugins()).toContain(name)
      }
      const response = await app.inject(`/${version}/coach/roster`)
      expect(response.headers[REQUEST_FEATURE_NAME]).toBe(`${prefix}.coach.roster.feature`)
      expect(response.json()).toStrictEqual({ healthy })
      const sibling = await app.inject(`/${version}/health`)
      expect(sibling.headers[REQUEST_FEATURE_NAME]).toBe(`${prefix}.health.feature`)
      expect(sibling.json()).toStrictEqual({ hasContext: false })
    }
    expect(first.isDatabaseOk).toHaveBeenCalledOnce()
    expect(second.isDatabaseOk).toHaveBeenCalledOnce()
  })

  it('lets Fastify reject a feature with an unavailable decorator', async ({ onTestFinished }) => {
    const app = Fastify()
    onTestFinished(() => app.close())
    const feature = defineFeature({ decorators: { request: ['missing'] }, namespace: 'leaf' })

    await expect(registerFeature(app, feature, { repository: mockRepository() })).rejects.toThrow(
      'missing'
    )
  })
})
