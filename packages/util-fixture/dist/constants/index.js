// src/lib/constants/catalog.ts
const LOW_BAR_SQUAT = {
	archivedAt: null,
	code: "low_bar_squat",
	isSystem: true,
	isUnilateral: false,
	publicationStatus: "published",
	title: "Low bar squat"
};
const LOW_BAR_SQUAT_ROW = {
	...LOW_BAR_SQUAT,
	bodyweightCoefficient: null,
	createdAt: "2024-01-01T00:00:00.000Z",
	descriptionMarkdown: null,
	id: 1,
	imageUrl: null,
	loadingTypeId: 1,
	patternId: 1,
	shortInstructionsMarkdown: null,
	subtitle: null,
	updatedAt: "2024-01-01T00:00:00.000Z",
	videoUrl: null
};
const REFERENCE_COLLECTIONS = [
	"disciplines",
	"disciplineMovements",
	"exerciseMuscles",
	"exerciseRelationships",
	"exerciseRoles",
	"exercises",
	"loadingTypes",
	"muscleRoles",
	"muscles",
	"patterns"
];
// src/lib/constants/demo.ts
const DEMO_PASSWORD = "powercoach-demo";
const COACH = {
	email: "astra.quill@example.test",
	firstName: "Astra",
	lastName: "Quill"
};
const COACH_ROW = {
	...COACH,
	password: DEMO_PASSWORD
};
const DEFAULT_ORGANIZATION = { name: "Orbit Foundry" };
const SECONDARY_ORGANIZATION = { name: "Nova Athletics" };
const ORGANIZATIONS = [DEFAULT_ORGANIZATION, SECONDARY_ORGANIZATION];
const PRIMARY_ATHLETE = {
	email: "kiro.flux@example.test",
	firstName: "Kiro",
	lastName: "Flux"
};
const PRIMARY_ATHLETE_ROW = {
	...PRIMARY_ATHLETE,
	password: DEMO_PASSWORD
};
const SECONDARY_ATHLETE = {
	email: "nexa.vale@example.test",
	firstName: "Nexa",
	lastName: "Vale"
};
const SECONDARY_ATHLETE_ROW = {
	...SECONDARY_ATHLETE,
	password: DEMO_PASSWORD
};
const TERTIARY_ATHLETE = {
	email: "tomo.pixel@example.test",
	firstName: "Tomo",
	lastName: "Pixel"
};
const TERTIARY_ATHLETE_ROW = {
	...TERTIARY_ATHLETE,
	password: DEMO_PASSWORD
};
const DEFAULT_ORGANIZATION_ATHLETES = [PRIMARY_ATHLETE, SECONDARY_ATHLETE];
const ATHLETES = [...DEFAULT_ORGANIZATION_ATHLETES, TERTIARY_ATHLETE];
const ATHLETE_ROWS = [
	PRIMARY_ATHLETE_ROW,
	SECONDARY_ATHLETE_ROW,
	TERTIARY_ATHLETE_ROW
];
const DEFAULT_ORGANIZATION_ID = 1;
const SECONDARY_ORGANIZATION_ID = 2;
const COACH_ID = 10;
const PRIMARY_ATHLETE_ID = 11;
const SECONDARY_ATHLETE_ID = 12;
const TERTIARY_ATHLETE_ID = 13;
const COACH_RESPONSE = {
	...COACH,
	id: 10
};
const DEFAULT_ORGANIZATION_RESPONSE = {
	...DEFAULT_ORGANIZATION,
	id: 1
};
const SECONDARY_ORGANIZATION_RESPONSE = {
	...SECONDARY_ORGANIZATION,
	id: 2
};
const PRIMARY_ATHLETE_RESPONSE = {
	...PRIMARY_ATHLETE,
	id: 11,
	organizationId: 1
};
const SECONDARY_ATHLETE_RESPONSE = {
	...SECONDARY_ATHLETE,
	id: 12,
	organizationId: 1
};
const TERTIARY_ATHLETE_RESPONSE = {
	...TERTIARY_ATHLETE,
	id: 13,
	organizationId: 2
};
const SETTINGS_RESPONSE = { defaultOrganizationId: 1 };
const ROSTER_RESPONSE = {
	athletes: [PRIMARY_ATHLETE_RESPONSE, SECONDARY_ATHLETE_RESPONSE],
	coach: COACH_RESPONSE,
	organizations: [DEFAULT_ORGANIZATION_RESPONSE, SECONDARY_ORGANIZATION_RESPONSE]
};
const SECONDARY_ORGANIZATION_ROSTER_RESPONSE = {
	athletes: [TERTIARY_ATHLETE_RESPONSE],
	coach: COACH_RESPONSE,
	organizations: [DEFAULT_ORGANIZATION_RESPONSE, SECONDARY_ORGANIZATION_RESPONSE]
};
const MISSING_SETTINGS_COACH = {
	email: "missing.settings@example.test",
	firstName: "Missing",
	lastName: "Settings",
	password: DEMO_PASSWORD
};
const NO_ORGANIZATIONS_COACH = {
	email: "no.organizations@example.test",
	firstName: "No",
	lastName: "Organizations",
	password: DEMO_PASSWORD
};
const EMPTY_ORGANIZATION = { name: "Empty Athletics" };
// src/lib/constants/env.ts
const NEON_DATABASE_URL = "postgresql://user:password@region.neon.tech/neondb?sslmode=require";
const POOLED_NEON_DATABASE_URL = "postgresql://user:password@pooler.region.neon.tech/neondb?sslmode=require&channel_binding=require";
const TEST_DATABASE_URL = "postgres://test:test@localhost:55000/test_00000000-0000-4000-0000-000000000000";
const LOCAL_DATABASE_URL = "postgres://postgres:postgres@localhost:5432/powercoach_dev";
const INVALID_DATABASE_URL = "invalid";
const INVALID_DATABASE_URL_PROTOCOL = "postgr://postgres:postgres@localhost:5432/powercoach_dev";
const UNKNOWN_DATABASE_URL_PROTOCOL = "postgre://user:password@pooler.region.neon.tech/neondb?sslmode=require&channel_binding=require";
const PUBLIC_HOST = "0.0.0.0";
const LOCAL_HOST = "localhost";
const INVALID_HOST = "256.256.256.256";
const LOG_LEVEL_INFO = "info";
const LOG_LEVEL_DEBUG = "debug";
const INVALID_LOG_LEVEL = "invalid";
const DEFAULT_PORT = 8080;
const TOO_BIG_PORT = 7e4;
const INVALID_NODE_ENV = "invalid";
export { ATHLETES, ATHLETE_ROWS, COACH, COACH_ID, COACH_RESPONSE, COACH_ROW, DEFAULT_ORGANIZATION, DEFAULT_ORGANIZATION_ATHLETES, DEFAULT_ORGANIZATION_ID, DEFAULT_ORGANIZATION_RESPONSE, DEFAULT_PORT, DEMO_PASSWORD, EMPTY_ORGANIZATION, INVALID_DATABASE_URL, INVALID_DATABASE_URL_PROTOCOL, INVALID_HOST, INVALID_LOG_LEVEL, INVALID_NODE_ENV, LOCAL_DATABASE_URL, LOCAL_HOST, LOG_LEVEL_DEBUG, LOG_LEVEL_INFO, LOW_BAR_SQUAT, LOW_BAR_SQUAT_ROW, MISSING_SETTINGS_COACH, NEON_DATABASE_URL, NO_ORGANIZATIONS_COACH, ORGANIZATIONS, POOLED_NEON_DATABASE_URL, PRIMARY_ATHLETE, PRIMARY_ATHLETE_ID, PRIMARY_ATHLETE_RESPONSE, PRIMARY_ATHLETE_ROW, PUBLIC_HOST, REFERENCE_COLLECTIONS, ROSTER_RESPONSE, SECONDARY_ATHLETE, SECONDARY_ATHLETE_ID, SECONDARY_ATHLETE_RESPONSE, SECONDARY_ATHLETE_ROW, SECONDARY_ORGANIZATION, SECONDARY_ORGANIZATION_ID, SECONDARY_ORGANIZATION_RESPONSE, SECONDARY_ORGANIZATION_ROSTER_RESPONSE, SETTINGS_RESPONSE, TERTIARY_ATHLETE, TERTIARY_ATHLETE_ID, TERTIARY_ATHLETE_RESPONSE, TERTIARY_ATHLETE_ROW, TEST_DATABASE_URL, TOO_BIG_PORT, UNKNOWN_DATABASE_URL_PROTOCOL };

//# sourceMappingURL=index.js.map