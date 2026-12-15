import { Type, type Static } from '@sinclair/typebox'

import { referenceEntityProperties } from './referenceEntityProperties'

export const DISCIPLINE_SCHEMA_ID = 'Discipline' as const

export const disciplineSchema = Type.Object(referenceEntityProperties, {
  $id: DISCIPLINE_SCHEMA_ID,
  additionalProperties: false
})

export type Discipline = Static<typeof disciplineSchema>
