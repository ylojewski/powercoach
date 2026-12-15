import { Type, type Static } from '@sinclair/typebox'

import { athleteSchema } from './athlete'
import { coachSchema } from './coach'
import { organizationSchema } from './organization'

export const ROSTER_RESPONSE_SCHEMA_ID = 'RosterResponse' as const

export const rosterResponseSchema = Type.Object(
  {
    athletes: Type.Array(Type.Ref(athleteSchema)),
    coach: Type.Ref(coachSchema),
    organizations: Type.Array(Type.Ref(organizationSchema))
  },
  {
    $id: ROSTER_RESPONSE_SCHEMA_ID,
    additionalProperties: false
  }
)

export type RosterResponse = Static<typeof rosterResponseSchema>
