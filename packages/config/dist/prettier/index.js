import sortJsonPlugin from "prettier-plugin-sort-json";
// src/prettier/config.ts
const config = { overrides: [{
	files: "package.json",
	options: {
		jsonRecursiveSort: true,
		jsonSortOrder: JSON.stringify(Object.fromEntries(/* @__PURE__ */ new Map([
			[/^name$/, null],
			[/^version$/, null],
			[/^scripts/, null],
			[/^exports$/, null],
			[/^(d|devD|peerD)ependencies$/, "lexical"],
			[/^types$/, null],
			[/^style$/, null],
			[/^require$/, null],
			[/^import$/, null],
			[/.*/, "lexical"]
		]))),
		parser: "json",
		plugins: [sortJsonPlugin],
		printWidth: 100,
		tabWidth: 2
	}
}] };
export { config };
