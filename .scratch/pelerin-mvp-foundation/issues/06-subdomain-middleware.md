# 06 — Subdomain Middleware

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Next.js middleware in `apps/customer` that extracts the subdomain slug from the request hostname, resolves it to a Customer, and makes it available to oRPC procedures and page components.

**Implementation:**

- Next.js middleware (`apps/customer/src/middleware.ts`):
  - Parse `req.headers.get("host")` to extract the subdomain (e.g., `boulangerie-dupont.localhost:3001` → `boulangerie-dupont`).
  - If the hostname is `localhost:3001` or the apex domain (no subdomain), skip — this is the Platform path.
  - Look up Customer by slug from the database.
  - If not found → redirect to a 404 page.
  - If found → set a header (`x-customer-id`, `x-customer-slug`) for downstream use.
- oRPC context: read `x-customer-id` and `x-customer-slug` from headers in `createContext`. Pass to procedures so they don't need to re-resolve.
- Handle local development: use `localhost:3001` with subdomains like `boulangerie-dupont.localhost:3001` (works with `/etc/hosts` or treat as special case).

## Acceptance criteria

- [ ] Visiting `boulangerie-dupont.localhost:3001` resolves to the Customer with slug `boulangerie-dupont`
- [ ] Visiting `localhost:3001` (no subdomain) does not trigger subdomain logic
- [ ] Unknown slug returns 404
- [ ] `x-customer-id` header set and available in oRPC context
- [ ] Contract test: create Customer → resolve via slug → correct ID

## Blocked by

- 04-db-schemas — need `customer` table
