import { LOW_BAR_SQUAT, REFERENCE_COLLECTIONS } from '@powercoach/util-fixture'

import { appTest } from '@/test/utils'

import { loadAllReferences } from './loadAllReferences'

const test = appTest.at('seed_exercise_catalog')

function expectOrderedById(records: { id: number }[]) {
  const ids = records.map(({ id }) => id)
  expect(ids).toStrictEqual([...ids].sort((left, right) => left - right))
}

describe('loadAllReferences', () => {
  test('returns the seeded reference data in a stable order', async ({ db }) => {
    const references = await loadAllReferences(db)

    REFERENCE_COLLECTIONS.forEach((collection) => {
      expect(references[collection].length).toBeGreaterThan(0)
    })

    expect(references.disciplines).toContainEqual(expect.objectContaining({ code: 'powerlifting' }))
    expect(references.exerciseRoles).toContainEqual(
      expect.objectContaining({ code: 'competition' })
    )
    expect(references.exercises).toContainEqual(expect.objectContaining(LOW_BAR_SQUAT))
    expect(references.exercises).not.toContainEqual(
      expect.objectContaining({ code: 'competition_squat' })
    )
    expect(references.disciplineMovements).toContainEqual(
      expect.objectContaining({
        code: 'squat',
        description:
          'The lower-body competition movement built around knee-dominant barbell strength.',
        name: 'Squat'
      })
    )
    expect(references.loadingTypes).toContainEqual(
      expect.objectContaining({ code: 'external_load' })
    )
    expect(references.muscles).toContainEqual(expect.objectContaining({ code: 'glutes' }))
    expect(references.patterns).toContainEqual(expect.objectContaining({ code: 'squat' }))

    expectOrderedById(references.disciplines)
    expectOrderedById(references.exerciseRelationships)
    expectOrderedById(references.exerciseRoles)
    expectOrderedById(references.exercises)
    expectOrderedById(references.loadingTypes)
    expectOrderedById(references.muscleRoles)
    expectOrderedById(references.muscles)
    expectOrderedById(references.patterns)
  })
})
