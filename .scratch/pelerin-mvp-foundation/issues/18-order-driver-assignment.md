# 18 — Order-to-Driver Assignment

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Customer Admin can assign a Driver to a pending Order, creating a Delivery record and transitioning it to `assigned`.

**oRPC contracts** (`packages/api/src/routers/orders.ts`):

- `orders.assignDriver` — customer procedure. `{ order_id: string, driver_id: string }`. Validates driver belongs to this Customer. Finds the linked Delivery record and sets `driver_id` + `status = 'assigned'`. Returns updated order + delivery.

**UI** (`apps/customer`):

- On the order detail page (`/dashboard/orders/[id]`), for orders with status `pending`: show an "Assign Driver" dropdown populated from the driver list.
- On assignment → delivery status transitions to `assigned` → driver name appears on order detail.
- Disable the dropdown for orders already assigned or delivered.

**Contract tests:**

- Assign driver → delivery has `driver_id` and `status = 'assigned'`. Assign driver from different Customer → rejected.

## Acceptance criteria

- [ ] Assign driver to pending order → delivery status becomes `assigned`
- [ ] Driver name appears on order detail after assignment
- [ ] Cannot assign driver from a different Customer
- [ ] Contract tests pass

## Blocked by

- 16-manual-order-creation — need orders to assign to
- 17-driver-invite-management — need drivers to assign
