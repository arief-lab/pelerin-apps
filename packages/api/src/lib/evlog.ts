import type { Log } from "evlog";
import { createError as createEvlogError } from "evlog";
import { createEvlog } from "evlog/next";
import { createInstrumentation } from "evlog/next/instrumentation/create";

// biome-ignore lint/performance/noBarrelFile: Curated re-exports from evlog for a unified API surface
export {
  defineErrorCatalog,
  type ErrorOptions,
  type ParsedError,
  parseError,
} from "evlog";

const evlog = createEvlog({ service: "pèlerin-apps-web" });
const instrumentation = createInstrumentation({ service: "pèlerin-apps-web" });

export const withEvlog: typeof evlog.withEvlog = evlog.withEvlog;
export const useLogger: typeof evlog.useLogger = evlog.useLogger;
export const log: Log = evlog.log;
export const createError: typeof createEvlogError = createEvlogError;

export const register: () => void | Promise<void> = instrumentation.register;
export const onRequestError: (
  error: { digest?: string } & Error,
  request: { path: string; method: string; headers: Record<string, string> },
  context: {
    routerKind: string;
    routePath: string;
    routeType: string;
    renderSource: string;
  }
) => void | Promise<void> = instrumentation.onRequestError;
