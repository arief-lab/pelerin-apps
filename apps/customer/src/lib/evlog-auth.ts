import { auth } from "@pèlerin-apps/auth";
import {
  type BetterAuthInstance,
  createAuthMiddleware,
} from "evlog/better-auth";

import { useLogger } from "@/lib/evlog";

const identifyUser = createAuthMiddleware(auth as BetterAuthInstance, {
  exclude: ["/api/auth/**"],
  maskEmail: true,
});

export async function identifyEvlogUser(request: Request) {
  // biome-ignore lint/correctness/useHookAtTopLevel: evlog's useLogger uses AsyncLocalStorage, not React hooks
  const log = useLogger();
  await identifyUser(log, request.headers, new URL(request.url).pathname);
}
