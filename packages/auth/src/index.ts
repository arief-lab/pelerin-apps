import { createDb } from "@pèlerin-apps/db";
// biome-ignore lint/performance/noNamespaceImport: Required by BetterAuth Drizzle adapter for schema registration
import * as schema from "@pèlerin-apps/db/schema/auth";
import { env } from "@pèlerin-apps/env/server";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

export function createAuth() {
  const db = createDb();

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "pg",

      schema,
    }),
    trustedOrigins: [
      env.CORS_ORIGIN,
      "pèlerin-apps://",
      "exp://",
      "http://localhost:8081",
    ],
    emailAndPassword: {
      enabled: true,
    },
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    plugins: [nextCookies()],
  });
}

export const auth = createAuth();
