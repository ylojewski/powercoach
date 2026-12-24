import { NodePgSession, drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";
import { createEnvLoader, envSchema as envSchema$1 } from "@powercoach/util-env";
import { z } from "zod";
import assert from "node:assert/strict";
import { findPackageJSON } from "node:module";
import { dirname, join } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { PgDialect, boolean, check, customType, foreignKey, getTableConfig, index, integer, pgTable, primaryKey, real, serial, text, uniqueIndex } from "drizzle-orm/pg-core";
import { getTableColumns, sql } from "drizzle-orm";
// src/core/envSchema.ts
const envSchema = envSchema$1.extend({ DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }) });
// src/core/loadEnv.ts
const { loadEnv, resetCachedEnv } = createEnvLoader({
	format: (error) => `Invalid environment: ${error.message}`,
	schema: envSchema
});
// src/core/createClient.ts
async function createClient(options) {
	const pg = new Client({ connectionString: options?.databaseUrl ?? loadEnv().DATABASE_URL });
	try {
		await pg.connect();
	} catch (error) {
		console.error("❌ Failed to connect to database:", error);
		throw error;
	}
	return {
		db: drizzle(pg),
		pg
	};
}
// src/lib/operations/migrateWithSeeds.ts
async function appliedMigrations(pg) {
	const { rows } = await pg.query("SELECT to_regclass('drizzle.__drizzle_migrations') AS journal");
	if (!rows[0].journal) return [];
	return (await pg.query("SELECT created_at, hash FROM drizzle.__drizzle_migrations ORDER BY id")).rows;
}
async function migrateWithSeeds(pg, target, root) {
	const migrationsFolder = join(root, "migrations");
	const journal = readFileSync(join(migrationsFolder, "meta/_journal.json"), "utf8");
	const { entries } = JSON.parse(journal);
	const names = entries.map(({ tag }) => tag.replace(/^\d+_/, ""));
	const end = names.indexOf(target);
	if (end < 0) throw new Error(`Unknown database target: ${target}`);
	if (new Set(names).size !== names.length) throw new Error("Duplicate database target");
	const applied = await appliedMigrations(pg);
	if (applied.length > end + 1) throw new Error(`Cannot migrate backwards to ${target}`);
	const migrations = readMigrationFiles({ migrationsFolder });
	const dialect = new PgDialect();
	const session = new NodePgSession(pg, dialect, void 0);
	for (const [index, { tag }] of entries.slice(0, end + 1).entries()) {
		const migration = migrations[index];
		assert(migration);
		const previous = applied[index];
		if (previous) {
			if (previous.hash !== migration.hash || Number(previous.created_at) !== migration.folderMillis) throw new Error(`Migration history diverges at ${tag}`);
			continue;
		}
		await dialect.migrate([migration], session, { migrationsFolder });
		const seed = join(root, "seeds", `${tag}.ts`);
		if (existsSync(seed)) {
			const { execute } = await import(
				/* @vite-ignore */
				pathToFileURL(seed).href
);
			await execute(drizzle(pg));
		}
	}
}
// src/lib/operations/migrateTo.ts
function migrateTo(pg, target) {
	const manifest = findPackageJSON(".", import.meta.url);
	assert(manifest);
	return migrateWithSeeds(pg, target, join(dirname(manifest), "src/lib"));
}
// src/lib/operations/targets.ts
const targets = [
	"create_metadata",
	"create_roster",
	"add_organization_membership",
	"create_exercise_catalog",
	"seed_exercise_catalog",
	"add_athlete_slug"
];
// src/lib/schema/coaches.ts
const coaches = pgTable("coaches", {
	email: text("email").notNull().unique(),
	firstName: text("first_name").notNull(),
	id: serial("id").primaryKey(),
	lastName: text("last_name").notNull(),
	password: text("password").notNull()
});
// src/lib/schema/organizations.ts
const organizations = pgTable("organizations", {
	id: serial("id").primaryKey(),
	name: text("name").notNull()
});
// src/lib/schema/coachOrganizations.ts
const coachOrganizations = pgTable("coach_organizations", {
	coachId: integer("coach_id").notNull().references(() => coaches.id),
	organizationId: integer("organization_id").notNull().references(() => organizations.id)
}, (table) => [primaryKey({ columns: [table.coachId, table.organizationId] })]);
// src/lib/schema/athletes.ts
function slugColumn() {
	return text("slug").notNull();
}
function athletesTable(slug) {
	return pgTable("athletes", {
		coachId: integer("coach_id").notNull().references(() => coaches.id),
		email: text("email").notNull().unique(),
		firstName: text("first_name").notNull(),
		id: serial("id").primaryKey(),
		lastName: text("last_name").notNull(),
		organizationId: integer("organization_id").notNull().references(() => organizations.id),
		password: text("password").notNull(),
		slug
	}, (table) => [check("athletes_slug_id_check", sql`${table.slug} COLLATE "C" ~ ('^[a-z0-9]+(-[a-z0-9]+)+-' || ${table.id}::text || '$')`), foreignKey({
		columns: [table.coachId, table.organizationId],
		foreignColumns: [coachOrganizations.coachId, coachOrganizations.organizationId],
		name: "athletes_coach_organization_fk"
	})]);
}
const athletes = athletesTable(slugColumn().generatedAlwaysAs(sql`athlete_slug(first_name, last_name, id)`));
// src/lib/schema/timestamps.ts
const isoTimestamp = customType({
	dataType() {
		return "timestamp with time zone";
	},
	fromDriver(value) {
		return new Date(value).toISOString();
	}
});
const archivedAt = isoTimestamp("archived_at");
const timestamps = {
	createdAt: isoTimestamp("created_at").notNull().default(sql`now()`),
	updatedAt: isoTimestamp("updated_at").notNull().default(sql`now()`)
};
// src/lib/schema/disciplines.ts
const disciplines = pgTable("disciplines", {
	code: text("code").notNull().unique(),
	description: text("description").notNull(),
	id: serial("id").primaryKey(),
	name: text("name").notNull(),
	...timestamps
});
// src/lib/schema/athleteDisciplines.ts
const athleteDisciplines = pgTable("athlete_disciplines", {
	athleteId: integer("athlete_id").notNull().references(() => athletes.id),
	disciplineId: integer("discipline_id").notNull().references(() => disciplines.id)
}, (table) => [index("athlete_disciplines_discipline_id_idx").on(table.disciplineId), primaryKey({ columns: [table.athleteId, table.disciplineId] })]);
// src/lib/schema/disciplineMovements.ts
const disciplineMovements = pgTable("discipline_movements", {
	code: text("code").notNull(),
	description: text("description").notNull(),
	disciplineId: integer("discipline_id").notNull().references(() => disciplines.id),
	id: serial("id").primaryKey(),
	name: text("name").notNull(),
	sortOrder: integer("sort_order").notNull()
}, (table) => [
	index("discipline_movements_discipline_id_idx").on(table.disciplineId),
	uniqueIndex("discipline_movements_discipline_id_code_unique").on(table.disciplineId, table.code),
	uniqueIndex("discipline_movements_id_discipline_id_unique").on(table.id, table.disciplineId)
]);
// src/utils/enumValues.ts
function enumValues(source) {
	const [first, ...rest] = Object.values(source);
	if (first === void 0) throw new Error("Expected at least one enum value");
	return [first, ...rest];
}
// src/utils/rangeCheck.ts
const ranges = /* @__PURE__ */ new WeakMap();
function rangeCheck(name, column, bounds) {
	const range = sql`${column} >= ${bounds.minimum} AND ${column} <= ${bounds.maximum}`;
	const expression = column.notNull ? range : sql`${column} IS NULL OR (${range})`;
	ranges.set(expression, {
		bounds,
		column: column.name
	});
	return check(name, expression.inlineParams());
}
// src/utils/getColumnBounds.ts
function getColumnBounds(table) {
	const byName = /* @__PURE__ */ new Map();
	for (const { value } of getTableConfig(table).checks) {
		const range = ranges.get(value);
		if (range) byName.set(range.column, range.bounds);
	}
	const bounds = {};
	for (const [field, column] of Object.entries(getTableColumns(table))) {
		const range = byName.get(column.name);
		if (range) bounds[field] = range;
	}
	return bounds;
}
// src/lib/schema/loadingTypes.ts
const loadingTypes = pgTable("loading_types", {
	code: text("code").notNull().unique(),
	description: text("description").notNull(),
	id: serial("id").primaryKey(),
	name: text("name").notNull(),
	...timestamps
});
// src/lib/schema/patterns.ts
const patterns = pgTable("patterns", {
	code: text("code").notNull().unique(),
	description: text("description").notNull(),
	id: serial("id").primaryKey(),
	name: text("name").notNull(),
	...timestamps
});
// src/lib/schema/exercises.ts
let ExercisePublicationStatus = /* @__PURE__ */ function(ExercisePublicationStatus) {
	ExercisePublicationStatus["Draft"] = "draft";
	ExercisePublicationStatus["Published"] = "published";
	return ExercisePublicationStatus;
}({});
const EXERCISE_PUBLICATION_STATUSES = enumValues(ExercisePublicationStatus);
const exercises = pgTable("exercises", {
	archivedAt,
	bodyweightCoefficient: real("bodyweight_coefficient"),
	code: text("code").notNull().unique(),
	descriptionMarkdown: text("description_markdown"),
	id: serial("id").primaryKey(),
	imageUrl: text("image_url"),
	isSystem: boolean("is_system").notNull().default(false),
	isUnilateral: boolean("is_unilateral").notNull().default(false),
	loadingTypeId: integer("loading_type_id").references(() => loadingTypes.id),
	patternId: integer("pattern_id").references(() => patterns.id),
	publicationStatus: text("publication_status", { enum: EXERCISE_PUBLICATION_STATUSES }).notNull().default("draft"),
	shortInstructionsMarkdown: text("short_instructions_markdown"),
	subtitle: text("subtitle"),
	title: text("title").notNull(),
	videoUrl: text("video_url"),
	...timestamps
}, (table) => [
	rangeCheck("exercises_bodyweight_coefficient_range_check", table.bodyweightCoefficient, {
		maximum: 1,
		minimum: 0
	}),
	check("exercises_publication_status_check", sql`${table.publicationStatus} IN ${EXERCISE_PUBLICATION_STATUSES}`.inlineParams()),
	index("exercises_archived_at_idx").on(table.archivedAt),
	index("exercises_loading_type_id_idx").on(table.loadingTypeId),
	index("exercises_pattern_id_idx").on(table.patternId),
	index("exercises_publication_status_idx").on(table.publicationStatus)
]);
// src/lib/schema/athleteDisciplineMovements.ts
const athleteDisciplineMovements = pgTable("athlete_discipline_movements", {
	athleteId: integer("athlete_id").notNull().references(() => athletes.id),
	disciplineId: integer("discipline_id").notNull().references(() => disciplines.id),
	disciplineMovementId: integer("discipline_movement_id").notNull().references(() => disciplineMovements.id),
	exerciseId: integer("exercise_id").notNull().references(() => exercises.id)
}, (table) => [
	foreignKey({
		columns: [table.athleteId, table.disciplineId],
		foreignColumns: [athleteDisciplines.athleteId, athleteDisciplines.disciplineId],
		name: "athlete_discipline_movements_athlete_discipline_fk"
	}),
	foreignKey({
		columns: [table.disciplineMovementId, table.disciplineId],
		foreignColumns: [disciplineMovements.id, disciplineMovements.disciplineId],
		name: "athlete_discipline_movements_movement_discipline_fk"
	}),
	index("athlete_discipline_movements_exercise_id_idx").on(table.exerciseId),
	index("athlete_discipline_movements_discipline_id_idx").on(table.disciplineId),
	primaryKey({ columns: [table.athleteId, table.disciplineMovementId] })
]);
// src/lib/schema/coachSettings.ts
const coachSettings = pgTable("coach_settings", {
	coachId: integer("coach_id").notNull().references(() => coaches.id),
	defaultOrganizationId: integer("default_organization_id").notNull()
}, (table) => [foreignKey({
	columns: [table.coachId, table.defaultOrganizationId],
	foreignColumns: [coachOrganizations.coachId, coachOrganizations.organizationId],
	name: "coach_settings_default_organization_fk"
}), primaryKey({ columns: [table.coachId] })]);
// src/lib/schema/muscleRoles.ts
const muscleRoles = pgTable("muscle_roles", {
	code: text("code").notNull().unique(),
	description: text("description").notNull(),
	id: serial("id").primaryKey(),
	name: text("name").notNull(),
	...timestamps
});
// src/lib/schema/muscles.ts
let MuscleChain = /* @__PURE__ */ function(MuscleChain) {
	MuscleChain["Anterior"] = "anterior";
	MuscleChain["Posterior"] = "posterior";
	return MuscleChain;
}({});
const MUSCLE_CHAINS = enumValues(MuscleChain);
const muscles = pgTable("muscles", {
	chain: text("chain", { enum: MUSCLE_CHAINS }),
	code: text("code").notNull().unique(),
	commonName: text("common_name"),
	description: text("description").notNull(),
	id: serial("id").primaryKey(),
	name: text("name").notNull(),
	parentMuscleId: integer("parent_muscle_id"),
	...timestamps
}, (table) => [
	check("muscles_chain_check", sql`${table.chain} IS NULL OR ${table.chain} IN ${MUSCLE_CHAINS}`.inlineParams()),
	foreignKey({
		columns: [table.parentMuscleId],
		foreignColumns: [table.id],
		name: "muscles_parent_muscle_id_fk"
	}),
	index("muscles_parent_muscle_id_idx").on(table.parentMuscleId)
]);
// src/lib/schema/exerciseMuscles.ts
const exerciseMuscles = pgTable("exercise_muscles", {
	exerciseId: integer("exercise_id").notNull().references(() => exercises.id),
	muscleId: integer("muscle_id").notNull().references(() => muscles.id),
	muscleRoleId: integer("muscle_role_id").notNull().references(() => muscleRoles.id),
	weightPercentage: real("weight_percentage").notNull()
}, (table) => [
	rangeCheck("exercise_muscles_weight_percentage_range_check", table.weightPercentage, {
		maximum: 100,
		minimum: 0
	}),
	index("exercise_muscles_muscle_id_muscle_role_id_idx").on(table.muscleId, table.muscleRoleId),
	primaryKey({ columns: [table.exerciseId, table.muscleId] })
]);
// src/lib/schema/exerciseRoles.ts
const exerciseRoles = pgTable("exercise_roles", {
	code: text("code").notNull().unique(),
	description: text("description").notNull(),
	id: serial("id").primaryKey(),
	name: text("name").notNull(),
	...timestamps
});
// src/lib/schema/exerciseRelationships.ts
const exerciseRelationships = pgTable("exercise_relationships", {
	defaultTransferCoefficient: real("default_transfer_coefficient").notNull(),
	disciplineId: integer("discipline_id").notNull().references(() => disciplines.id),
	id: serial("id").primaryKey(),
	roleId: integer("role_id").notNull().references(() => exerciseRoles.id),
	sourceExerciseId: integer("source_exercise_id").notNull().references(() => exercises.id),
	targetDisciplineMovementId: integer("target_discipline_movement_id").notNull().references(() => disciplineMovements.id),
	...timestamps
}, (table) => [
	rangeCheck("exercise_relationships_default_transfer_coefficient_range_check", table.defaultTransferCoefficient, {
		maximum: 1,
		minimum: 0
	}),
	index("exercise_relationships_discipline_source_idx").on(table.disciplineId, table.sourceExerciseId),
	index("exercise_relationships_target_role_transfer_idx").on(table.disciplineId, table.targetDisciplineMovementId, table.roleId, table.defaultTransferCoefficient),
	foreignKey({
		columns: [table.targetDisciplineMovementId, table.disciplineId],
		foreignColumns: [disciplineMovements.id, disciplineMovements.disciplineId],
		name: "exercise_relationships_target_discipline_movement_discipline_fk"
	}),
	index("exercise_relationships_role_id_idx").on(table.roleId),
	index("exercise_relationships_source_exercise_id_idx").on(table.sourceExerciseId),
	index("exercise_relationships_target_discipline_movement_id_idx").on(table.targetDisciplineMovementId),
	uniqueIndex("exercise_relationships_discipline_source_target_unique").on(table.disciplineId, table.sourceExerciseId, table.targetDisciplineMovementId)
]);
// src/lib/schema/metadata.ts
const metadata = pgTable("metadata", {
	id: serial("id").primaryKey(),
	key: text("key").notNull(),
	value: text("value").notNull()
});
export { ExercisePublicationStatus, MuscleChain, archivedAt, athleteDisciplineMovements, athleteDisciplines, athletes, coachOrganizations, coachSettings, coaches, createClient, disciplineMovements, disciplines, enumValues, envSchema, exerciseMuscles, exerciseRelationships, exerciseRoles, exercises, getColumnBounds, loadEnv, loadingTypes, metadata, migrateTo, migrateWithSeeds, muscleRoles, muscles, organizations, patterns, rangeCheck, resetCachedEnv, targets, timestamps };

//# sourceMappingURL=index.js.map