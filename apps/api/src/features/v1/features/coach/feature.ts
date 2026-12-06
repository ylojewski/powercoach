import { defineFeature } from '@/core'

import { coachPlugin } from './coach.plugin'
import { rosterFeature, settingsFeature } from './features'

export const coachFeature = defineFeature({
  children: [rosterFeature, settingsFeature],
  namespace: 'coach',
  plugins: [coachPlugin]
})
