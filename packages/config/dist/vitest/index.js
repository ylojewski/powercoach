import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
// src/vitest/buildConfig.ts
function buildConfig(importUrl, config) {
	const { exclude, globalSetup, include, setup } = config ?? {};
	const root = dirname(fileURLToPath(importUrl));
	const globalSetupFile = globalSetup === true ? "test/globalSetup.ts" : globalSetup || "";
	const setupFile = setup === true ? "test/setup.ts" : setup || "";
	return {
		resolve: { tsconfigPaths: true },
		root,
		test: {
			clearMocks: false,
			coverage: {
				exclude: [
					"src/**/index.{ts,tsx}",
					"src/**/*.test.{ts,tsx}",
					"src/**/*.d.ts",
					"test/**",
					...exclude ?? []
				],
				include: ["src/**/*.{ts,tsx}", ...include ?? []],
				provider: "v8",
				reporter: [
					"text",
					"json",
					"lcov"
				],
				reportsDirectory: "coverage",
				thresholds: {
					branches: 100,
					functions: 100,
					lines: 100,
					statements: 100
				}
			},
			globals: true,
			...globalSetupFile && { globalSetup: [globalSetupFile] },
			...setupFile && { setupFiles: [setupFile] }
		}
	};
}
export { buildConfig };
