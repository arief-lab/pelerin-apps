# 27 — Storefront Branding Config UI

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

Customer Admin can configure their Storefront branding — name, color, logo, and toggle storefront active/inactive.

**oRPC contracts** (`packages/api/src/routers/storefront.ts`):

- `storefront.updateConfig` — customer procedure. `{ brand_name?, brand_color?, logo_url?, is_active? }`. Upserts the `storefront_config` record for this Customer.

**UI** (`apps/customer`):

- `/dashboard/storefront` page:
  - Form fields: Brand Name (text), Brand Color (color picker input), Logo URL (text input + preview).
  - Toggle: Storefront Active (switch).
  - Live preview: small mockup showing how the Storefront header would look with current settings.
  - "Save" button → calls `storefront.updateConfig`.
  - Uses the actual values from `storefront.getConfig` (already built in issue 25).

## Acceptance criteria

- [ ] Brand name, color, logo, and active toggle editable
- [ ] Live preview updates as values change
- [ ] Save persists changes → reflected in Storefront
- [ ] Inactive storefront shows "Coming Soon" to end-consumers
- [ ] Contract tests pass

## Blocked by

- 14-customer-dashboard-shell — need dashboard navigation
