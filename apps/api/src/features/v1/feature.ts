import { defineFeature } from '@/core'
import { exerciseSchema } from '@/core/schemas'

import { coachFeature, exercisesFeature, healthFeature, referencesFeature } from './features'

export const v1 = defineFeature({
  children: [exercisesFeature, referencesFeature, coachFeature, healthFeature],
  namespace: 'v1',
  setup(app) {
    app.addSchema(exerciseSchema)
  }
})
