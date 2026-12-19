import { Type, type Static } from '@sinclair/typebox'

import { ref } from '@/core/schemas'

describe('ref', () => {
  it('references the schema ID and retains its static type', () => {
    const schema = Type.Object({ name: Type.String() }, { $id: 'Example' })
    const reference = ref(schema)

    expect(reference).toStrictEqual(Type.Ref('Example'))
    expectTypeOf<Static<typeof reference>>().toEqualTypeOf<Static<typeof schema>>()
  })

  it('rejects a schema without an ID', () => {
    expect(() => ref(Type.Object({}))).toThrow()
  })
})
