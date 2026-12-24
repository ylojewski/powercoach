import { inject } from "vitest";
// src/lib/postgres/setup.ts
delete process.env.DATABASE_URL;
process.env.npm_package_version = inject("packageVersion");
export {};

//# sourceMappingURL=setup.js.map