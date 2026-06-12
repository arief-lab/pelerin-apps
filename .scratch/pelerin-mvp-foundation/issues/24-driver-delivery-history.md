# 24 — Driver Delivery History

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Driver can view their completed delivery history in the PWA.

**oRPC contracts** (`packages/api/src/routers/deliveries.ts`):

- `deliveries.getHistory` — driver procedure. Returns completed deliveries (status = `delivered`) for the authenticated driver, ordered by `delivered_at` desc, paginated (limit 20). Include: order summary, delivery addresses, proof photo URL, timestamps.

**UI** (`apps/mobile`):

- `/history` page — accessible from bottom nav "History" tab.
- List of completed deliveries: each card shows pickup address (truncated), delivery address (truncated), delivered date, proof photo thumbnail (if available).
- Tap → delivery detail (read-only, shows full info + proof photo full-size).
- Empty state: "No completed deliveries yet."

## Acceptance criteria

- [ ] History tab shows completed deliveries in reverse chronological order
- [ ] Each card shows addresses, date, photo thumbnail
- [ ] Tap shows full delivery detail with proof photo
- [ ] Empty state shown when no history
- [ ] Contract tests pass

## Blocked by

- 21-delivery-accept-pickup — need completed deliveries to exist
