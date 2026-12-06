import helmet, { type FastifyHelmetOptions } from '@fastify/helmet'

import { definePlugin } from '@/core'

export const helmetPlugin = definePlugin({
  namespace: 'helmet',
  async setup(app) {
    const helmetOptions: FastifyHelmetOptions = {
      crossOriginEmbedderPolicy: false
    }

    if (app.env.NODE_ENV !== 'production') {
      helmetOptions.contentSecurityPolicy = false
    }

    await app.register(helmet, helmetOptions)
  }
})
