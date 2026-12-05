import { createQueryResultRows } from '@powercoach/util-test'
import { type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { type FastifyInstance } from 'fastify'
import { type MockedFunction } from 'vitest'

import { buildDummyApp } from '@/test/utils'

import { type IsDatabaseOkRow } from './isDatabaseOk'

describe('isDatabaseOk repository', () => {
  let dummyApp: FastifyInstance
  let executeMock: MockedFunction<NodePgDatabase['execute']>

  beforeAll(async () => {
    dummyApp = await buildDummyApp({ withDb: true })
    executeMock = dummyApp.db.client.execute as MockedFunction<NodePgDatabase['execute']>
  })

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterAll(async () => {
    await dummyApp.close()
  })

  describe('isDatabaseOk', () => {
    it('throws if db execution fails', async () => {
      executeMock.mockRejectedValueOnce(new Error('execute'))
      await expect(dummyApp.db.health.isDatabaseOk()).rejects.toThrow(/execute/)
    })
    it('returns false if no rows', async () => {
      executeMock.mockResolvedValueOnce(createQueryResultRows<IsDatabaseOkRow>([]))
      await expect(dummyApp.db.health.isDatabaseOk()).resolves.toBe(false)
    })
    it('returns false if select failed', async () => {
      executeMock.mockResolvedValueOnce(createQueryResultRows<IsDatabaseOkRow>([{ database: 0 }]))
      await expect(dummyApp.db.health.isDatabaseOk()).resolves.toBe(false)
    })
    it('returns true', async () => {
      executeMock.mockResolvedValueOnce(createQueryResultRows<IsDatabaseOkRow>([{ database: 1 }]))
      executeMock.mockResolvedValueOnce(createQueryResultRows<IsDatabaseOkRow>([{ database: 2 }]))
      await expect(dummyApp.db.health.isDatabaseOk()).resolves.toBe(true)
      await expect(dummyApp.db.health.isDatabaseOk()).resolves.toBe(true)
    })
  })
})
