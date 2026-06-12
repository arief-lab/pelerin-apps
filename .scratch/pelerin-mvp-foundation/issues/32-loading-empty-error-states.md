# 32 — Loading, Empty, and Error States

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Add consistent loading skeletons, empty state illustrations, and error states across all Customer dashboard pages.

**Across all Customer dashboard pages** (`/dashboard/*`):

- **Loading states** — skeleton loaders matching the shape of each page's content:
  - Table pages (inventory, orders, drivers, revenue): skeleton rows (3-5 rows of shimmer placeholders)
  - Detail pages (order detail, product detail): skeleton cards
  - Overview: skeleton summary cards + skeleton list
  
- **Empty states** — when a list/table has zero items:
  - Friendly illustration or icon + message (e.g., "No orders yet. Create your first order.")
  - "Create first" CTA button where applicable
  
- **Error states** — when an oRPC query fails:
  - Error card with message from the error
  - "Retry" button that re-fetches
  - Don't crash the page — show error inline

- **Toast notifications** — via `sonner`:
  - Success: "Order created", "Driver invited", "Item saved"
  - Error: "Failed to create order", "Network error"
  - Already configured in `@pèlerin-apps/ui` via `sonner`

**Use consistent patterns:**

- Skeleton component from shadcn/ui or create a reusable `Skeleton` wrapper
- Empty state component: icon + title + description + optional CTA
- Error state component: AlertTriangle icon + message + retry button
- All using `@pèlerin-apps/ui` components

## Acceptance criteria

- [ ] Every list/table page shows skeleton while loading
- [ ] Every list/table page shows empty state when no data
- [ ] Error states with retry on every data-fetching page
- [ ] Toast notifications on CRUD success/error
- [ ] Consistent patterns across all pages
- [ ] No page crashes on error

## Blocked by

- 31-dashboard-overview-sidebar — need all pages assembled first
