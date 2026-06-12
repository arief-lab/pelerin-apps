# 31 — Dashboard Overview + Unified Sidebar Navigation

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Wire the Customer dashboard overview page with real data from all existing oRPC procedures. Ensure the sidebar navigation is unified across all dashboard pages.

**Dashboard overview** (`apps/customer` `/dashboard`):

- Summary cards (real data):
  - Pending Orders — count from `orders.list` filtered by pending status
  - Active Drivers — count from `drivers.list` filtered by active status
  - Today's Revenue — sum from `revenue.getLog` filtered to today
  - Inventory Items — count from `inventory.list`
- Recent Orders list (last 5) — from `orders.list`, limit 5
- Quick action buttons: "New Order" → `/dashboard/orders/new`, "Add Item" → `/dashboard/inventory` with add form open

**Sidebar** (`apps/customer` `/dashboard/layout.tsx`):

- Unified sidebar used across all `/dashboard/*` pages
- Sections: Overview, Orders, Inventory, Drivers, Storefront, Revenue
- Active section highlighted
- Customer branding (from `storefront_config`) applied to sidebar accent
- User menu: email, role, "Logout"
- Mobile: hamburger menu → sidebar drawer

## Acceptance criteria

- [ ] Dashboard overview shows real counts from all modules
- [ ] Recent orders list populated
- [ ] Quick action buttons navigate correctly
- [ ] Sidebar highlights active section
- [ ] Sidebar has all 6 sections
- [ ] Mobile hamburger menu works

## Blocked by

- 10-platform-admin-customers — (no dependency, but overview references all modules)
- 15-inventory-crud, 16-manual-order-creation, 17-driver-invite-management, 27-storefront-branding-config, 29-revenue-log-csv-export — need data from these modules
