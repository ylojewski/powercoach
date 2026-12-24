import { createRequire } from "node:module";
import { join } from "node:path";
import { PostgreSqlContainer } from "@testcontainers/postgresql";
// src/lib/postgres/globalSetup.ts
async function globalSetup({ config, provide }) {
	const { version } = createRequire(import.meta.url)(join(config.root, "package.json"));
	provide("packageVersion", version);
	const container = await new PostgreSqlContainer("postgres:16").start();
	provide("adminDatabaseUrl", container.getConnectionUri());
	return async () => {
		await container.stop();
	};
}
export { globalSetup as default };

//# sourceMappingURL=globalSetup.js.map