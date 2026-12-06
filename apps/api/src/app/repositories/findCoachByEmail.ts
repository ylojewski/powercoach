import { coaches } from '@powercoach/db'
import { eq } from 'drizzle-orm'
import { type NodePgDatabase } from 'drizzle-orm/node-postgres'

export async function findCoachByEmail(db: NodePgDatabase, email: string) {
  const [coach] = await db.select().from(coaches).where(eq(coaches.email, email)).limit(1)

  return coach ?? null
}
