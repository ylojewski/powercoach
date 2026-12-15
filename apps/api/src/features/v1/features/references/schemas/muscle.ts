import { Type, type Static } from '@sinclair/typebox'

import { nullable, timestampSchema } from '@/core/schemas'

export const MUSCLE_SCHEMA_ID = 'Muscle' as const

export const muscleSchema = Type.Object(
  {
    chain: nullable(Type.String()),
    code: Type.String(),
    commonName: nullable(Type.String()),
    createdAt: timestampSchema,
    description: Type.String(),
    id: Type.Number(),
    name: Type.String(),
    parentMuscleId: nullable(Type.Number()),
    updatedAt: timestampSchema
  },
  {
    $id: MUSCLE_SCHEMA_ID,
    additionalProperties: false
  }
)

export type Muscle = Static<typeof muscleSchema>
