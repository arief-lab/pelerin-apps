# 01 — Rename `apps/web` → `apps/customer`, delete `apps/native`, update refs

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`
ADR: `docs/adr/0001-pwa-over-react-native.md`, `docs/adr/0002-monorepo-surface-architecture.md`

## What to build

Rename the existing Next.js app from `apps/web` to `apps/customer` and delete the Expo/React Native app. Update all workspace references, import paths, package names, and scripts.

**Actions:**

- Rename `apps/web/` directory to `apps/customer/`.
- In `apps/customer/package.json`: change `"name": "web"` to `"name": "customer"`.
- In root `package.json` scripts: rename `dev:web` → `dev:customer`.
- Delete `apps/native/` directory and all its files.
- Remove `apps/native` from root `package.json` → `workspaces.packages` (or remove any native-specific reference).
- In `packages/env`: remove `./native` from `exports`, delete `src/native.ts`, remove the `"native"` key from catalog if present.
- In `turbo.json`: if any native-specific or web-specific task entries exist, update names to `customer`.
- Search all files for `apps/web` and `apps/native` references, update to `apps/customer` or remove.
- Run `bun install` and `bun x ultracite fix`.

## Acceptance criteria

- [ ] `apps/customer` exists, `bun run dev:customer` starts on port 3001
- [ ] `apps/native` is fully deleted, no broken imports
- [ ] `packages/env` no longer exposes `./native`
- [ ] `bun install` succeeds
- [ ] `bun x ultracite check` passes

## Blocked by

None — can start immediately.
