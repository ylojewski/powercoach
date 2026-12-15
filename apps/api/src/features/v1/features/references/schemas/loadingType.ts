import { Type, type Static } from '@sinclair/typebox'

import { referenceEntityProperties } from './referenceEntityProperties'

export const LOADING_TYPE_SCHEMA_ID = 'LoadingType' as const

export const loadingTypeSchema = Type.Object(referenceEntityProperties, {
  $id: LOADING_TYPE_SCHEMA_ID,
  additionalProperties: false
})

export type LoadingType = Static<typeof loadingTypeSchema>
