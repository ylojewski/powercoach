import { defineFeature } from '@/core'

import { registerHealthRoutes } from './routes'
import { healthResponseSchema } from './schemas'

export const healthFeature = defineFeature({
  description: 'Application health endpoints',
  namespace: 'health',
  schemas: [healthResponseSchema],
  setup(app, { repository }) {
    registerHealthRoutes(app, repository)
  }
})
