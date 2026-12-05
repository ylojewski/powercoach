import { ZodError, ZodObject } from "zod";
import { Mock, vi } from "vitest";
import process from "node:process";
import { QueryResult, QueryResultRow } from "pg";
export declare function expectCollapsed(element: HTMLElement): void;
export declare function expectExpanded(element: HTMLElement): void;
export declare function expectFunction(fn: unknown): asserts fn is (...args: unknown[]) => unknown;
export declare function expectZodParseToThrow(schema: ZodObject, values: unknown): ZodError;
export type MockedDb = ReturnType<typeof vi.fn> & {
  [key: string]: MockedDb;
};
export declare function mockDb(): MockedDb;
type ConsoleMethod = 'assert' | 'clear' | 'count' | 'countReset' | 'debug' | 'dir' | 'dirxml' | 'error' | 'group' | 'groupCollapsed' | 'groupEnd' | 'info' | 'log' | 'profile' | 'profileEnd' | 'table' | 'time' | 'timeEnd' | 'timeLog' | 'timeStamp' | 'trace' | 'warn';
export declare function spyOnConsole(methods: ConsoleMethod[]): void;
type ProcessSTDOutWrite = typeof process.stdout.write;
export declare function spyOnStdout(): {
  json<T>(): T;
  mock: Mock<ProcessSTDOutWrite>;
};
export declare function stubEnv(env: Record<string, string | number>): void;
export declare const RGB_RED: "rgb(255, 0, 0)";
export declare const RGB_GREEN: "rgb(0, 255, 0)";
export declare const RGB_BLUE: "rgb(0, 0, 255)";
export declare function appendStyle(css: string): HTMLStyleElement;
export declare function createQueryResultRows<T extends QueryResultRow>(rows: T[], command?: string): QueryResult<T>;
export declare function flushAsync(): Promise<void>;
export {};