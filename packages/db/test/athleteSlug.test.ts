import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

import { ATHLETES } from '@powercoach/util-fixture'
import { eq } from 'drizzle-orm'
import { type PgUpdateSetSource } from 'drizzle-orm/pg-core'
import { type Client } from 'pg'

import { dbTest } from '@/test/utils'

import { athletes } from '../dist/index.js'

const beforeSlugs = dbTest.at('seed_exercise_catalog')
const withSlugs = dbTest.at('add_athlete_slug')
const timeout = 90_000

async function addMemberships(pg: Client) {
  await pg.query(`
    INSERT INTO coaches (id, email, first_name, last_name, password)
    VALUES (7, 'coach@example.test', 'Cam', 'Test', 'fixture');
    INSERT INTO organizations (id, name) VALUES (10, 'A'), (11, 'B');
    INSERT INTO coach_organizations VALUES (7, 10), (7, 11);
  `)
}

async function readRoster(pg: Client) {
  return {
    athletes: (await pg.query<{ email: string; id: number }>('SELECT * FROM athletes ORDER BY id'))
      .rows,
    disciplines: (await pg.query('SELECT * FROM athlete_disciplines ORDER BY athlete_id')).rows,
    movements: (await pg.query('SELECT * FROM athlete_discipline_movements ORDER BY athlete_id'))
      .rows
  }
}

it('declares slug only on the compiled Drizzle read model', () => {
  expectTypeOf<typeof athletes.$inferSelect.slug>().toEqualTypeOf<string>()
  expectTypeOf<typeof athletes.$inferInsert>().not.toHaveProperty('slug')
  expectTypeOf<PgUpdateSetSource<typeof athletes>>().not.toHaveProperty('slug')
  expect(athletes).toHaveProperty('slug.notNull', true)
})

beforeSlugs(
  'upgrades the populated roster and preserves slugs and links through name corrections',
  { timeout },
  async ({ db, migrateTo, pg }) => {
    await addMemberships(pg)
    await pg.query(`
    INSERT INTO athletes (id, first_name, last_name, organization_id, coach_id, email, password)
    SELECT id, first_name, last_name, org, 7, id || '@example.test', 'fixture-' || id
    FROM (VALUES
      (42, 'Éva-Lou', 'D’Ávila', 11),
      (43, 'Éva-Lou', 'D’Ávila', 11),
      (57, '李', '王', 10),
      (58, '李', 'Morel', 11),
      (59, 'Nina', '王', 10),
      (60, ' --Ǻ\u0300B\u036fC!! 42-- ', 'O\u1ab0X__ßŁÆ+Ü.', 10)
    ) AS roster(id, first_name, last_name, org);
    INSERT INTO athlete_disciplines SELECT 42, id FROM disciplines WHERE code = 'powerlifting';
    INSERT INTO athlete_discipline_movements
    SELECT 42, m.discipline_id, m.id, e.id FROM discipline_movements m
    JOIN disciplines d ON m.discipline_id = d.id
    CROSS JOIN exercises e
    WHERE d.code = 'powerlifting' AND m.code = 'squat' AND e.code = 'low_bar_squat';
  `)
    const before = await readRoster(pg)
    expect(before.athletes).toHaveLength(6)
    expect(before.disciplines).toHaveLength(1)
    expect(before.movements).toHaveLength(1)
    await migrateTo('add_athlete_slug')

    const slugs = [
      'eva-lou-d-avila-42',
      'eva-lou-d-avila-43',
      'prenom-nom-57',
      'prenom-morel-58',
      'nina-nom-59',
      'abc-42-o-x-u-60'
    ]
    const migrated = await readRoster(pg)
    expect(migrated).toStrictEqual({
      ...before,
      athletes: before.athletes.map((row, index) => ({ ...row, slug: slugs[index] }))
    })

    const selected = eq(athletes.id, 42)
    for (const [change, lastName] of [
      [{ firstName: 'Ève' }, 'D’Ávila'],
      [{ lastName: 'Roy' }, 'Roy']
    ] as const) {
      await db.update(athletes).set(change).where(selected)
      for (let read = 0; read < 2; read++) {
        expect(await db.select().from(athletes).where(selected)).toMatchObject([
          { firstName: 'Ève', id: 42, lastName, slug: 'eva-lou-d-avila-42' }
        ])
      }
    }
    const corrected = await readRoster(pg)
    expect(corrected.disciplines).toStrictEqual(before.disciplines)
    expect(corrected.movements).toStrictEqual(before.movements)
    // The new organization is valid for this coach. Only the changed slug is invalid.
    await expect(
      pg.query("UPDATE athletes SET slug = 'eve-roy-42', organization_id = 10 WHERE id = 42")
    ).rejects.toMatchObject({ code: expect.stringMatching(/^[A-Z0-9]{5}$/) })
    expect(await readRoster(pg)).toStrictEqual(corrected)
  }
)

withSlugs(
  'initializes every demo row and a new athlete with a database-assigned id',
  { timeout },
  async ({ databaseUrl, db, pg }) => {
    await promisify(execFile)('pnpm', ['db:seed'], {
      env: { ...process.env, DATABASE_URL: databaseUrl, NODE_ENV: 'test', PULL_SLUG: 'main' }
    })
    expect((await pg.query("SELECT value FROM metadata WHERE key = 'seed'")).rows).toEqual([
      { value: 'main' }
    ])
    const demo = await db.select().from(athletes)
    expect(demo).toHaveLength(ATHLETES.length)
    for (const { email, firstName, lastName } of ATHLETES) {
      const row = demo.find((athlete) => athlete.email === email)
      assert.isDefined(row)
      expect(row).toMatchObject({
        firstName,
        lastName,
        slug: `${firstName.toLowerCase()}-${lastName.toLowerCase()}-${row.id}`
      })
    }

    const [teammate] = demo
    assert.isDefined(teammate)
    const [ana] = await db
      .insert(athletes)
      .values({
        coachId: teammate.coachId,
        email: 'ana@example.test',
        firstName: 'Ana 2',
        lastName: 'Martin',
        organizationId: teammate.organizationId,
        password: 'fixture'
      })
      .returning()
    assert.isDefined(ana)
    expect(ana).toMatchObject({ slug: `ana-2-martin-${ana.id}` })
    expect(await db.select().from(athletes).where(eq(athletes.id, ana.id))).toEqual([ana])
  }
)

withSlugs(
  'ignores forced inserts and rejects the whole update unless the slug is identical',
  { timeout },
  async ({ db, pg }) => {
    await addMemberships(pg)
    await pg.query(`
    INSERT INTO athletes (id, first_name, last_name, organization_id, coach_id, email, password, slug)
    VALUES
      (61, 'Léa', 'Roy', 10, 7, 'a@example.test', 'fixture', 'lea-roy-62'),
      (62, 'Léa', 'Roy', 10, 7, 'b@example.test', 'fixture', NULL),
      (DEFAULT, '李', '王', 10, 7, 'c@example.test', 'fixture', '');
    INSERT INTO athletes (id, first_name, last_name, organization_id, coach_id, email, password)
    VALUES (63, ' --Ǻ\u0300B\u036fC!! 42-- ', 'O\u1ab0X__ßŁÆ+Ü.', 10, 7, 'd@example.test', 'fixture');
  `)
    const before = await readRoster(pg)
    expect(before.athletes).toHaveLength(4)
    const auto = before.athletes.find(({ email }) => email === 'c@example.test')
    assert.isDefined(auto)
    expect(auto).toMatchObject({ slug: `prenom-nom-${auto.id}` })
    expect(before.athletes).toContainEqual(
      expect.objectContaining({ first_name: 'Léa', id: 61, slug: 'lea-roy-61' })
    )
    expect(before.athletes).toContainEqual(expect.objectContaining({ id: 62, slug: 'lea-roy-62' }))
    expect(before.athletes).toContainEqual(
      expect.objectContaining({ id: 63, slug: 'abc-42-o-x-u-63' })
    )
    for (const slug of ['lou-roy-61', '', null]) {
      await expect(
        pg.query("UPDATE athletes SET first_name = 'Lou', slug = $1 WHERE id = 61", [slug])
      ).rejects.toMatchObject({ code: expect.stringMatching(/^[A-Z0-9]{5}$/) })
      expect(await readRoster(pg)).toStrictEqual(before)
    }
    await pg.query("UPDATE athletes SET first_name = 'Lou', slug = 'lea-roy-61' WHERE id = 61")
    expect(await db.select().from(athletes).where(eq(athletes.id, 61))).toMatchObject([
      { firstName: 'Lou', slug: 'lea-roy-61' }
    ])
  }
)
