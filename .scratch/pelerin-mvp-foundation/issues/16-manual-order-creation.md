# 16 — Manual Order Creation

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Customer Admin can create orders manually (walk-in or phone orders). Orders include pickup address, delivery address, and items from inventory.

**oRPC contracts** (`packages/api/src/routers/orders.ts`):

- `orders.create` — customer procedure. Input: `{ pickup_address: string, delivery_address: string, items: [{ inventory_item_id: string, quantity: number }], notes?: string }`. Creates an Order with status `pending`, and creates a linked Delivery record with status `pending` (no driver yet). Validates all `inventory_item_id` belong to this Customer.
- `orders.list` — customer procedure. Returns all orders for the Customer, ordered by `created_at` desc. Include: order data + delivery status + driver name (if assigned).
- `orders.getById` — customer procedure. `{ id }`. Returns full order with delivery details, driver info, and line items.

**UI** (`apps/customer`):

- `/dashboard/orders` page — list of orders: order ID (short), status badge, pickup address (truncated), delivery address (truncated), driver name or "Unassigned". Click → detail page.
- "New Order" button → form page or dialog:
  - Pickup address input.
  - Delivery address input.
  - Item selector: dropdown/multi-select from inventory items (name + price). Quantity per item.
  - Notes textarea.
  - Submit → creates order → redirects to order detail.
- `/dashboard/orders/[id]` page — full order detail: addresses, items with quantities + prices, status timeline, assigned driver info.

**Contract tests:**

- Create order → appears in list with pending status. Validate items belong to customer. Order detail returns line items.

## Acceptance criteria

- [ ] Create order form with item selection from inventory
- [ ] New order appears in orders list with pending status
- [ ] Order detail shows full information
- [ ] Invalid item IDs (from another Customer) rejected
- [ ] Contract tests pass

## Blocked by

- 15-inventory-crud — need inventory items to create orders with items
