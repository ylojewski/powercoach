import { Type } from '@sinclair/typebox'

import { timestampSchema } from '@/core/schemas'

export const referenceEntityProperties = {
  code: Type.String(),
  createdAt: timestampSchema,
  description: Type.String(),
  id: Type.Number(),
  name: Type.String(),
  updatedAt: timestampSchema
} as const
