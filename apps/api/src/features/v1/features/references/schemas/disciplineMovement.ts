import { Type, type Static } from '@sinclair/typebox'

export const DISCIPLINE_MOVEMENT_SCHEMA_ID = 'DisciplineMovement' as const

export const disciplineMovementSchema = Type.Object(
  {
    code: Type.String(),
    description: Type.String(),
    disciplineId: Type.Number(),
    id: Type.Number(),
    name: Type.String(),
    sortOrder: Type.Number()
  },
  {
    $id: DISCIPLINE_MOVEMENT_SCHEMA_ID,
    additionalProperties: false
  }
)

export type DisciplineMovement = Static<typeof disciplineMovementSchema>
