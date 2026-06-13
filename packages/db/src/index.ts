import { neon } from "@neondatabase/serverless";
import { env } from "@pèlerin-apps/env/server";
import { drizzle } from "drizzle-orm/neon-http";

// biome-ignore lint/style/noBarrelFile: Re-exports schema for convenience in db package
// biome-ignore lint/style/noNamespaceImport: Used by Drizzle adapter for schema registration
import * as schema from "./schema";

export * from "./schema";

export function createDb() {
  const sql = neon(env.DATABASE_URL);
  return drizzle(sql, { schema });
}

export const db = createDb();
