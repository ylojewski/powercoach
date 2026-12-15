import { defineFeature } from '@/core'

import { rosterFeature, settingsFeature } from './features'
import { contextPlugin } from './plugins'

export const coachFeature = defineFeature({
  children: [rosterFeature, settingsFeature],
  namespace: 'coach',
  plugins: [contextPlugin]
})
