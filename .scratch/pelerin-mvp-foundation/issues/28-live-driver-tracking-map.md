# 28 — Live Driver Tracking Map

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Customer Admin can see the driver's position on a map from the order detail page, using Maplibre GL with free OpenStreetMap tiles.

**oRPC contracts** (`packages/api/src/routers/deliveries.ts`):

- `deliveries.getDriverPosition` — customer procedure. `{ delivery_id: string }`. Returns the driver's last known position: `{ lat: number, lng: number, updated_at: string }` or null if no position yet. For MVP, driver position is mock/simulated — generate a random position near the pickup or delivery address. No real GPS integration needed.

**UI** (`apps/customer`):

- On `/dashboard/orders/[id]`, when the order has an assigned driver: show a Maplibre GL map below the order details.
- Map features:
  - Pickup pin (green) at pickup_address coordinates (geocode address → lat/lng using a free geocoding service or hardcode mock coordinates for MVP).
  - Delivery pin (red) at delivery_address coordinates.
  - Driver marker (blue dot) at last known position.
  - Route line connecting pickup → delivery (straight line for MVP).
- Map polls `deliveries.getDriverPosition` every 30 seconds.
- Uses `@pèlerin-apps/ui` mapcn components + maplibre-gl.
- Free tile source: OpenStreetMap (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`).

## Acceptance criteria

- [ ] Map visible on order detail page when driver assigned
- [ ] Pickup + delivery pins shown
- [ ] Driver marker updates (polled)
- [ ] Map renders without paid API keys (free tiles)
- [ ] Contract tests pass

## Blocked by

- 21-delivery-accept-pickup — need driver to be in transit for position data
- 16-manual-order-creation — need order detail page
