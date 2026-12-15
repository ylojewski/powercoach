import { Type, type Static } from '@sinclair/typebox'

import { referenceEntityProperties } from './referenceEntityProperties'

export const EXERCISE_ROLE_SCHEMA_ID = 'ExerciseRole' as const

export const exerciseRoleSchema = Type.Object(referenceEntityProperties, {
  $id: EXERCISE_ROLE_SCHEMA_ID,
  additionalProperties: false
})

export type ExerciseRole = Static<typeof exerciseRoleSchema>
