import { selectSchemas } from '@powercoach/data-typebox'
import { Type, type Static } from '@sinclair/typebox'

export const EXERCISE_SCHEMA_ID = 'Exercise' as const

export const exerciseSchema = Type.Object(selectSchemas.exercises.properties, {
  $id: EXERCISE_SCHEMA_ID,
  additionalProperties: false
})

export type Exercise = Static<typeof exerciseSchema>
