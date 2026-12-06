import {
  type athletes,
  type coaches,
  type coachSettings,
  type organizations,
  type disciplines,
  type disciplineMovements,
  type exerciseMuscles,
  type exerciseRelationships,
  type exerciseRoles,
  type exercises,
  type loadingTypes,
  type muscleRoles,
  type muscles,
  type patterns
} from '@powercoach/db'

export type Coach = typeof coaches.$inferSelect

export interface ReferenceRows {
  disciplines: (typeof disciplines.$inferSelect)[]
  disciplineMovements: (typeof disciplineMovements.$inferSelect)[]
  exerciseMuscles: (typeof exerciseMuscles.$inferSelect)[]
  exerciseRelationships: (typeof exerciseRelationships.$inferSelect)[]
  exerciseRoles: (typeof exerciseRoles.$inferSelect)[]
  exercises: (typeof exercises.$inferSelect)[]
  loadingTypes: (typeof loadingTypes.$inferSelect)[]
  muscleRoles: (typeof muscleRoles.$inferSelect)[]
  muscles: (typeof muscles.$inferSelect)[]
  patterns: (typeof patterns.$inferSelect)[]
}

export interface Repository {
  findCoachByEmail(email: string): Promise<Coach | null>
  findCoachSettingsByCoachId(coachId: number): Promise<typeof coachSettings.$inferSelect | null>
  findExerciseByCode(code: string): Promise<typeof exercises.$inferSelect | null>
  isDatabaseOk(): Promise<boolean>
  listAthletesByCoachIdAndOrganizationId(filters: {
    coachId: number
    organizationId: number
  }): Promise<(typeof athletes.$inferSelect)[]>
  listOrganizationsByCoachId(coachId: number): Promise<(typeof organizations.$inferSelect)[]>
  loadAllReferences(): Promise<ReferenceRows>
}
