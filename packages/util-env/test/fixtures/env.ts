import { INVALID_NODE_ENV } from '@powercoach/util-fixture'

import { type Env } from '@/core'
import { NodeEnv } from '@/types'

export const productionEnv: Env = {
  NODE_ENV: NodeEnv.production
} as const

export const testEnv: Env = {
  NODE_ENV: NodeEnv.test
} as const

export const developmentEnv: Env = {
  NODE_ENV: NodeEnv.development
} as const

export const invalidEnv: Env = {
  NODE_ENV: INVALID_NODE_ENV as NodeEnv
} as const
