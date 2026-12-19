import { index, integer, pgTable, primaryKey, real } from 'drizzle-orm/pg-core'

import { rangeCheck } from '@/utils'

import { exercises } from './exercises'
import { muscleRoles } from './muscleRoles'
import { muscles } from './muscles'

export const exerciseMuscles = pgTable(
  'exercise_muscles',
  {
    exerciseId: integer('exercise_id')
      .notNull()
      .references(() => exercises.id),
    muscleId: integer('muscle_id')
      .notNull()
      .references(() => muscles.id),
    muscleRoleId: integer('muscle_role_id')
      .notNull()
      .references(() => muscleRoles.id),
    weightPercentage: real('weight_percentage').notNull()
  },
  (table) => [
    rangeCheck('exercise_muscles_weight_percentage_range_check', table.weightPercentage, {
      maximum: 100,
      minimum: 0
    }),
    index('exercise_muscles_muscle_id_muscle_role_id_idx').on(table.muscleId, table.muscleRoleId),
    primaryKey({ columns: [table.exerciseId, table.muscleId] })
  ]
)
