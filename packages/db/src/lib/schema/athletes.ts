import { sql } from 'drizzle-orm'
import { check, foreignKey, integer, pgTable, serial, text } from 'drizzle-orm/pg-core'

import { coaches } from './coaches'
import { coachOrganizations } from './coachOrganizations'
import { organizations } from './organizations'

export function slugColumn() {
  return text('slug').notNull()
}

export function athletesTable<Slug extends ReturnType<typeof slugColumn>>(slug: Slug) {
  return pgTable(
    'athletes',
    {
      coachId: integer('coach_id')
        .notNull()
        .references(() => coaches.id),
      email: text('email').notNull().unique(),
      firstName: text('first_name').notNull(),
      id: serial('id').primaryKey(),
      lastName: text('last_name').notNull(),
      organizationId: integer('organization_id')
        .notNull()
        .references(() => organizations.id),
      password: text('password').notNull(),
      slug
    },
    (table) => [
      // The unambiguous primary key suffix makes slugs unique even for unbounded names.
      check(
        'athletes_slug_id_check',
        sql`${table.slug} COLLATE "C" ~ ('^[a-z0-9]+(-[a-z0-9]+)+-' || ${table.id}::text || '$')`
      ),
      foreignKey({
        columns: [table.coachId, table.organizationId],
        foreignColumns: [coachOrganizations.coachId, coachOrganizations.organizationId],
        name: 'athletes_coach_organization_fk'
      })
    ]
  )
}

// Exclude the trigger-managed column from Drizzle and TypeBox writes.
export const athletes = athletesTable(
  slugColumn().generatedAlwaysAs(sql`athlete_slug(first_name, last_name, id)`)
)
