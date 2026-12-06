import Fastify from 'fastify'

import { definePlugin, registerPlugin } from './plugin'

describe('registerPlugin', () => {
  it('mounts a named, typed provider in the caller’s scope', async ({ onTestFinished }) => {
    const app = Fastify()
    onTestFinished(() => app.close())
    const plugin = definePlugin<{ label: string }>({
      namespace: 'example',
      setup(scope, options) {
        expectTypeOf(options).toEqualTypeOf<{ label: string }>()
        scope.decorate('example', options.label)
        scope.get('/example', async () => ({ label: options.label }))
      }
    })

    await registerPlugin(app, plugin, { label: 'first' })
    expect(app.getDecorator('example')).toBe('first')
    expect(app.printPlugins()).toContain('powercoach.example.plugin')
    expect((await app.inject('/example')).json()).toStrictEqual({ label: 'first' })
  })

  it('checks a technical plugin’s required decorators before its setup runs', async ({
    onTestFinished
  }) => {
    const app = Fastify()
    onTestFinished(() => app.close())
    const setup = vi.fn()
    const plugin = definePlugin({
      decorators: { fastify: ['unavailable'] },
      namespace: 'example',
      setup
    })

    await expect(registerPlugin(app, plugin, {})).rejects.toThrow('unavailable')
    expect(setup).not.toHaveBeenCalled()
  })
})
