# 20 — Driver Login + Assigned Deliveries List (PWA)

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Driver login screen and home screen in the mobile PWA showing assigned deliveries.

**oRPC contracts** (`packages/api/src/routers/deliveries.ts`):

- `deliveries.listAssigned` — driver procedure (`requireRole("driver")`). Returns deliveries assigned to the authenticated driver, ordered by status (accepted first, then assigned), then by `created_at` desc. Include: order summary (pickup address, delivery address), status, customer name.

**UI** (`apps/mobile`):

- `/login` page — mobile-optimized login: email + password. Large touch targets. Uses Better Auth `signIn.email`. No subdomain — driver's Customer is resolved from their user record.
- `/` (home) — after login, shows delivery list:
  - Each card: pickup address, delivery address, status badge (color-coded), customer name.
  - Tap → navigates to `/delivery/[id]`.
  - Empty state: "No deliveries assigned" illustration.
  - Pull-to-refresh.
  - Bottom navigation: Home, History.
- Mobile-first layout: full-width cards, large text, bottom nav.

## Acceptance criteria

- [ ] Driver logs in on `localhost:3003/login` → sees delivery list
- [ ] Delivery cards show correct addresses and status
- [ ] Empty state shown when no deliveries assigned
- [ ] Bottom navigation visible: Home, History
- [ ] Mobile-responsive layout (test at 375px width)
- [ ] Contract tests pass

## Blocked by

- 03-scaffold-mobile — need PWA app
- 05-auth-multi-tenancy-middleware — need role-based access
- 13-customer-register-login — need driver registration flow
