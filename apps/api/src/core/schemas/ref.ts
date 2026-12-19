import { Type, type Static, type TSchema } from '@sinclair/typebox'

export function ref<T extends TSchema>(schema: T) {
  if (!schema.$id) throw new Error('A schema reference requires an $id')

  return Type.Unsafe<Static<T>>(Type.Ref(schema.$id))
}
