import { defineFeature } from '@/core'

import { registerExercisesRoutes } from './routes'
import { exerciseSchemas } from './schemas'

export const exercisesFeature = defineFeature({
  description: 'Exercise catalog endpoints',
  namespace: 'exercises',
  setup(app, { repository }) {
    exerciseSchemas.forEach((schema) => app.addSchema(schema))
    registerExercisesRoutes(app, repository)
  }
})
