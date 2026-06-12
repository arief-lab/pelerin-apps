# 02 — Scaffold `apps/platform` (fresh Next.js)

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Create `apps/platform` as a fresh Next.js 16 app using the project's established conventions (Bun, Turborepo, catalog protocol, TypeScript 6, Tailwind v4, shadcn/ui via `@pèlerin-apps/ui`).

**Actions:**

- Create the directory and all standard files matching the `apps/customer` conventions:
  - `package.json` — name `"platform"`, `"private": true`, `"type": "module"`. Dependencies: `next`, `react`, `react-dom`, `@pèlerin-apps/ui`, `@pèlerin-apps/api`, `@pèlerin-apps/auth`, `@pèlerin-apps/env`, `@orpc/client`, `@orpc/server`, `@orpc/tanstack-query`, `@tanstack/react-query`, `@tanstack/react-form`, `better-auth`, `sonner`, `lucide-react`, `zod`. All using `catalog:` or `workspace:*` protocol.
  - `tsconfig.json` — extends `@pèlerin-apps/config`.
  - `next.config.ts` — standard Next.js 16 config.
  - `postcss.config.mjs` — Tailwind v4, import from `@pèlerin-apps/ui/postcss.config`.
  - App Router layout with `@pèlerin-apps/ui/globals.css`.
  - Port 3002 in the `dev` script.
- Root `package.json`: add `"dev:platform": "turbo -F platform dev"` script.
- Run `bun install`.

## Acceptance criteria

- [ ] `apps/platform` has standard Next.js structure
- [ ] `bun run dev:platform` starts dev server on port 3002 showing a placeholder page
- [ ] Tailwind CSS works (verify classes render in the placeholder)
- [ ] `bun install` succeeds
- [ ] `bun x ultracite check` passes

## Blocked by

- 01-rename-delete-apps — repo should be clean before adding new apps
