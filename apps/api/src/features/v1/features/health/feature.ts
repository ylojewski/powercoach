import { defineFeature } from '@/core'

import { registerHealthRoutes } from './routes'
import { healthResponseSchema } from './schemas'

export const healthFeature = defineFeature({
  description: 'Application health endpoints',
  namespace: 'health',
  setup(app, { repository }) {
    app.addSchema(healthResponseSchema)
    registerHealthRoutes(app, repository)
  }
})
