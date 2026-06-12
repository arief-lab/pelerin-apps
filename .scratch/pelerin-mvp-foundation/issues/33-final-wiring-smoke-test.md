# 33 — Final Wiring + Integration Smoke Test

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Wire any remaining loose connections and run an end-to-end integration smoke test covering all three apps.

**Final wiring:**

- Verify all three apps (`platform`, `customer`, `mobile`) start without errors.
- Verify `bun run dev:platform`, `bun run dev:customer`, `bun run dev:mobile` all work concurrently.
- Verify `bun run db:push` applies migrations cleanly.
- Ensure all env vars are documented (`.env.example` at root or per-app).
- Remove any remaining `todo.ts` example code, unused imports, dead files.
- Run `bun x ultracite fix` across the entire monorepo.

**Smoke test flow** (manual walkthrough):

1. Platform Admin signs up at `localhost:3002/signup` → logs in.
2. Platform Admin creates Customer "Boulangerie Dupont" with slug `boulangerie-dupont` at `/admin/customers`.
3. Customer Admin registers at `boulangerie-dupont.localhost:3001/register` → logs in → sees dashboard shell.
4. Customer Admin adds 3 inventory items, invites 1 driver.
5. Customer Admin creates a manual order, assigns the driver.
6. Driver logs in at `localhost:3003/login` → sees assigned delivery → accepts → marks picked up → captures proof photo → marks delivered.
7. Customer Admin sees order completed, revenue reflected in `/dashboard/revenue`, exports CSV.
8. Storefront at `boulangerie-dupont.localhost:3001` shows catalog with the 3 items.
9. End-Consumer places an order through the storefront → order appears in Customer dashboard.

**Contract test suite:**

- Run all contract tests: `bun test` in `packages/api`. All should pass.
- Verify contract tests cover all namespaces.

## Acceptance criteria

- [ ] All three apps start and run concurrently
- [ ] Full smoke test flow completes without errors
- [ ] All contract tests pass: `bun test`
- [ ] `bun x ultracite check` passes monorepo-wide
- [ ] `.env.example` exists with all required vars documented
- [ ] No dead code, unused imports, or example files

## Blocked by

- All preceding issues (01-32)
