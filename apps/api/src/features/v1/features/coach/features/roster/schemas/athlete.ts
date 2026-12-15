import { Type, type Static } from '@sinclair/typebox'

export const ATHLETE_SCHEMA_ID = 'Athlete' as const

export const athleteSchema = Type.Object(
  {
    email: Type.String({ format: 'email' }),
    firstName: Type.String(),
    id: Type.Number(),
    lastName: Type.String(),
    organizationId: Type.Number()
  },
  {
    $id: ATHLETE_SCHEMA_ID,
    additionalProperties: false
  }
)

export type Athlete = Static<typeof athleteSchema>
