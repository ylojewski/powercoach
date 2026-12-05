import { config } from "dotenv";
import { z } from "zod";
// src/types/types.ts
let NodeEnv = /* @__PURE__ */ function(NodeEnv) {
	NodeEnv["development"] = "development";
	NodeEnv["production"] = "production";
	NodeEnv["test"] = "test";
	return NodeEnv;
}({});
// src/core/parseEnv.ts
function parseEnv(schema, env, format) {
	const result = schema.safeParse(env);
	if (!result.success) throw new Error(format(result.error));
	return result.data;
}
// src/core/createEnvLoader.ts
function createEnvLoader({ format, schema }) {
	let cachedEnv;
	const initialNodeEnv = process.env.NODE_ENV;
	function loadEnv() {
		if (cachedEnv) return cachedEnv;
		config({ quiet: true });
		cachedEnv = Object.freeze(parseEnv(schema, process.env, format));
		return cachedEnv;
	}
	function resetCachedEnv() {
		if (initialNodeEnv !== "production") cachedEnv = void 0;
	}
	return {
		loadEnv,
		resetCachedEnv
	};
}
// src/core/envSchema.ts
const envSchema = z.object({ NODE_ENV: z.enum(NodeEnv) });
export { NodeEnv, createEnvLoader, envSchema, parseEnv };

//# sourceMappingURL=index.js.map