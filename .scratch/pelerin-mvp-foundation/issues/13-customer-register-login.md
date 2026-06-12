# 13 — Customer Registration + Login at Subdomain

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Registration and login pages scoped to a Customer's subdomain. After login, the user sees their Customer dashboard.

**Implementation (`apps/customer`):**

- `/register` page — registration form (email + password). The Customer is resolved from the subdomain middleware. After Better Auth registration, set `role = 'customer_admin'` and `customer_id` from the resolved Customer.
- `/login` page — email + password form. Uses Better Auth `signIn.email`.
- Auth callback route — standard Better Auth `/api/auth/*` handler.
- After login, redirect to `/dashboard`.
- `/dashboard/layout.tsx` — authenticated layout: checks session, verifies user belongs to this Customer, redirects to `/login` if not authenticated.

**Customer Admin role assignment:**

- Need a mechanism to set `customer_id` and `role` on registration. Options: Better Auth `databaseHooks` on user creation, a custom registration endpoint, or update after registration via oRPC. Use the simplest approach that works.

## Acceptance criteria

- [ ] Visiting `{slug}.localhost:3001/register` shows registration form
- [ ] Registering creates a user with correct `customer_id` and `role = customer_admin`
- [ ] Visiting `{slug}.localhost:3001/login` → login → redirect to `/dashboard`
- [ ] Invalid credentials show error, don't redirect
- [ ] Unauthenticated access to `/dashboard/*` redirects to `/login`

## Blocked by

- 05-auth-multi-tenancy-middleware — need middleware
- 06-subdomain-middleware — need subdomain resolution
