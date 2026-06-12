# 14 — Customer Dashboard Shell

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

The Customer dashboard shell — sidebar navigation, branding, and an overview page with summary cards.

**Implementation (`apps/customer`):**

- `/dashboard/layout.tsx` — sidebar layout:
  - Sidebar items: Overview, Orders, Inventory, Drivers, Storefront, Revenue. Each links to `/dashboard/{section}`.
  - Top bar: Customer name (from context), user menu (logout).
  - Branding: use `storefront_config.brand_color` for sidebar accent if config exists, fallback to default.
- `/dashboard/page.tsx` (Overview) — summary cards:
  - Pending Orders count
  - Active Drivers count
  - Today's Revenue (sum of completed orders today)
  - Quick actions: "New Order", "Add Inventory"
  - Recent Orders list (last 5)
  - All data from oRPC procedures (stub data for now, wired in issues 15-18).

## Acceptance criteria

- [ ] Sidebar navigation with all 6 sections visible
- [ ] Overview page shows summary cards with counts (even if zero)
- [ ] Customer name visible in top bar
- [ ] Logout works and redirects to login
- [ ] `bun x ultracite check` passes

## Blocked by

- 13-customer-register-login — need auth to access dashboard
