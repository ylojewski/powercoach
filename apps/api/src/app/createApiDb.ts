import { type NodePgDatabase } from 'drizzle-orm/node-postgres'

import { findCoachByEmail } from '@/features/coach/repositories/findCoachByEmail'
import { findCoachSettingsByCoachId } from '@/features/coach/repositories/findCoachSettingsByCoachId'
import { findExerciseByCode } from '@/features/exercises/repositories/findExerciseByCode'
import { isDatabaseOk } from '@/features/health/repositories/isDatabaseOk'
import { findReferences } from '@/features/references/repositories/findReferences'
import { findAthletesByCoachIdAndOrganizationId } from '@/features/roster/repositories/findAthletesByCoachIdAndOrganizationId'
import { findCoachOrganizationsByCoachId } from '@/features/roster/repositories/findCoachOrganizationsByCoachId'

export function createApiDb(client: NodePgDatabase) {
  return {
    client,
    coach: {
      findCoachByEmail: findCoachByEmail.bind(null, client),
      findCoachSettingsByCoachId: findCoachSettingsByCoachId.bind(null, client)
    },
    exercises: { findExerciseByCode: findExerciseByCode.bind(null, client) },
    health: { isDatabaseOk: isDatabaseOk.bind(null, client) },
    references: { findReferences: findReferences.bind(null, client) },
    roster: {
      findAthletesByCoachIdAndOrganizationId: findAthletesByCoachIdAndOrganizationId.bind(
        null,
        client
      ),
      findCoachOrganizationsByCoachId: findCoachOrganizationsByCoachId.bind(null, client)
    }
  }
}

export type ApiDb = ReturnType<typeof createApiDb>
