import { Type, type Static } from '@sinclair/typebox'

export const ORGANIZATION_SCHEMA_ID = 'Organization' as const

export const organizationSchema = Type.Object(
  {
    id: Type.Number(),
    name: Type.String()
  },
  {
    $id: ORGANIZATION_SCHEMA_ID,
    additionalProperties: false
  }
)

export type Organization = Static<typeof organizationSchema>
