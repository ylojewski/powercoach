import { Type, type Static } from '@sinclair/typebox'

export const rosterQuerystringSchema = Type.Object(
  {
    organizationId: Type.Optional(Type.String({ pattern: '^[1-9]\\d*$' }))
  },
  {
    additionalProperties: false
  }
)

export type RosterQuerystring = Static<typeof rosterQuerystringSchema>
