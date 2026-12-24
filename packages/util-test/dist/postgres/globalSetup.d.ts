import { TestProject } from "vitest/node";
declare module 'vitest' {
  interface ProvidedContext {
    adminDatabaseUrl: string;
    packageVersion: string;
  }
}
export default function globalSetup({ config, provide }: TestProject): Promise<() => Promise<void>>;