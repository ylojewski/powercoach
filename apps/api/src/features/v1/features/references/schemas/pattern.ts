import { Type, type Static } from '@sinclair/typebox'

import { referenceEntityProperties } from './referenceEntityProperties'

export const PATTERN_SCHEMA_ID = 'Pattern' as const

export const patternSchema = Type.Object(referenceEntityProperties, {
  $id: PATTERN_SCHEMA_ID,
  additionalProperties: false
})

export type Pattern = Static<typeof patternSchema>
