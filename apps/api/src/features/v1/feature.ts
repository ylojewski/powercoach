import { defineFeature } from '@/core'

import { coachFeature, exercisesFeature, healthFeature, referencesFeature } from './features'
import { exerciseSchema } from './schemas'

export const v1 = defineFeature({
  children: [exercisesFeature, referencesFeature, coachFeature, healthFeature],
  namespace: 'v1',
  schemas: [exerciseSchema]
})
