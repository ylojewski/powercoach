import { migrateTo } from '@powercoach/db'
import { createAppTest } from '@powercoach/util-test/postgres'

import { buildApp } from '@/app'
import { createRealEnv } from '@/test/fixtures'

export const appTest = createAppTest({
  buildApp: () => buildApp({ env: createRealEnv() }),
  migrateTo
})
