# 07 — Contract Tests: Auth + Multi-Tenancy

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Contract tests verifying the multi-tenant auth layer works end-to-end: user registration scoped to a Customer, session resolution, middleware guards, and context enrichment.

**Tests** (using `bun test`):

- Create a Customer + user with `customer_admin` role in test DB → authenticate → verify oRPC context has correct `customer_id` and `customer` object.
- `requireCustomer` guard: Platform Admin (null customer_id) calling a customer-scoped procedure → UNAUTHORIZED.
- `requireCustomer` guard: Customer Admin calling customer-scoped procedure → passes.
- `requireRole("platform_admin")`: Customer Admin calling platform procedure → FORBIDDEN.
- `requireRole("driver")`: Customer Admin calling driver procedure → FORBIDDEN.
- Subdomain middleware: resolve Customer by slug → correct ID returned.

**Test infrastructure:**

- Use a test Neon database branch or Docker Postgres.
- Seed: create Customer, create user with role, create session.
- Use oRPC test client to call procedures directly (no HTTP layer).

## Acceptance criteria

- [ ] All 6 test cases pass
- [ ] Tests use the project's domain glossary terms (Customer, not tenant)
- [ ] `bun test` in `packages/api` runs and passes

## Blocked by

- 05-auth-multi-tenancy-middleware — middleware must exist to test
- 06-subdomain-middleware — subdomain resolution must exist to test
