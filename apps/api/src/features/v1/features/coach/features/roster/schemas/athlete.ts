import { selectSchemas } from '@powercoach/data-typebox'
import { Type, type Static } from '@sinclair/typebox'

export const ATHLETE_SCHEMA_ID = 'Athlete' as const

export const athleteSchema = Type.Object(
  {
    ...Type.Omit(selectSchemas.athletes, ['coachId', 'password']).properties,
    email: Type.String({ format: 'email' })
  },
  {
    $id: ATHLETE_SCHEMA_ID,
    additionalProperties: false
  }
)

export type Athlete = Static<typeof athleteSchema>
