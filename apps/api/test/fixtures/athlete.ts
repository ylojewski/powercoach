import { athletes } from '@powercoach/db'
import { eq } from 'drizzle-orm'
import { type NodePgDatabase } from 'drizzle-orm/node-postgres'

export async function getAthleteIdentity(db: NodePgDatabase, email: string) {
  const [identity] = await db
    .select({ id: athletes.id, slug: athletes.slug })
    .from(athletes)
    .where(eq(athletes.email, email))
  if (!identity) throw new Error(`Expected seeded athlete "${email}" to exist`)
  return identity
}
