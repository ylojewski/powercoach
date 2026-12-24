import { aroundAll, inject, test, vi } from "vitest";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";
// src/lib/postgres/createTestDatabase.ts
async function createTestDatabase(use) {
	const url = new URL(inject("adminDatabaseUrl"));
	const name = `test_${randomUUID()}`;
	await using cleanup = new AsyncDisposableStack();
	const admin = new Client({ connectionString: url.href });
	cleanup.defer(() => admin.end());
	await admin.connect();
	await admin.query(`CREATE DATABASE "${name}"`);
	cleanup.defer(async () => {
		await admin.query(`DROP DATABASE "${name}" WITH (FORCE)`);
	});
	url.pathname = `/${name}`;
	const pg = new Client({ connectionString: url.href });
	cleanup.defer(() => pg.end());
	await pg.connect();
	const { rows } = await pg.query("SELECT current_database() AS name");
	assert.equal(rows[0].name, name);
	await use({
		databaseUrl: url.href,
		db: drizzle(pg),
		pg
	});
}
// src/lib/postgres/appTest.ts
function createAppTest({ buildApp, migrateTo }) {
	let configured = false;
	function at(target, prepare) {
		if (configured) throw new Error("Declare appTest.at once per file");
		configured = true;
		let db;
		aroundAll(async (runSuite) => {
			await createTestDatabase(async (database) => {
				db = database.db;
				vi.stubEnv("DATABASE_URL", database.databaseUrl);
				await migrateTo(database.pg, target);
				await prepare?.(database.databaseUrl);
				await runSuite();
			});
		});
		return test.extend({
			app: async ({}, use) => {
				const app = await buildApp();
				try {
					await app.ready();
					await use(app);
				} finally {
					await app.close();
				}
			},
			db: async ({}, use) => {
				await use(db);
			}
		});
	}
	return { at };
}
// src/lib/postgres/dbTest.ts
function createDbTest(migrateTo) {
	function fixture(target) {
		return test.extend({
			database: [async ({}, use) => {
				await createTestDatabase(async (database) => {
					if (target !== void 0) await migrateTo(database.pg, target);
					await use(database);
				});
			}, { auto: true }],
			databaseUrl: async ({ database }, use) => {
				await use(database.databaseUrl);
			},
			db: async ({ database }, use) => {
				await use(database.db);
			},
			migrateTo: async ({ pg }, use) => {
				await use((next) => migrateTo(pg, next));
			},
			pg: async ({ database }, use) => {
				await use(database.pg);
			}
		});
	}
	return Object.assign(fixture(), { at: (target) => fixture(target) });
}
export { createAppTest, createDbTest };

//# sourceMappingURL=index.js.map