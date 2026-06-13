import type { Log } from "evlog";
import { createEvlog } from "evlog/next";
import { createInstrumentation } from "evlog/next/instrumentation/create";

const evlog = createEvlog({ service: "pèlerin-apps-web" });
const instrumentation = createInstrumentation({ service: "pèlerin-apps-web" });

export const withEvlog: typeof evlog.withEvlog = evlog.withEvlog;
export const useLogger: typeof evlog.useLogger = evlog.useLogger;
export const log: Log = evlog.log;
export const createError: typeof evlog.createError = evlog.createError;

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
