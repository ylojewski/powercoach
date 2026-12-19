import { selectSchemas } from '@powercoach/data-typebox'
import { Type, type Static } from '@sinclair/typebox'

export const LOADING_TYPE_SCHEMA_ID = 'LoadingType' as const

export const loadingTypeSchema = Type.Object(selectSchemas.loadingTypes.properties, {
  $id: LOADING_TYPE_SCHEMA_ID,
  additionalProperties: false
})

export type LoadingType = Static<typeof loadingTypeSchema>
