import { selectSchemas } from '@powercoach/data-typebox'
import { Type, type Static } from '@sinclair/typebox'

export const COACH_SCHEMA_ID = 'Coach' as const

export const coachSchema = Type.Object(
  {
    ...Type.Omit(selectSchemas.coaches, ['password']).properties,
    email: Type.String({ format: 'email' })
  },
  {
    $id: COACH_SCHEMA_ID,
    additionalProperties: false
  }
)

export type Coach = Static<typeof coachSchema>
