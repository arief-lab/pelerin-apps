# 05 — Better Auth Multi-Tenancy Middleware

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Add multi-tenancy and role-based access control to the oRPC layer without changing Better Auth itself.

**oRPC middleware** (`packages/api/src/`):

- `requireCustomer` — middleware that checks `context.session.user.customer_id` exists. If null (Platform Admin calling a customer route), throws `ORPCError("UNAUTHORIZED")`. Enriches context with the resolved `customer` object.
- `requireRole(...roles: string[])` — middleware that checks `context.session.user.role` is in the allowed set. Throws `ORPCError("FORBIDDEN")` if not.

**Context update** (`packages/api/src/context.ts`):

- After session resolution, if `user.customer_id` is not null, look up the `customer` record from DB. Add `customer: Customer | null` to the context type.
- Export `customerProcedure` = `protectedProcedure.use(requireCustomer)`.
- Export `platformProcedure` = `protectedProcedure.use(requireRole("platform_admin"))`.

**Contract router scaffold** (`packages/api/src/routers/`):

- Create empty namespace files: `customers.ts`, `orders.ts`, `drivers.ts`, `deliveries.ts`, `inventory.ts`, `storefront.ts`, `notifications.ts`, `billing.ts`.
- Update `routers/index.ts` to compose all namespaces into the `appRouter`.
- Remove the existing `todoRouter` from the app router (keep the file as reference, don't delete).
- Keep `healthCheck` and `privateData` as they are.

## Acceptance criteria

- [ ] `requireCustomer` middleware: unauthenticated → UNAUTHORIZED; platform admin calling customer route → UNAUTHORIZED
- [ ] `requireRole("customer_admin")`: driver calling → FORBIDDEN; customer_admin calling → passes
- [ ] Context enriched with `customer` object when user has `customer_id`
- [ ] `customerProcedure` and `platformProcedure` exported and usable
- [ ] App router composes empty namespace routers without errors
- [ ] `bun x ultracite check` passes

## Blocked by

- 04-db-schemas — need `customer` table and `user` columns to exist
