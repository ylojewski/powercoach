import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'

const runner = vi.hoisted(() => ({
  argv: ['node', 'cli.ts'],
  cwd: () => '/virtual/workspace',
  env: { PATH: '/virtual/bin' },
  exitCode: undefined as number | undefined
}))

vi.mock('node:child_process', () => ({ spawnSync: vi.fn() }))
vi.mock('node:process', () => ({ default: runner }))

function childResult(status: number | null, error?: Error) {
  return { error, output: [], pid: 1, signal: null, status, stderr: '', stdout: '' }
}

describe('config CLI', () => {
  const run = vi.mocked(spawnSync)

  beforeEach(() => {
    vi.resetModules()
    run.mockReset()
    runner.argv = ['node', 'cli.ts']
    runner.exitCode = undefined
  })

  it('runs the package script with its arguments and the caller directory', async () => {
    runner.argv.push('lint', '--fix', 'src/file with spaces.ts')
    run.mockReturnValue(childResult(0))

    await import('./cli')

    expect(run).toHaveBeenCalledExactlyOnceWith(
      'pnpm',
      [
        '--dir',
        resolve(import.meta.dirname, '..'),
        'run',
        'lint',
        '--fix',
        'src/file with spaces.ts'
      ],
      {
        env: { PATH: '/virtual/bin', POWERCOACH_CONFIG_CWD: '/virtual/workspace' },
        stdio: 'inherit'
      }
    )
    expect(runner.exitCode).toBe(0)
  })

  it('returns the package script exit code', async () => {
    runner.argv.push('test')
    run.mockReturnValue(childResult(17))

    await import('./cli')

    expect(runner.exitCode).toBe(17)
  })

  it('fails when pnpm exits without a status', async () => {
    runner.argv.push('typecheck')
    run.mockReturnValue(childResult(null))

    await import('./cli')

    expect(runner.exitCode).toBe(1)
  })

  it('reports errors launching pnpm', async () => {
    const error = new Error('Cannot start pnpm')
    run.mockReturnValue(childResult(null, error))

    await expect(import('./cli')).rejects.toThrow(error)
  })
})
