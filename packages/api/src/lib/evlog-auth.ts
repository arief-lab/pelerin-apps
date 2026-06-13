import { auth } from "@pèlerin-apps/auth";
import {
  type BetterAuthInstance,
  createAuthMiddleware,
} from "evlog/better-auth";

import { useLogger as getLogger } from "./evlog";

const identifyUser = createAuthMiddleware(auth as BetterAuthInstance, {
  exclude: ["/api/auth/**"],
  maskEmail: true,
});

export async function identifyEvlogUser(request: Request) {
  const log = getLogger();
  await identifyUser(log, request.headers, new URL(request.url).pathname);
}
