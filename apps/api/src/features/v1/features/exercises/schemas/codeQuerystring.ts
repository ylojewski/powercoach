import { Type, type Static } from '@sinclair/typebox'

export const exerciseCodeQuerystringSchema = Type.Object(
  {
    title: Type.String({ minLength: 1 })
  },
  {
    additionalProperties: false
  }
)

export type ExerciseCodeQuerystring = Static<typeof exerciseCodeQuerystringSchema>
