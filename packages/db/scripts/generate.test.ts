import { execFileSync } from 'node:child_process'
import process from 'node:process'

vi.mock('node:child_process', () => ({ execFileSync: vi.fn() }))
vi.mock('node:process', () => ({ default: { argv: [] } }))

async function generate(tags: string[], ...args: string[]) {
  vi.clearAllMocks()
  vi.resetModules()
  vi.doMock('@/lib/migrations/meta/_journal.json', () => ({
    default: { entries: tags.map((tag) => ({ tag })) }
  }))
  process.argv = ['node', 'generate.ts', ...args]
  await import('./generate')
}

it('blocks duplicate targets before Drizzle writes any files', async () => {
  await expect(generate(['0000_coachRegistration'], '--name', 'coachRegistration')).rejects.toThrow(
    'Duplicate database target'
  )
  expect(execFileSync).not.toHaveBeenCalled()
})

it('requires a camelCase migration target', async () => {
  await expect(generate([])).rejects.toThrow('camelCase')
  await expect(generate([], '--name', 'coach_registration')).rejects.toThrow('camelCase')
  expect(execFileSync).not.toHaveBeenCalled()
})

it('supports the first migration with an empty journal', async () => {
  await generate([], '--name=coachRegistration')
  expect(execFileSync).toHaveBeenCalledExactlyOnceWith(
    'pnpm',
    ['run', 'db:kit', 'generate', '--config=drizzle.config.js', '--name', 'coachRegistration'],
    { stdio: 'inherit' }
  )
})

it('passes a distinct seed-only step to Drizzle with native numbering', async () => {
  await generate(['0000_coachRegistration'], '--custom', '--name', 'coachRegistrationExamples')
  expect(execFileSync).toHaveBeenCalledExactlyOnceWith(
    'pnpm',
    [
      'run',
      'db:kit',
      'generate',
      '--config=drizzle.config.js',
      '--name',
      'coachRegistrationExamples',
      '--custom'
    ],
    { stdio: 'inherit' }
  )
})
