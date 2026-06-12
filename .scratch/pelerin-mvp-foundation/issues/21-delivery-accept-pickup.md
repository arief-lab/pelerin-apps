# 21 — Delivery Execution: Accept + Pickup

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Driver can accept an assigned delivery and mark it as picked up.

**oRPC contracts** (`packages/api/src/routers/deliveries.ts`):

- `deliveries.accept` — driver procedure. `{ delivery_id: string }`. Validates delivery belongs to this driver. Transitions `assigned` → `accepted`. Rejects if not in `assigned` status.
- `deliveries.markPickedUp` — driver procedure. `{ delivery_id: string }`. Transitions `accepted` → `in_transit`. Records `pickup_at = now()`. Rejects if not in `accepted` status.

**UI** (`apps/mobile`):

- `/delivery/[id]` page — delivery detail:
  - Order info: pickup address, delivery address, items list, notes.
  - Pickup address shown prominently with a Maplibre GL mini-map (static pins: pickup + delivery).
  - Action button: "Accept Delivery" (if status = assigned) → transitions to accepted.
  - Action button: "Picked Up" (if status = accepted) → transitions to in_transit.
  - Each action shows a confirmation toast via `sonner`.
  - Status timeline: visual steps (Assigned → Accepted → Picked Up → In Transit → Delivered).

**Contract tests:**

- Accept delivery → status `accepted`. Accept already-accepted → error. Pickup → status `in_transit` + `pickup_at` set.

## Acceptance criteria

- [ ] Driver taps "Accept Delivery" → status changes to `accepted`, UI updates
- [ ] Driver taps "Picked Up" → status changes to `in_transit`, `pickup_at` recorded
- [ ] Status timeline reflects current state
- [ ] Cannot accept/pickup in wrong order (error shown)
- [ ] Mini-map shows pickup + delivery pins
- [ ] Contract tests pass

## Blocked by

- 20-driver-login-delivery-list — need delivery list to navigate from
- 18-order-driver-assignment — need deliveries to be assigned first
