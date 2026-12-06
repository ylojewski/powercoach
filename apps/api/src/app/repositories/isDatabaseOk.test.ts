import { createQueryResultRows } from '@powercoach/util-test'
import { drizzle } from 'drizzle-orm/node-postgres'

import { isDatabaseOk, type IsDatabaseOkRow } from './isDatabaseOk'

describe('isDatabaseOk', () => {
  const db = drizzle.mock()
  const executeMock = vi.spyOn(db, 'execute')

  beforeEach(() => {
    executeMock.mockReset()
  })

  it('throws if db execution fails', async () => {
    executeMock.mockRejectedValueOnce(new Error('execute'))
    await expect(isDatabaseOk(db)).rejects.toThrow(/execute/)
  })
  it('returns false if no rows', async () => {
    executeMock.mockResolvedValueOnce(createQueryResultRows<IsDatabaseOkRow>([]))
    await expect(isDatabaseOk(db)).resolves.toBe(false)
  })
  it('returns false if select failed', async () => {
    executeMock.mockResolvedValueOnce(createQueryResultRows<IsDatabaseOkRow>([{ database: 0 }]))
    await expect(isDatabaseOk(db)).resolves.toBe(false)
  })
  it('returns true', async () => {
    executeMock.mockResolvedValueOnce(createQueryResultRows<IsDatabaseOkRow>([{ database: 1 }]))
    executeMock.mockResolvedValueOnce(createQueryResultRows<IsDatabaseOkRow>([{ database: 2 }]))
    await expect(isDatabaseOk(db)).resolves.toBe(true)
    await expect(isDatabaseOk(db)).resolves.toBe(true)
  })
})
