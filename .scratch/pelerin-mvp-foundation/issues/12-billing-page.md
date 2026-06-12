# 12 — Billing Page (Stub)

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

A billing overview page in the Platform Admin dashboard showing each Customer's plan. Uses the fake payments provider — all data is mock for MVP.

**oRPC contracts** (`packages/api/src/routers/billing.ts`):

- `billing.getCustomerPlans` — platform procedure. Returns a list of `{ customer_id, customer_name, plan: "Free Trial", status: "active" }` for all Customers. Uses `context.payments`.

**UI** (`apps/platform`):

- `/admin/billing` page — table: Customer name, plan, status. All rows show "Free Trial" and "active" for MVP.
- Placeholder for future: upgrade/downgrade buttons.

## Acceptance criteria

- [ ] `/admin/billing` shows a table of Customers with plan = "Free Trial"
- [ ] Data comes from oRPC `billing.getCustomerPlans` procedure
- [ ] Only accessible to Platform Admin
- [ ] Contract test: procedure returns mock plan data

## Blocked by

- 11-fake-payments — need provider in context
- 08-platform-admin-auth — need admin login
