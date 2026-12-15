import { defineFeature } from '@/core'

import { registerExercisesRoutes } from './routes'
import { exerciseSchemas } from './schemas'

export const exercisesFeature = defineFeature({
  description: 'Exercise catalog endpoints',
  namespace: 'exercises',
  schemas: exerciseSchemas,
  setup(app, { repository }) {
    registerExercisesRoutes(app, repository)
  }
})
