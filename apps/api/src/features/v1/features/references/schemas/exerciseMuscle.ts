import { Type, type Static } from '@sinclair/typebox'

export const EXERCISE_MUSCLE_SCHEMA_ID = 'ExerciseMuscle' as const

export const exerciseMuscleSchema = Type.Object(
  {
    exerciseId: Type.Number(),
    muscleId: Type.Number(),
    muscleRoleId: Type.Number(),
    weightPercentage: Type.Number()
  },
  {
    $id: EXERCISE_MUSCLE_SCHEMA_ID,
    additionalProperties: false
  }
)

export type ExerciseMuscle = Static<typeof exerciseMuscleSchema>
