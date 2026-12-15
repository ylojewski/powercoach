import sensible from '@fastify/sensible'

import { definePlugin } from '@/core'

export const sensiblePlugin = definePlugin({
  namespace: 'sensible',
  async setup(app) {
    await app.register(sensible)
  }
})
