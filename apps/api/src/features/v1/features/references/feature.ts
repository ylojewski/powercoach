import { defineFeature } from '@/core'

import { registerReferencesRoutes } from './routes'
import { referenceSchemas } from './schemas'

export const referencesFeature = defineFeature({
  description: 'Reference data endpoints',
  namespace: 'references',
  schemas: referenceSchemas,
  setup(app, { repository }) {
    registerReferencesRoutes(app, repository)
  }
})
