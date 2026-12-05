// src/commitlint/config.ts
const config = {
	extends: ["@commitlint/config-conventional"],
	rules: { "subject-empty": [2, "never"] }
};
export { config };
