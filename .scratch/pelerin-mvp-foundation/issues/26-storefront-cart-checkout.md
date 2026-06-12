# 26 — Storefront Cart + Checkout + Place Order

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

End-Consumers can add items to a cart, checkout, and place an order through the Storefront.

**State management:**

- Cart state managed client-side (React Context or Zustand). No server-side cart for MVP.
- Cart items: `{ inventory_item_id, name, price, quantity }`.
- Persisted to localStorage so it survives refresh.

**oRPC contracts** (`packages/api/src/routers/storefront.ts`):

- `storefront.placeOrder` — public procedure. `{ items: [{ inventory_item_id: string, quantity: number }], delivery_address: string, notes?: string }`. Creates an Order + Delivery record scoped to the Customer (resolved from subdomain). Validates items exist and are available. Returns order ID for confirmation.

**UI** (`apps/customer`, public routes):

- Cart sidebar or `/cart` page — lists items with quantities, unit prices, total. "+" / "-" quantity buttons. Remove item button. "Checkout" button.
- Checkout form — delivery address input, notes textarea, order summary (items + total). "Place Order" button.
- Confirmation page — "Order placed!" with order ID. No user account needed.

## Acceptance criteria

- [ ] Add to cart from product detail + catalog
- [ ] Cart shows items with quantities, updateable/removable
- [ ] Checkout form with delivery address
- [ ] Place Order creates Order + Delivery records
- [ ] Confirmation shown with order ID
- [ ] Cart persists across page refreshes
- [ ] Contract tests pass

## Blocked by

- 25-storefront-catalog — need catalog before cart
