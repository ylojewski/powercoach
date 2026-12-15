import { Type, type Static } from '@sinclair/typebox'

import { referenceEntityProperties } from './referenceEntityProperties'

export const MUSCLE_ROLE_SCHEMA_ID = 'MuscleRole' as const

export const muscleRoleSchema = Type.Object(referenceEntityProperties, {
  $id: MUSCLE_ROLE_SCHEMA_ID,
  additionalProperties: false
})

export type MuscleRole = Static<typeof muscleRoleSchema>
