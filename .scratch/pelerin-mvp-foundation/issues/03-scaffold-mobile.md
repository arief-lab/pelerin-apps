# 03 — Scaffold `apps/mobile` (Next.js PWA)

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Create `apps/mobile` as a fresh Next.js 16 app configured as a Progressive Web App for drivers. Same conventions as `apps/customer` plus PWA setup.

**Actions:**

- Create directory and all standard Next.js files matching `apps/customer` conventions.
- `package.json` — name `"mobile"`, `"private": true`, `"type": "module"`. Same dependencies as platform plus PWA tooling. Port 3003.
- `tsconfig.json` — extends `@pèlerin-apps/config`.
- `next.config.ts` — standard config.
- `postcss.config.mjs` — Tailwind v4.
- App Router layout with `@pèlerin-apps/ui/globals.css`.
- `public/manifest.json` — PWA manifest: app name "Pèlerin Driver", icons (placeholder), `display: standalone`, `theme_color`.
- Service worker registration — use `next-pwa` or Next.js built-in approach. Register in layout or root component.
- Install prompt logic — listen for `beforeinstallprompt` event, show a button.
- Root `package.json`: add `"dev:mobile": "turbo -F mobile dev"`.
- Run `bun install`.

## Acceptance criteria

- [ ] `bun run dev:mobile` starts dev server on port 3003
- [ ] `manifest.json` served at `/manifest.json`
- [ ] Service worker registered (verify in DevTools → Application → Service Workers)
- [ ] PWA install prompt shown on first visit (or button to trigger)
- [ ] `bun x ultracite check` passes

## Blocked by

- 01-rename-delete-apps — repo should be clean before adding new apps
