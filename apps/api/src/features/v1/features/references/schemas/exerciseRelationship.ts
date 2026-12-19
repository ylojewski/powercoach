import { selectSchemas } from '@powercoach/data-typebox'
import { Type, type Static } from '@sinclair/typebox'

export const EXERCISE_RELATIONSHIP_SCHEMA_ID = 'ExerciseRelationship' as const

export const exerciseRelationshipSchema = Type.Object(
  selectSchemas.exerciseRelationships.properties,
  {
    $id: EXERCISE_RELATIONSHIP_SCHEMA_ID,
    additionalProperties: false
  }
)

export type ExerciseRelationship = Static<typeof exerciseRelationshipSchema>
