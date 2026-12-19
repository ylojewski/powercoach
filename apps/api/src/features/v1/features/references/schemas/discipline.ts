import { selectSchemas } from '@powercoach/data-typebox'
import { Type, type Static } from '@sinclair/typebox'

export const DISCIPLINE_SCHEMA_ID = 'Discipline' as const

export const disciplineSchema = Type.Object(selectSchemas.disciplines.properties, {
  $id: DISCIPLINE_SCHEMA_ID,
  additionalProperties: false
})

export type Discipline = Static<typeof disciplineSchema>
