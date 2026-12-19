import { selectSchemas } from '@powercoach/data-typebox'
import { Type, type Static } from '@sinclair/typebox'

export const EXERCISE_MUSCLE_SCHEMA_ID = 'ExerciseMuscle' as const

export const exerciseMuscleSchema = Type.Object(selectSchemas.exerciseMuscles.properties, {
  $id: EXERCISE_MUSCLE_SCHEMA_ID,
  additionalProperties: false
})

export type ExerciseMuscle = Static<typeof exerciseMuscleSchema>
