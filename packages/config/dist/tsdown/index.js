// src/tsdown/index.ts
const config = {
	deps: { neverBundle: true },
	dts: true,
	entry: "src/index.ts",
	fixedExtension: false,
	format: "esm",
	sourcemap: true,
	target: "node26",
	tsconfig: "tsconfig.src.json"
};
export { config };
