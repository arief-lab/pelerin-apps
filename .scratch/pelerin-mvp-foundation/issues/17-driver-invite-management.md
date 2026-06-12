# 17 — Driver Invite + Management

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Customer Admin can invite Drivers by email and manage their driver roster.

**oRPC contracts** (`packages/api/src/routers/drivers.ts`):

- `drivers.invite` — customer procedure. `{ email: string }`. Creates an invitation: generates a registration link scoped to this Customer with `role = 'driver'`. The link includes a token that pre-fills the customer_id on registration. Returns the invite status. For MVP, store the invite token and send it back (no actual email — the admin copies the link).
- `drivers.list` — customer procedure. Returns all users with `role = 'driver'` and this `customer_id`. Include: name, email, status (active/invited), delivery count.
- `drivers.remove` — customer procedure. `{ user_id: string }`. Removes the driver from this Customer (sets customer_id to null or deactivates). Only if no active deliveries.

**UI** (`apps/customer`):

- `/dashboard/drivers` page — table: driver name, email, status badge (Active / Invited), delivery count. "Remove" button.
- "Invite Driver" form — email input. On submit, shows the registration link for the admin to share manually (copy button). No email sending for MVP.

**Registration flow for invited Drivers:**

- When a driver visits the invite link, they register with email/password. Their `customer_id` and `role = 'driver'` are pre-set from the invite token.

## Acceptance criteria

- [ ] Customer Admin can invite a driver by email → gets a registration link
- [ ] Driver list shows all invited/active drivers for this Customer
- [ ] Driver registration via invite link creates user with correct customer_id + driver role
- [ ] Remove driver works (no active deliveries check)
- [ ] Contract tests pass

## Blocked by

- 14-customer-dashboard-shell — need dashboard shell
