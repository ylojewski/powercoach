import { exerciseMuscles, exerciseRelationships, exercises, muscles } from '@/lib/schema'

import { getColumnBounds } from './getColumnBounds'

it('exposes numeric intervals by Drizzle property, independently of other checks', () => {
  expect(getColumnBounds(exercises)).toStrictEqual({
    bodyweightCoefficient: { maximum: 1, minimum: 0 }
  })
  expect(getColumnBounds(exerciseRelationships)).toStrictEqual({
    defaultTransferCoefficient: { maximum: 1, minimum: 0 }
  })
  expect(getColumnBounds(exerciseMuscles)).toStrictEqual({
    weightPercentage: { maximum: 100, minimum: 0 }
  })
  expect(getColumnBounds(muscles)).toStrictEqual({})
})
