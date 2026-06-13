// biome-ignore lint/performance/noBarrelFile: Re-exports the shared evlog so all @/lib/evlog imports (including instrumentation.ts dynamic import) continue to work
export {
  createError,
  log,
  onRequestError,
  register,
  useLogger,
  withEvlog,
} from "@pèlerin-apps/api/lib/evlog";
