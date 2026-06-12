# 25 — Storefront Catalog

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

The public Storefront catalog — End-Consumers can browse a Customer's available products at `{slug}.localhost:3001`. No authentication required.

**oRPC contracts** (`packages/api/src/routers/storefront.ts`):

- `storefront.getCatalog` — public procedure. `{ slug?: string }`. Returns all inventory items where `available = true` for the Customer (resolved from subdomain). Returns: id, name, description, price (in cents, display as currency), image_url.
- `storefront.getConfig` — public procedure. Returns the Customer's `storefront_config`: brand_name, brand_color, logo_url, is_active. If storefront is inactive, returns a flag.

**UI** (`apps/customer`, public routes):

- Root `{slug}.localhost:3001/` — Storefront home:
  - Customer-branded header: logo, brand name, brand color accent.
  - Product grid: cards with image (placeholder if no image), name, price.
  - Tap product → product page.
- `/product/[id]` — product detail: image, name, description, price. "Add to Cart" button.
- If storefront is inactive → "Coming Soon" page.

## Acceptance criteria

- [ ] Storefront shows Customer-branded product catalog
- [ ] Only available items shown
- [ ] Product detail page shows full info
- [ ] Inactive storefront shows "Coming Soon"
- [ ] No auth required
- [ ] Contract tests pass

## Blocked by

- 06-subdomain-middleware — need subdomain to resolve Customer
- 15-inventory-crud — need inventory items created before catalog can display
