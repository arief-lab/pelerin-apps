# 22 — Delivery Execution: Mark Delivered

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Driver marks a delivery as completed (delivered). Records timestamp. This is separate from the proof photo capture (issue 23) — this issue handles the status transition only.

**oRPC contracts** (`packages/api/src/routers/deliveries.ts`):

- `deliveries.markDelivered` — driver procedure. `{ delivery_id: string }`. Transitions `in_transit` → `delivered`. Records `delivered_at = now()`. Updates the parent Order status to `delivered`. Rejects if not in `in_transit` status.

**UI** (`apps/mobile`):

- On `/delivery/[id]`: "Mark Delivered" button appears when status = `in_transit`.
- Confirmation dialog: "Confirm delivery is complete?"
- On confirm: status transitions to `delivered`, Order status updates, driver redirected to home (delivery list).
- Delivery disappears from active list, appears in history (issue 24).

**Contract tests:**

- Mark delivered → status `delivered` + `delivered_at` set + Order status `delivered`. Mark already-delivered → error.

## Acceptance criteria

- [ ] Driver taps "Mark Delivered" → confirmation → status becomes `delivered`
- [ ] Order status also updated to `delivered`
- [ ] `delivered_at` timestamp recorded
- [ ] Driver redirected to home after completion
- [ ] Contract tests pass

## Blocked by

- 21-delivery-accept-pickup — need to reach `in_transit` before delivering
