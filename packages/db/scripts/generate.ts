import { execFileSync } from 'node:child_process'
import process from 'node:process'
import { parseArgs } from 'node:util'

import journal from '@/lib/migrations/meta/_journal.json' with { type: 'json' }

const {
  values: { custom, name }
} = parseArgs({
  args: process.argv.slice(2),
  options: { custom: { type: 'boolean' }, name: { type: 'string' } }
})

if (!name || !/^[a-z][a-zA-Z0-9]*$/.test(name)) {
  throw new Error('Provide a camelCase target with db:generate --name <target>')
}

if (journal.entries.some(({ tag }) => tag.replace(/^\d+_/, '') === name)) {
  throw new Error(`Duplicate database target: ${name}`)
}

execFileSync(
  'pnpm',
  [
    'run',
    'db:kit',
    'generate',
    '--config=drizzle.config.js',
    '--name',
    name,
    ...(custom ? ['--custom'] : [])
  ],
  { stdio: 'inherit' }
)
