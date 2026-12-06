import { defineFeature, REQUEST_COACH } from '@/core'

import { registerRosterRoutes } from './routes'
import { athleteSchema, coachSchema, organizationSchema, rosterResponseSchema } from './schemas'

export const rosterFeature = defineFeature({
  decorators: { request: [REQUEST_COACH] },
  description: 'Roster endpoints',
  namespace: 'roster',
  setup(app, { repository }) {
    app.addSchema(coachSchema)
    app.addSchema(organizationSchema)
    app.addSchema(athleteSchema)
    app.addSchema(rosterResponseSchema)
    registerRosterRoutes(app, repository)
  }
})
