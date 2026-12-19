import { selectSchemas } from '@powercoach/data-typebox'
import { Type, type Static } from '@sinclair/typebox'

export const DISCIPLINE_MOVEMENT_SCHEMA_ID = 'DisciplineMovement' as const

export const disciplineMovementSchema = Type.Object(selectSchemas.disciplineMovements.properties, {
  $id: DISCIPLINE_MOVEMENT_SCHEMA_ID,
  additionalProperties: false
})

export type DisciplineMovement = Static<typeof disciplineMovementSchema>
