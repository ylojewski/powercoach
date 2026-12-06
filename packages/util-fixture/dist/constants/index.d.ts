export declare const LOW_BAR_SQUAT: {
  readonly archivedAt: null;
  readonly code: "low_bar_squat";
  readonly isSystem: true;
  readonly isUnilateral: false;
  readonly publicationStatus: "published";
  readonly title: "Low bar squat";
};
export declare const LOW_BAR_SQUAT_ROW: {
  readonly bodyweightCoefficient: null;
  readonly createdAt: "2024-01-01T00:00:00.000Z";
  readonly descriptionMarkdown: null;
  readonly id: 1;
  readonly imageUrl: null;
  readonly loadingTypeId: 1;
  readonly patternId: 1;
  readonly shortInstructionsMarkdown: null;
  readonly subtitle: null;
  readonly updatedAt: "2024-01-01T00:00:00.000Z";
  readonly videoUrl: null;
  readonly archivedAt: null;
  readonly code: "low_bar_squat";
  readonly isSystem: true;
  readonly isUnilateral: false;
  readonly publicationStatus: "published";
  readonly title: "Low bar squat";
};
export declare const REFERENCE_COLLECTIONS: readonly ["disciplines", "disciplineMovements", "exerciseMuscles", "exerciseRelationships", "exerciseRoles", "exercises", "loadingTypes", "muscleRoles", "muscles", "patterns"];
export declare const DEMO_PASSWORD: "powercoach-demo";
export declare const COACH: {
  readonly email: "astra.quill@example.test";
  readonly firstName: "Astra";
  readonly lastName: "Quill";
};
export declare const COACH_ROW: {
  readonly password: "powercoach-demo";
  readonly email: "astra.quill@example.test";
  readonly firstName: "Astra";
  readonly lastName: "Quill";
};
export declare const DEFAULT_ORGANIZATION: {
  readonly name: "Orbit Foundry";
};
export declare const SECONDARY_ORGANIZATION: {
  readonly name: "Nova Athletics";
};
export declare const ORGANIZATIONS: readonly [{
  readonly name: "Orbit Foundry";
}, {
  readonly name: "Nova Athletics";
}];
export declare const PRIMARY_ATHLETE: {
  readonly email: "kiro.flux@example.test";
  readonly firstName: "Kiro";
  readonly lastName: "Flux";
};
export declare const PRIMARY_ATHLETE_ROW: {
  readonly password: "powercoach-demo";
  readonly email: "kiro.flux@example.test";
  readonly firstName: "Kiro";
  readonly lastName: "Flux";
};
export declare const SECONDARY_ATHLETE: {
  readonly email: "nexa.vale@example.test";
  readonly firstName: "Nexa";
  readonly lastName: "Vale";
};
export declare const SECONDARY_ATHLETE_ROW: {
  readonly password: "powercoach-demo";
  readonly email: "nexa.vale@example.test";
  readonly firstName: "Nexa";
  readonly lastName: "Vale";
};
export declare const TERTIARY_ATHLETE: {
  readonly email: "tomo.pixel@example.test";
  readonly firstName: "Tomo";
  readonly lastName: "Pixel";
};
export declare const TERTIARY_ATHLETE_ROW: {
  readonly password: "powercoach-demo";
  readonly email: "tomo.pixel@example.test";
  readonly firstName: "Tomo";
  readonly lastName: "Pixel";
};
export declare const DEFAULT_ORGANIZATION_ATHLETES: readonly [{
  readonly email: "kiro.flux@example.test";
  readonly firstName: "Kiro";
  readonly lastName: "Flux";
}, {
  readonly email: "nexa.vale@example.test";
  readonly firstName: "Nexa";
  readonly lastName: "Vale";
}];
export declare const ATHLETES: readonly [{
  readonly email: "kiro.flux@example.test";
  readonly firstName: "Kiro";
  readonly lastName: "Flux";
}, {
  readonly email: "nexa.vale@example.test";
  readonly firstName: "Nexa";
  readonly lastName: "Vale";
}, {
  readonly email: "tomo.pixel@example.test";
  readonly firstName: "Tomo";
  readonly lastName: "Pixel";
}];
export declare const ATHLETE_ROWS: readonly [{
  readonly password: "powercoach-demo";
  readonly email: "kiro.flux@example.test";
  readonly firstName: "Kiro";
  readonly lastName: "Flux";
}, {
  readonly password: "powercoach-demo";
  readonly email: "nexa.vale@example.test";
  readonly firstName: "Nexa";
  readonly lastName: "Vale";
}, {
  readonly password: "powercoach-demo";
  readonly email: "tomo.pixel@example.test";
  readonly firstName: "Tomo";
  readonly lastName: "Pixel";
}];
export declare const DEFAULT_ORGANIZATION_ID: 1;
export declare const SECONDARY_ORGANIZATION_ID: 2;
export declare const COACH_ID: 10;
export declare const PRIMARY_ATHLETE_ID: 11;
export declare const SECONDARY_ATHLETE_ID: 12;
export declare const TERTIARY_ATHLETE_ID: 13;
export declare const COACH_RESPONSE: {
  readonly id: 10;
  readonly email: "astra.quill@example.test";
  readonly firstName: "Astra";
  readonly lastName: "Quill";
};
export declare const DEFAULT_ORGANIZATION_RESPONSE: {
  readonly id: 1;
  readonly name: "Orbit Foundry";
};
export declare const SECONDARY_ORGANIZATION_RESPONSE: {
  readonly id: 2;
  readonly name: "Nova Athletics";
};
export declare const PRIMARY_ATHLETE_RESPONSE: {
  readonly id: 11;
  readonly organizationId: 1;
  readonly email: "kiro.flux@example.test";
  readonly firstName: "Kiro";
  readonly lastName: "Flux";
};
export declare const SECONDARY_ATHLETE_RESPONSE: {
  readonly id: 12;
  readonly organizationId: 1;
  readonly email: "nexa.vale@example.test";
  readonly firstName: "Nexa";
  readonly lastName: "Vale";
};
export declare const TERTIARY_ATHLETE_RESPONSE: {
  readonly id: 13;
  readonly organizationId: 2;
  readonly email: "tomo.pixel@example.test";
  readonly firstName: "Tomo";
  readonly lastName: "Pixel";
};
export declare const SETTINGS_RESPONSE: {
  readonly defaultOrganizationId: 1;
};
export declare const ROSTER_RESPONSE: {
  readonly athletes: readonly [{
    readonly id: 11;
    readonly organizationId: 1;
    readonly email: "kiro.flux@example.test";
    readonly firstName: "Kiro";
    readonly lastName: "Flux";
  }, {
    readonly id: 12;
    readonly organizationId: 1;
    readonly email: "nexa.vale@example.test";
    readonly firstName: "Nexa";
    readonly lastName: "Vale";
  }];
  readonly coach: {
    readonly id: 10;
    readonly email: "astra.quill@example.test";
    readonly firstName: "Astra";
    readonly lastName: "Quill";
  };
  readonly organizations: readonly [{
    readonly id: 1;
    readonly name: "Orbit Foundry";
  }, {
    readonly id: 2;
    readonly name: "Nova Athletics";
  }];
};
export declare const SECONDARY_ORGANIZATION_ROSTER_RESPONSE: {
  readonly athletes: readonly [{
    readonly id: 13;
    readonly organizationId: 2;
    readonly email: "tomo.pixel@example.test";
    readonly firstName: "Tomo";
    readonly lastName: "Pixel";
  }];
  readonly coach: {
    readonly id: 10;
    readonly email: "astra.quill@example.test";
    readonly firstName: "Astra";
    readonly lastName: "Quill";
  };
  readonly organizations: readonly [{
    readonly id: 1;
    readonly name: "Orbit Foundry";
  }, {
    readonly id: 2;
    readonly name: "Nova Athletics";
  }];
};
export declare const MISSING_SETTINGS_COACH: {
  readonly email: "missing.settings@example.test";
  readonly firstName: "Missing";
  readonly lastName: "Settings";
  readonly password: "powercoach-demo";
};
export declare const NO_ORGANIZATIONS_COACH: {
  readonly email: "no.organizations@example.test";
  readonly firstName: "No";
  readonly lastName: "Organizations";
  readonly password: "powercoach-demo";
};
export declare const EMPTY_ORGANIZATION: {
  readonly name: "Empty Athletics";
};
export declare const NEON_DATABASE_URL: "postgresql://user:password@region.neon.tech/neondb?sslmode=require";
export declare const POOLED_NEON_DATABASE_URL: "postgresql://user:password@pooler.region.neon.tech/neondb?sslmode=require&channel_binding=require";
export declare const TEST_DATABASE_URL: "postgres://test:test@localhost:55000/test_00000000-0000-4000-0000-000000000000";
export declare const LOCAL_DATABASE_URL: "postgres://postgres:postgres@localhost:5432/powercoach_dev";
export declare const INVALID_DATABASE_URL: "invalid";
export declare const INVALID_DATABASE_URL_PROTOCOL: "postgr://postgres:postgres@localhost:5432/powercoach_dev";
export declare const UNKNOWN_DATABASE_URL_PROTOCOL: "postgre://user:password@pooler.region.neon.tech/neondb?sslmode=require&channel_binding=require";
export declare const PUBLIC_HOST: "0.0.0.0";
export declare const LOCAL_HOST: "localhost";
export declare const INVALID_HOST: "256.256.256.256";
export declare const LOG_LEVEL_INFO: "info";
export declare const LOG_LEVEL_DEBUG: "debug";
export declare const INVALID_LOG_LEVEL: "invalid";
export declare const DEFAULT_PORT: 8080;
export declare const TOO_BIG_PORT: 70000;
export declare const INVALID_NODE_ENV: "invalid";