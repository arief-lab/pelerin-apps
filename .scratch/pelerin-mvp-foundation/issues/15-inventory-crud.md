# 15 — Inventory CRUD

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Customer Admin can manage their product inventory — add, edit, delete, and toggle availability of items. Full vertical slice: oRPC contracts → Customer dashboard UI → contract tests.

**oRPC contracts** (`packages/api/src/routers/inventory.ts`):

- `inventory.create` — customer procedure. `{ name, description?, price (cents), image_url? }`. Creates an inventory item.
- `inventory.update` — customer procedure. `{ id, name?, description?, price?, available?, image_url? }`. Updates an item.
- `inventory.delete` — customer procedure. `{ id }`. Soft-deletes or hard-deletes an item.
- `inventory.list` — customer procedure. Returns all items for the Customer, ordered by `created_at` desc. Filterable by `available`.

**UI** (`apps/customer`):

- `/dashboard/inventory` page — table listing all items: name, price, available toggle, actions (edit, delete).
- "Add Item" button → inline form or dialog: name, description, price, image URL.
- Edit → same form pre-filled.
- Delete → confirm dialog then delete.
- Available toggle → inline switch that calls `inventory.update`.
- Uses TanStack Query for data fetching + mutations.

**Contract tests:**

- Create item → appears in list. Update name → name changes. Toggle available → reflects in list. Delete → gone from list.

## Acceptance criteria

- [ ] Add, edit, delete inventory items via `/dashboard/inventory`
- [ ] Toggle available/unavailable inline
- [ ] Table shows all items with correct data
- [ ] Contract tests pass

## Blocked by

- 14-customer-dashboard-shell — need dashboard shell with navigation
