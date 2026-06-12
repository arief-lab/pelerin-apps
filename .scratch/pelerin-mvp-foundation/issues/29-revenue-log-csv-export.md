# 29 — Revenue Log + CSV Export

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Customer Admin can view a revenue log of completed orders and export the data as CSV.

**oRPC contracts** (`packages/api/src/routers/orders.ts` or new `revenue.ts`):

- `revenue.getLog` — customer procedure. Optional filters: `{ date_from?, date_to? }`. Returns completed orders: order ID, date, items with quantities + prices, total value, delivery address, driver name. Calculated fields: total revenue, order count, average order value.
- `revenue.exportCSV` — customer procedure. Same filters. Returns a CSV string with headers: Order ID, Date, Customer, Driver, Items, Total, Delivery Address.

**UI** (`apps/customer`):

- `/dashboard/revenue` page:
  - Date range filter (from / to date inputs).
  - Summary cards: Total Revenue, Order Count, Average Order Value.
  - Table: Order ID, Date, Driver, Items summary, Total.
  - "Export CSV" button → triggers download of CSV file.
  - Empty state: "No completed orders yet."

**Contract tests:**

- Revenue log returns correct totals. CSV export produces valid CSV with correct headers.

## Acceptance criteria

- [ ] Revenue page shows completed orders with totals
- [ ] Summary cards update with filtered data
- [ ] Date range filter works
- [ ] CSV export downloads a valid file
- [ ] Empty state shown when no data
- [ ] Contract tests pass

## Blocked by

- 18-order-driver-assignment — need completed orders with drivers assigned
- 16-manual-order-creation — need orders to exist
