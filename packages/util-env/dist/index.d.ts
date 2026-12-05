import { ZodError, z } from "zod";
export declare enum NodeEnv {
  development = "development",
  production = "production",
  test = "test"
}
export declare const envSchema: z.ZodObject<{
  NODE_ENV: z.ZodEnum<typeof NodeEnv>;
}, z.core.$strip>;
export type Env = z.infer<typeof envSchema>;
export interface CreateEnvLoaderOptions<TEnv extends z.ZodType<Env>> {
  format: (error: ZodError) => string;
  schema: TEnv;
}
export declare function createEnvLoader<TEnv extends z.ZodType<Env>>({ format, schema }: CreateEnvLoaderOptions<TEnv>): {
  loadEnv: () => Readonly<z.infer<TEnv>>;
  resetCachedEnv: () => void;
};
export declare function parseEnv<TEnv extends z.ZodType<Env>>(schema: TEnv, env: unknown, format: (error: ZodError) => string): z.infer<TEnv>;