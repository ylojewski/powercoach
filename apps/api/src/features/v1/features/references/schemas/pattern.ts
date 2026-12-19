import { selectSchemas } from '@powercoach/data-typebox'
import { Type, type Static } from '@sinclair/typebox'

export const PATTERN_SCHEMA_ID = 'Pattern' as const

export const patternSchema = Type.Object(selectSchemas.patterns.properties, {
  $id: PATTERN_SCHEMA_ID,
  additionalProperties: false
})

export type Pattern = Static<typeof patternSchema>
