import { selectSchemas } from '@powercoach/data-typebox'
import { Type, type Static } from '@sinclair/typebox'

export const MUSCLE_SCHEMA_ID = 'Muscle' as const

export const muscleSchema = Type.Object(selectSchemas.muscles.properties, {
  $id: MUSCLE_SCHEMA_ID,
  additionalProperties: false
})

export type Muscle = Static<typeof muscleSchema>
