import { Type, type Static } from '@sinclair/typebox'

import { timestampSchema } from '@/core/schemas'

export const EXERCISE_RELATIONSHIP_SCHEMA_ID = 'ExerciseRelationship' as const

export const exerciseRelationshipSchema = Type.Object(
  {
    createdAt: timestampSchema,
    defaultTransferCoefficient: Type.Number(),
    disciplineId: Type.Number(),
    id: Type.Number(),
    roleId: Type.Number(),
    sourceExerciseId: Type.Number(),
    targetDisciplineMovementId: Type.Number(),
    updatedAt: timestampSchema
  },
  {
    $id: EXERCISE_RELATIONSHIP_SCHEMA_ID,
    additionalProperties: false
  }
)

export type ExerciseRelationship = Static<typeof exerciseRelationshipSchema>
