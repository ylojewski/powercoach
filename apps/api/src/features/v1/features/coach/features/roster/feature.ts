import { defineFeature, REQUEST_COACH } from '@/core'

import { registerRosterRoutes } from './routes'
import { athleteSchema, coachSchema, organizationSchema, rosterResponseSchema } from './schemas'

export const rosterFeature = defineFeature({
  decorators: { request: [REQUEST_COACH] },
  description: 'Roster endpoints',
  namespace: 'roster',
  schemas: [coachSchema, organizationSchema, athleteSchema, rosterResponseSchema],
  setup(app, { repository }) {
    registerRosterRoutes(app, repository)
  }
})
