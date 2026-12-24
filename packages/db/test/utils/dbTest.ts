import { createDbTest } from '@powercoach/util-test/postgres'

import { migrateTo } from '@/lib/operations'

export const dbTest = createDbTest(migrateTo)
