import { Type } from '@sinclair/typebox'

export const timestampSchema = Type.String({ format: 'date-time' })
