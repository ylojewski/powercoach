import { ZodError } from "zod";
import { vi as vi$1 } from "vitest";
import process from "node:process";
// src/lib/expects/expectCollapsed.ts
function expectCollapsed(element) {
	expect(element.getAttribute("aria-expanded")).toBe("false");
}
// src/lib/expects/expectExpanded.ts
function expectExpanded(element) {
	expect(element.getAttribute("aria-expanded")).toBe("true");
}
// src/lib/expects/expectFunction.ts
function expectFunction(fn) {
	expect(fn).toBeInstanceOf(Function);
}
// src/lib/expects/expectZodParseToThrow.ts
function expectZodParseToThrow(schema, values) {
	let zodError = new ZodError([]);
	expect(() => {
		try {
			schema.parse(values);
		} catch (error) {
			zodError = error;
			throw error;
		}
	}).toThrowError(ZodError);
	return zodError;
}
// src/lib/mocks/mockDb.ts
function mockDb() {
	const children = /* @__PURE__ */ new Map();
	const target = vi$1.fn();
	let proxy;
	const wrapRootMethod = (value) => {
		if (typeof value !== "function") return value;
		return (...args) => {
			const result = Reflect.apply(value, target, args);
			return result === target ? proxy : result;
		};
	};
	const resolveTerminalValue = () => {
		const result = Reflect.apply(target, target, []);
		return Promise.resolve(result === proxy ? void 0 : result);
	};
	proxy = new Proxy(target, {
		get(_target, prop, receiver) {
			if (prop === "then") return (onfulfilled, onrejected) => resolveTerminalValue().then(onfulfilled, onrejected);
			if (prop === "catch") return (onrejected) => resolveTerminalValue().catch(onrejected);
			if (prop === "finally") return (onfinally) => resolveTerminalValue().finally(onfinally);
			if (typeof prop === "symbol") return Reflect.get(target, prop, receiver);
			if (prop in target) {
				const value = Reflect.get(target, prop, target);
				return wrapRootMethod(value);
			}
			if (!children.has(prop)) {
				const child = vi$1.fn(() => proxy);
				child.mockName(String(prop));
				children.set(prop, child);
			}
			const child = children.get(prop);
			if (!child) throw new Error(`Missing mockDb child for property "${String(prop)}"`);
			return child;
		},
		apply(_target, thisArg, argArray) {
			return Reflect.apply(target, thisArg, argArray);
		}
	});
	target.mockImplementation(() => proxy);
	return proxy;
}
// src/lib/spies/spyOnConsole.ts
function spyOnConsole(methods) {
	methods.forEach((method) => {
		vi.spyOn(console, method).mockImplementation(() => {});
	});
}
// src/lib/spies/spyOnStdout.ts
function spyOnStdout() {
	const logs = [];
	const implementation = (chunk) => {
		logs.push(typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8"));
		return true;
	};
	return {
		json: () => JSON.parse(`[${logs.join(",")}]`),
		mock: vi.spyOn(process.stdout, "write").mockImplementation(implementation)
	};
}
// src/lib/stubs/stubEnv.ts
function stubEnv(env) {
	Object.entries(env).forEach(([key, value]) => {
		vi.stubEnv(key, value.toString());
	});
}
// src/lib/utils/appendStyle.ts
const RGB_RED = "rgb(255, 0, 0)";
const RGB_GREEN = "rgb(0, 255, 0)";
const RGB_BLUE = "rgb(0, 0, 255)";
function appendStyle(css) {
	const style = document.createElement("style");
	style.textContent = css;
	document.head.append(style);
	return style;
}
// src/lib/utils/createQueryResultRows.ts
function createQueryResultRows(rows, command = "SELECT") {
	return {
		command,
		fields: [],
		oid: 0,
		rowCount: rows.length,
		rows
	};
}
// src/lib/utils/flushAsync.ts
async function flushAsync() {
	await new Promise((resolve) => setImmediate(resolve));
	await new Promise((resolve) => setImmediate(resolve));
}
export { RGB_BLUE, RGB_GREEN, RGB_RED, appendStyle, createQueryResultRows, expectCollapsed, expectExpanded, expectFunction, expectZodParseToThrow, flushAsync, mockDb, spyOnConsole, spyOnStdout, stubEnv };

//# sourceMappingURL=index.js.map