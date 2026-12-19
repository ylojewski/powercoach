import { selectSchemas } from '@powercoach/data-typebox'
import { Type, type Static } from '@sinclair/typebox'

export const EXERCISE_ROLE_SCHEMA_ID = 'ExerciseRole' as const

export const exerciseRoleSchema = Type.Object(selectSchemas.exerciseRoles.properties, {
  $id: EXERCISE_ROLE_SCHEMA_ID,
  additionalProperties: false
})

export type ExerciseRole = Static<typeof exerciseRoleSchema>
