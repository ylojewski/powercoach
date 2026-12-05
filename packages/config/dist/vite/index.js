import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, esmExternalRequirePlugin, loadEnv } from "vite";
import dts from "vite-plugin-dts";
import { buildConfig as buildConfig$1 } from "../vitest/index.js";
// src/vite/buildConfig.ts
function buildConfig(importUrl, config) {
	return defineConfig(({ mode }) => {
		const { api, lib, ngrok, plugins } = config ?? {};
		const importPath = fileURLToPath(importUrl);
		const importDir = dirname(importPath);
		const apiTarget = api === true ? loadEnv(mode, importDir).VITE_API_BASE_URL ?? "" : api || "";
		const libFile = lib === true ? "src/index.ts" : lib || "";
		const vitestConfig = buildConfig$1(importUrl, config);
		const apiProxy = { ...api && { "/api": {
			changeOrigin: true,
			rewrite: (path) => path.replace(/^\/api/, ""),
			secure: false,
			target: apiTarget
		} } };
		return {
			...vitestConfig,
			build: {
				...lib && {
					lib: {
						entry: resolve(importDir, libFile),
						fileName: "index",
						formats: ["es"]
					},
					rolldownOptions: { plugins: [esmExternalRequirePlugin({ external: ["react"] })] }
				},
				outDir: "dist",
				sourcemap: true,
				target: [
					"chrome107",
					"edge107",
					"firefox104",
					"safari16"
				]
			},
			plugins: [
				...plugins ?? [],
				react(),
				lib ? dts({
					rollupTypes: true,
					tsconfigPath: "./tsconfig.src.json"
				}) : null
			],
			preview: {
				port: 4173,
				proxy: { ...apiProxy },
				strictPort: true
			},
			server: {
				...ngrok && { allowedHosts: [`${ngrok}.ngrok-free.app`] },
				host: "localhost",
				port: 3e3,
				proxy: { ...apiProxy },
				strictPort: true
			},
			test: {
				...vitestConfig.test,
				environment: "jsdom"
			}
		};
	});
}
export { buildConfig };
