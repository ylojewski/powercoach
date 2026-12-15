import { Type, type Static } from '@sinclair/typebox'

export const COACH_SCHEMA_ID = 'Coach' as const

export const coachSchema = Type.Object(
  {
    email: Type.String({ format: 'email' }),
    firstName: Type.String(),
    id: Type.Number(),
    lastName: Type.String()
  },
  {
    $id: COACH_SCHEMA_ID,
    additionalProperties: false
  }
)

export type Coach = Static<typeof coachSchema>
