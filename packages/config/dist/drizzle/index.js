// src/drizzle/buildConfig.ts
function buildConfig({ databaseUrl }) {
	return {
		dbCredentials: { url: databaseUrl },
		dialect: "postgresql",
		out: "./src/lib/migrations",
		schema: "./src/lib/schema"
	};
}
export { buildConfig };
