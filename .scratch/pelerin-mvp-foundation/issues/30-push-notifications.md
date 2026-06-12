# 30 — Push Notifications (Web Push API)

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Web Push notifications for the Driver PWA. Drivers receive a push notification when a new delivery is assigned to them.

**Infrastructure:**

- Generate VAPID keys (`bun x web-push generate-vapid-keys`). Store in env: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`.
- Server-side: use `web-push` npm package to send push notifications.
- Client-side: service worker listens for `push` events and shows a system notification.

**oRPC contracts** (`packages/api/src/routers/notifications.ts`):

- `notifications.subscribe` — driver procedure. `{ subscription: PushSubscriptionJSON }`. Stores the push subscription for the driver. Replace existing subscription if one exists.
- `notifications.sendPush` — internal/customer procedure. `{ user_id: string, title: string, body: string }`. Sends a push notification via Web Push API.

**Trigger:**

- When a delivery is assigned to a driver (issue 18 `orders.assignDriver`), automatically call `notifications.sendPush` for that driver: "New Delivery", "You have been assigned a delivery to {delivery_address}".

**UI** (`apps/mobile`):

- On first login or home screen: request notification permission (`Notification.requestPermission()`).
- If granted, subscribe to push and call `notifications.subscribe`.
- Service worker: `self.addEventListener('push', ...)` shows notification with title + body. Click opens the delivery detail.

## Acceptance criteria

- [ ] Driver receives notification permission prompt
- [ ] Push subscription stored in DB
- [ ] When delivery assigned, driver receives push notification
- [ ] Clicking notification opens the delivery detail
- [ ] Service worker handles push events correctly

## Blocked by

- 03-scaffold-mobile — need PWA with service worker
- 18-order-driver-assignment — need delivery assignment trigger
