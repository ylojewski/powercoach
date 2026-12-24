import { execa } from 'execa'

export async function seedDemo(databaseUrl: string) {
  await execa('pnpm', ['--filter', '@powercoach/db', 'db:seed'], {
    env: { DATABASE_URL: databaseUrl, NODE_ENV: 'test', PULL_SLUG: 'main' }
  })
}
