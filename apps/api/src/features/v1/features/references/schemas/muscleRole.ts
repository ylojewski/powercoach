import { selectSchemas } from '@powercoach/data-typebox'
import { Type, type Static } from '@sinclair/typebox'

export const MUSCLE_ROLE_SCHEMA_ID = 'MuscleRole' as const

export const muscleRoleSchema = Type.Object(selectSchemas.muscleRoles.properties, {
  $id: MUSCLE_ROLE_SCHEMA_ID,
  additionalProperties: false
})

export type MuscleRole = Static<typeof muscleRoleSchema>
