import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { TestAPI } from "vitest";
import { Client } from "pg";
interface TestDatabase {
  databaseUrl: string;
  db: NodePgDatabase;
  pg: Client;
}
type MigrateTo<Target extends string> = (pg: Client, target: Target) => Promise<void>;
interface TestApp {
  ready(): PromiseLike<unknown>;
  close(): Promise<void>;
}
interface AppTestOptions<App, Target extends string> {
  buildApp: () => Promise<App>;
  migrateTo: MigrateTo<Target>;
}
export declare function createAppTest<App extends TestApp, Target extends string>({ buildApp, migrateTo }: AppTestOptions<App, Target>): {
  at: (target: Target, prepare?: (databaseUrl: string) => Promise<void>) => TestAPI<{
    app: App;
    db: NodePgDatabase;
  }>;
};
interface DatabaseFixtures<Target extends string> extends TestDatabase {
  database: TestDatabase;
  migrateTo: (target: Target) => Promise<void>;
}
type DbTest<Target extends string> = TestAPI<DatabaseFixtures<Target>> & {
  at(target: Target): TestAPI<DatabaseFixtures<Target>>;
};
export declare function createDbTest<Target extends string>(migrateTo: MigrateTo<Target>): DbTest<Target>;
export {};