import { readdirSync } from 'node:fs'

import journal from '@/lib/migrations/meta/_journal.json'

import { targets } from './targets'

const tags = journal.entries.map(({ tag }) => tag)

it('lists each target once in journal order, preserving the full suffix', () => {
  expect(targets).toEqual(tags.map((tag) => tag.replace(/^\d+_/, '')))
  expect(new Set(targets).size).toBe(targets.length)
})

it('matches the SQL files and pairs every numbered seed with a migration', () => {
  const migrations = readdirSync('src/lib/migrations').filter((name) => name.endsWith('.sql'))
  expect(migrations.sort()).toEqual(tags.map((tag) => `${tag}.sql`))
  for (const seed of readdirSync('src/lib/seeds', { encoding: 'utf8', recursive: true })) {
    if (!seed.endsWith('.ts') || seed === 'index.ts' || seed === 'main.ts') continue
    expect(tags).toContain(seed.slice(0, -3))
  }
})
