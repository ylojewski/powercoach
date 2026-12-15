import { defineFeature, REQUEST_COACH } from '@/core'

import { registerSettingsRoutes } from './routes'
import { settingsResponseSchema } from './schemas'

export const settingsFeature = defineFeature({
  decorators: { request: [REQUEST_COACH] },
  description: 'Coach settings endpoints',
  namespace: 'settings',
  schemas: [settingsResponseSchema],
  setup(app, { repository }) {
    registerSettingsRoutes(app, repository)
  }
})
