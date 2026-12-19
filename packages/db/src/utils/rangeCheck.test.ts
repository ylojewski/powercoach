import { getTableConfig, PgDialect } from 'drizzle-orm/pg-core'

import { exerciseMuscles, exerciseRelationships, exercises, muscles } from '@/lib/schema'

it('keeps the existing PostgreSQL checks and Drizzle enum values in sync', () => {
  const dialect = new PgDialect()
  const checks = [exercises, muscles, exerciseMuscles, exerciseRelationships].flatMap((table) =>
    getTableConfig(table).checks.map(({ name, value }) => [name, dialect.sqlToQuery(value).sql])
  )

  expect(exercises.publicationStatus.enumValues).toEqual(['draft', 'published'])
  expect(muscles.chain.enumValues).toEqual(['anterior', 'posterior'])
  expect(Object.fromEntries(checks)).toMatchObject({
    exercise_muscles_weight_percentage_range_check:
      '"exercise_muscles"."weight_percentage" >= 0 AND "exercise_muscles"."weight_percentage" <= 100',
    exercise_relationships_default_transfer_coefficient_range_check:
      '"exercise_relationships"."default_transfer_coefficient" >= 0 AND "exercise_relationships"."default_transfer_coefficient" <= 1',
    exercises_bodyweight_coefficient_range_check:
      '"exercises"."bodyweight_coefficient" IS NULL OR ("exercises"."bodyweight_coefficient" >= 0 AND "exercises"."bodyweight_coefficient" <= 1)',
    exercises_publication_status_check: `"exercises"."publication_status" IN ('draft', 'published')`,
    muscles_chain_check: `"muscles"."chain" IS NULL OR "muscles"."chain" IN ('anterior', 'posterior')`
  })
})
