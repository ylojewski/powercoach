import { defineFeature } from '@/core'

import { registerReferencesRoutes } from './routes'
import { referenceSchemas } from './schemas'

export const referencesFeature = defineFeature({
  description: 'Reference data endpoints',
  namespace: 'references',
  setup(app, { repository }) {
    referenceSchemas.forEach((schema) => app.addSchema(schema))
    registerReferencesRoutes(app, repository)
  }
})
