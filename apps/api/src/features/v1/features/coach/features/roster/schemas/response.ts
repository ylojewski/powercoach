import { Type, type Static } from '@sinclair/typebox'

import { ref } from '@/core/schemas'

import { athleteSchema } from './athlete'
import { coachSchema } from './coach'
import { organizationSchema } from './organization'

export const ROSTER_RESPONSE_SCHEMA_ID = 'RosterResponse' as const

export const rosterResponseSchema = Type.Object(
  {
    athletes: Type.Array(ref(athleteSchema)),
    coach: ref(coachSchema),
    organizations: Type.Array(ref(organizationSchema))
  },
  {
    $id: ROSTER_RESPONSE_SCHEMA_ID,
    additionalProperties: false
  }
)

export type RosterResponse = Static<typeof rosterResponseSchema>
