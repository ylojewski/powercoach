import { insertSchemas, selectSchemas, updateSchemas } from '@powercoach/data-typebox'
import { type Static } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'

const athlete = {
  coachId: 7,
  email: 'athlete@example.test',
  firstName: 'Ève',
  id: 42,
  lastName: 'Roy',
  organizationId: 11,
  password: 'fixture'
}

it('requires the stored slug as a string on the public athlete read model', () => {
  const model = selectSchemas.athletes
  expectTypeOf<Static<typeof model>['slug']>().toEqualTypeOf<string>()
  expect(Value.Check(model, { ...athlete, slug: 'eva-lou-d-avila-42' })).toBe(true)
  expect(Value.Check(model, athlete)).toBe(false)
  expect(Value.Check(model, { ...athlete, slug: null })).toBe(false)
  expect(Value.Check(model, { ...athlete, slug: 42 })).toBe(false)
})

it('omits slug from both public write models without requiring it for name changes', () => {
  const insert = insertSchemas.athletes
  const update = updateSchemas.athletes
  expectTypeOf<Static<typeof insert>>().not.toHaveProperty('slug')
  expectTypeOf<Static<typeof update>>().not.toHaveProperty('slug')
  expect(insert.properties).not.toHaveProperty('slug')
  expect(update.properties).not.toHaveProperty('slug')
  expect(Value.Check(insert, athlete)).toBe(true)
  expect(Value.Check(update, { firstName: 'Ève' })).toBe(true)
  expect(Value.Check(update, { lastName: 'Roy' })).toBe(true)
})
