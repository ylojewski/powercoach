import { Type, type Static } from '@sinclair/typebox'

import { nullable, ref } from '@/core/schemas'
import { exerciseSchema } from '@/features/v1/schemas'

export const EXERCISE_CODE_RESPONSE_SCHEMA_ID = 'ExerciseCodeResponse' as const

export const exerciseCodeResponseSchema = Type.Object(
  {
    code: Type.String(),
    exercise: nullable(ref(exerciseSchema))
  },
  {
    $id: EXERCISE_CODE_RESPONSE_SCHEMA_ID,
    additionalProperties: false
  }
)

export type ExerciseCodeResponse = Static<typeof exerciseCodeResponseSchema>
