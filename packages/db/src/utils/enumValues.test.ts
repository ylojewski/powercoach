import { ExercisePublicationStatus, exercises } from '@/lib/schema/exercises'
import { MuscleChain, muscles } from '@/lib/schema/muscles'

import { enumValues } from './enumValues'

it('keeps muscle chains nullable and accepts their string values on insert', () => {
  expect(MuscleChain).toEqual({ Anterior: 'anterior', Posterior: 'posterior' })
  expect(muscles.chain.enumValues).toEqual(Object.values(MuscleChain))
  expectTypeOf<typeof muscles.$inferInsert.chain>().toEqualTypeOf<
    'anterior' | 'posterior' | null | undefined
  >()
})

it('accepts publication status strings on insert and defaults to draft', () => {
  expect(ExercisePublicationStatus).toEqual({ Draft: 'draft', Published: 'published' })
  expect(exercises.publicationStatus.enumValues).toEqual(Object.values(ExercisePublicationStatus))
  expect(exercises.publicationStatus.default).toBe(ExercisePublicationStatus.Draft)
  expectTypeOf<typeof exercises.$inferInsert.publicationStatus>().toEqualTypeOf<
    'draft' | 'published' | undefined
  >()
})

it('rejects empty enums before defining a Drizzle column', () => {
  expect(() => enumValues({})).toThrow('Expected at least one enum value')
})
