# 08 — Platform Admin Signup + Login

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Registration and login pages in `apps/platform` for Platform Admin users. Uses Better Auth with the user's role set to `platform_admin` and `customer_id = null`.

**Implementation (`apps/platform`):**

- `/signup` page — email + password form. On submit, calls Better Auth registration. After registration, sets `role = 'platform_admin'` (null customer_id is default). Option: use a Better Auth hook or a post-registration oRPC procedure to set the role.
- `/login` page — email + password form. Uses Better Auth `signIn.email`.
- Auth callback route — standard Better Auth `/api/auth/*` handler.
- After login, redirect to `/admin`.
- Reuse the existing Better Auth setup from `@pèlerin-apps/auth`. No changes to the auth package needed.

## Acceptance criteria

- [ ] Platform Admin can sign up at `/signup` → user created with `role = platform_admin`, `customer_id = null`
- [ ] Platform Admin can log in at `/login` → redirected to `/admin`
- [ ] Session persists across page navigations
- [ ] `bun x ultracite check` passes in `apps/platform`

## Blocked by

- 05-auth-multi-tenancy-middleware — need middleware infrastructure for role assignment
