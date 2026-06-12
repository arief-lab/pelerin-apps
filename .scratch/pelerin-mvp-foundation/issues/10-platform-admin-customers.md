# 10 — Platform Admin Dashboard: Customer List + Create

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

The Platform Admin's authenticated dashboard — customer list and customer creation. This is the core admin functionality.

**oRPC contracts** (`packages/api/src/routers/customers.ts`):

- `customers.create` — platform procedure. `{ slug: string, name: string }`. Creates a Customer. Validates slug uniqueness. Returns the Customer.
- `customers.list` — platform procedure. Returns all Customers ordered by `created_at` desc.
- `customers.getById` — platform procedure. `{ id: string }`. Returns a single Customer with metadata (driver count, order count).

**UI** (`apps/platform`):

- `/admin` — redirect to `/admin/customers` (or show dashboard overview stub).
- `/admin/layout.tsx` — authenticated layout. Checks session, redirects to `/login` if not authenticated. Shows admin sidebar with: Customers, Billing (placeholder).
- `/admin/customers` page — table of all Customers: name, slug, created date, status. "Create Customer" button opens a dialog or inline form with slug + name inputs. Uses TanStack Query to call `customers.list` and `customers.create`.
- `/admin/customers/[id]` page — Customer detail: name, slug, created date, driver count, order count. Uses `customers.getById`.

## Acceptance criteria

- [ ] Platform Admin sees customer list at `/admin/customers` after login
- [ ] "Create Customer" form creates a new Customer with slug + name → appears in list
- [ ] Clicking a Customer shows detail page with metadata
- [ ] Unauthenticated access to `/admin/*` redirects to `/login`
- [ ] Contract tests: create, list, getById — all platform-scoped

## Blocked by

- 05-auth-multi-tenancy-middleware — need platformProcedure
- 08-platform-admin-auth — need login flow
