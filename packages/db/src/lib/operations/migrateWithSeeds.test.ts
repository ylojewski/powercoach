import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { dbTest } from '@/test/utils'

import { migrateWithSeeds } from './migrateWithSeeds'

interface Step {
  seed?: string
  sql: string
  target: string
}

async function writeSteps(steps: Step[]) {
  const root = await mkdtemp(join(tmpdir(), 'db-targets-'))
  onTestFinished(() => rm(root, { force: true, recursive: true }))
  await mkdir(join(root, 'migrations/meta'), { recursive: true })
  await mkdir(join(root, 'seeds'))
  const entries = []
  for (const [index, { seed, sql, target }] of steps.entries()) {
    const tag = `${String(index).padStart(4, '0')}_${target}`
    entries.push({ tag, when: index + 1 })
    await writeFile(join(root, 'migrations', `${tag}.sql`), sql)
    if (seed) await writeFile(join(root, 'seeds', `${tag}.ts`), seed)
  }
  await writeFile(join(root, 'migrations/meta/_journal.json'), JSON.stringify({ entries }))
  return root
}

const initialStep = {
  seed: `export async function execute(db) {
    await db.$client.query("INSERT INTO sample (name) VALUES ('before')")
  }`,
  sql: 'CREATE TABLE sample (name text)',
  target: 'createSample'
}

dbTest(
  'seeds each original schema once, including when advancing without a seed',
  async ({ pg }) => {
    const root = await writeSteps([
      initialStep,
      {
        seed: `export async function execute(db) {
        await db.$client.query("INSERT INTO sample (label) VALUES ('after')")
      }`,
        sql: 'ALTER TABLE sample RENAME COLUMN name TO label',
        target: 'renameSample'
      },
      { sql: 'ALTER TABLE sample ADD COLUMN active boolean DEFAULT true', target: 'activateSample' }
    ])
    await migrateWithSeeds(pg, 'renameSample', root)
    expect((await pg.query('SELECT * FROM sample ORDER BY label')).rows).toEqual([
      { label: 'after' },
      { label: 'before' }
    ])
    await migrateWithSeeds(pg, 'activateSample', root)
    await migrateWithSeeds(pg, 'activateSample', root)
    expect((await pg.query('SELECT * FROM sample ORDER BY label')).rows).toEqual([
      { active: true, label: 'after' },
      { active: true, label: 'before' }
    ])
    await expect(migrateWithSeeds(pg, 'createSample', root)).rejects.toThrow('backwards')
  }
)

dbTest('refuses unknown or ambiguous targets before running SQL', async ({ pg }) => {
  const root = await writeSteps([initialStep, initialStep])
  await expect(migrateWithSeeds(pg, 'missing', root)).rejects.toThrow('Unknown database target')
  await expect(migrateWithSeeds(pg, 'createSample', root)).rejects.toThrow(
    'Duplicate database target'
  )
  expect((await pg.query("SELECT to_regclass('sample') AS sample")).rows).toEqual([
    { sample: null }
  ])
})

for (const [phase, seed] of Object.entries({
  execution: "export async function execute() { throw new Error('seed execution failed') }",
  import: "throw new Error('seed import failed')"
})) {
  dbTest(`stops if an existing seed fails during ${phase}`, async ({ pg }) => {
    const root = await writeSteps([
      { ...initialStep, seed },
      { sql: 'DROP TABLE sample', target: 'dropSample' }
    ])
    await expect(migrateWithSeeds(pg, 'dropSample', root)).rejects.toThrow(`seed ${phase} failed`)
    expect((await pg.query('SELECT * FROM sample')).rows).toEqual([])
  })
}
