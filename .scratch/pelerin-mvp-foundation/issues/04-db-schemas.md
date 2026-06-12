# 04 — DB Schemas

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Create all Drizzle ORM schema files for the MVP domain model. Extend the existing `user` table for multi-tenancy.

**New schemas** (in `packages/db/src/schema/`):

- `customer.ts` — `id` (text PK), `slug` (text unique), `name` (text not null), `created_at`, `updated_at`
- `order.ts` — `id` (text PK), `customer_id` (text FK → customer), `status` (text enum: pending, confirmed, in_transit, delivered, cancelled), `pickup_address` (text), `delivery_address` (text), `notes` (text nullable), `created_at`, `updated_at`. Index on `customer_id`.
- `delivery.ts` — `id` (text PK), `order_id` (text FK → order, unique), `driver_id` (text FK → user, nullable), `status` (text enum: assigned, accepted, picked_up, in_transit, delivered), `pickup_at` (timestamp nullable), `delivered_at` (timestamp nullable), `proof_photo_url` (text nullable). Indexes on `order_id`, `driver_id`.
- `inventory_item.ts` — `id` (text PK), `customer_id` (text FK → customer), `name` (text), `description` (text nullable), `price` (integer, in cents), `available` (boolean default true), `image_url` (text nullable), `created_at`, `updated_at`. Index on `customer_id`.
- `storefront_config.ts` — `id` (text PK), `customer_id` (text FK → customer, unique), `brand_name` (text), `brand_color` (text default '#000000'), `logo_url` (text nullable), `is_active` (boolean default true).

- Add relations in each schema file using `drizzle-orm/relations`.

**Modify existing schema:**

- In `auth.ts` user table: add `customer_id` (text nullable, FK → customer) and `role` (text not null, default 'customer_admin' — valid: platform_admin, customer_admin, driver).

**Schema index file:**

- Update `packages/db/src/schema/index.ts` to export all new schemas. Remove `todo.ts` export (the example).

## Acceptance criteria

- [ ] All six new tables defined with correct columns, FKs, and indexes
- [ ] `user` table has `customer_id` (nullable FK) and `role` columns
- [ ] Relations defined between `order` ↔ `delivery`, `order` ↔ `customer`, `delivery` ↔ `user`, `inventory_item` ↔ `customer`, `storefront_config` ↔ `customer`, `user` ↔ `customer`
- [ ] `bun run db:generate` produces a valid migration
- [ ] `bun x ultracite check` passes

## Blocked by

- 01-rename-delete-apps — need clean workspace
