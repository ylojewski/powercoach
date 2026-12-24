import { spyOnConsole } from '@powercoach/util-test'
import { simpleGit } from 'simple-git'
import { type MockedFunction, type MockedObject } from 'vitest'

import { metadata } from '@/lib/schema'

// Use an existing module for the mock so the test never writes to the seed directory.
const PULL_SLUG = 'index' as const

const seedImported = vi.fn()
const seedExecuted = vi.fn()

const simpleGitMock = simpleGit as MockedFunction<typeof simpleGit>
const metadataMock = metadata as MockedObject<typeof metadata>
const mainSeedExecuteMock = vi.fn()
const branchMock = vi.fn().mockImplementation(() => ({ current: 'Index' }))
const insertMock = vi.fn().mockImplementation(() => ({ values: valuesMock }))
const valuesMock = vi.fn()
const endMock = vi.fn()

vi.mock('simple-git', () => ({
  simpleGit: vi.fn().mockImplementation(() => ({
    branch: branchMock
  }))
}))

vi.mock('@/core', () => ({
  createClient: vi.fn().mockImplementation(() => ({
    db: { insert: insertMock },
    pg: { end: endMock }
  }))
}))

vi.mock('@/lib/schema', () => ({
  metadata: {}
}))

vi.mock('@/lib/seeds/main', () => ({
  execute: mainSeedExecuteMock
}))

spyOnConsole(['log', 'error'])

describe('seed', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    vi.unstubAllEnvs()
    vi.doMock('../src/lib/seeds/index', () => {
      seedImported()
      return { execute: seedExecuted }
    })
  })

  it('uses simple-git when PULL_SLUG is not provided', async () => {
    await import('./seed')
    expect(simpleGitMock).toHaveBeenCalledOnce()
    expect(branchMock).toHaveBeenCalledOnce()
    expect(mainSeedExecuteMock).toHaveBeenCalledOnce()
    expect(valuesMock).toHaveBeenCalledExactlyOnceWith({ key: 'seed', value: `main+${PULL_SLUG}` })
  })

  it('normalizes the current branch when looking for an optional seed', async () => {
    branchMock.mockReturnValueOnce({ current: 'Branch/test_000' })
    await import('./seed')
    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('"branch-test-000"'))
    expect(valuesMock).toHaveBeenCalledExactlyOnceWith({ key: 'seed', value: 'main' })
  })

  it('executes the main seed before an additive branch seed', async () => {
    vi.stubEnv('PULL_SLUG', PULL_SLUG)
    await import('./seed')
    expect(simpleGitMock).not.toHaveBeenCalledOnce()
    expect(branchMock).not.toHaveBeenCalledOnce()
    expect(mainSeedExecuteMock).toHaveBeenCalledOnce()
    expect(seedImported).toHaveBeenCalledOnce()
    expect(seedExecuted).toHaveBeenCalledOnce()
    expect(mainSeedExecuteMock).toHaveBeenCalledBefore(seedExecuted)
    expect(insertMock).toHaveBeenCalledWith(metadataMock)
    expect(valuesMock).toHaveBeenCalledExactlyOnceWith({ key: 'seed', value: `main+${PULL_SLUG}` })
    expect(endMock).toHaveBeenCalledOnce()
  })

  describe('should execute only the main seed', () => {
    function expectOnlyMainSeed() {
      expect(simpleGitMock).not.toHaveBeenCalledOnce()
      expect(branchMock).not.toHaveBeenCalledOnce()
      expect(seedImported).not.toHaveBeenCalled()
      expect(seedExecuted).not.toHaveBeenCalled()
      expect(mainSeedExecuteMock).toHaveBeenCalledOnce()
      expect(insertMock).toHaveBeenCalledWith(metadataMock)
      expect(valuesMock).toHaveBeenCalledExactlyOnceWith({ key: 'seed', value: 'main' })
      expect(endMock).toHaveBeenCalledOnce()
    }

    it('when no additive branch seed is provided', async () => {
      vi.stubEnv('PULL_SLUG', 'not-found')
      await import('./seed')
      expectOnlyMainSeed()
    })

    it('when PULL_SLUG is "main"', async () => {
      vi.stubEnv('PULL_SLUG', 'main')
      await import('./seed')
      expectOnlyMainSeed()
    })
  })

  it('exits if a seed execution failed', async () => {
    vi.stubEnv('PULL_SLUG', PULL_SLUG)
    seedExecuted.mockRejectedValueOnce(new Error('seedError'))
    await expect(import('./seed')).rejects.toThrow(new Error('seedError'))
    expect(simpleGitMock).not.toHaveBeenCalledOnce()
    expect(branchMock).not.toHaveBeenCalledOnce()
    expect(mainSeedExecuteMock).toHaveBeenCalledOnce()
    expect(seedImported).toHaveBeenCalledOnce()
    expect(seedExecuted).toHaveBeenCalledOnce()
    expect(mainSeedExecuteMock).toHaveBeenCalledBefore(seedExecuted)
    expect(insertMock).not.toHaveBeenCalled()
    expect(valuesMock).not.toHaveBeenCalled()
    expect(endMock).toHaveBeenCalledOnce()
  })
})
