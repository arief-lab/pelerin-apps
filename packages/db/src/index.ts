import { neon } from "@neondatabase/serverless";
import { env } from "@pèlerin-apps/env/server";
import { drizzle } from "drizzle-orm/neon-http";

// biome-ignore lint/performance/noNamespaceImport: Used by Drizzle adapter for schema registration
import * as schema from "./schema";

// biome-ignore lint/performance/noBarrelFile: Re-exports schema for convenience in db package
export * from "./schema";

export function createDb() {
  const sql = neon(env.DATABASE_URL);
  return drizzle(sql, { schema });
}

export const db = createDb();
