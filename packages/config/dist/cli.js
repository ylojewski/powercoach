#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import process from "node:process";
// scripts/cli.ts
const result = spawnSync("pnpm", [
	"--dir",
	resolve(import.meta.dirname, ".."),
	"run",
	...process.argv.slice(2)
], {
	env: {
		...process.env,
		POWERCOACH_CONFIG_CWD: process.cwd()
	},
	stdio: "inherit"
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
export {};
