# Pèlerin — MVP Monorepo Foundation

> Status: `ready-for-agent`

## Problem Statement

Businesses that operate their own delivery fleets (restaurants, bakeries, retailers) need a software platform to manage orders, inventory, drivers, and deliveries. Existing solutions are either consumer marketplaces (Uber Eats) that take a cut, or enterprise logistics software that's too complex for small/medium businesses. There's no multi-tenant SaaS that lets each business run its own branded delivery operation — managing stock, dispatching drivers, and tracking revenue — while the platform operator handles billing and tenant management.

## Solution

A multi-tenant delivery SaaS where each Customer (business) gets a full-featured dashboard to manage inventory, create orders, dispatch drivers, and track revenue. End-Consumers order through a per-Customer branded Storefront at `{slug}.pelerin.com`. Drivers use a mobile PWA to accept and execute deliveries. The Platform Admin manages Customers and billing from the apex domain.

## User Stories

1. As a Platform Admin, I want to create and manage Customers (businesses), so that I can onboard new tenants and manage their subscriptions.
2. As a Platform Admin, I want to view all Customers and their status, so that I can monitor platform health at a glance.
3. As a Platform Admin, I want to manage billing/subscriptions per Customer, so that I can monetize the platform.
4. As a Platform Admin, I want visitors to see a public landing page at the apex domain, so that potential customers can learn about the product and sign up.
5. As a new business owner, I want to sign up from the landing page and get my own dashboard, so that I can start managing my deliveries.
6. As a Customer Admin, I want to manage my product inventory (add, edit, remove items), so that my catalog reflects what I actually have in stock.
7. As a Customer Admin, I want to create orders manually (walk-in or phone orders), so that offline sales can be fulfilled through the delivery system.
8. As a Customer Admin, I want to invite and manage Drivers, so that I can build my delivery fleet.
9. As a Customer Admin, I want to assign Drivers to Deliveries, so that orders get dispatched efficiently.
10. As a Customer Admin, I want to track live deliveries on a map, so that I know where my drivers are in real time.
11. As a Customer Admin, I want to configure my Storefront (branding, catalog visibility), so that my end-consumers see my brand.
12. As a Customer Admin, I want to view a revenue log showing all completed orders, so that I can track my business finances.
13. As a Customer Admin, I want to export Orders, Deliveries, and Revenue data as CSV, so that I can do my own reporting and accounting.
14. As a Driver, I want to log in on my phone and see assigned Deliveries, so that I know what my work is for the day.
15. As a Driver, I want to accept or reject a Delivery assignment, so that I can manage my workload.
16. As a Driver, I want to mark a Delivery as "picked up" at the pickup location, so that the system tracks the Delivery's progress.
17. As a Driver, I want to mark a Delivery as "delivered" at the drop-off location, so that the Delivery is completed.
18. As a Driver, I want to capture a proof-of-delivery photo at drop-off, so that there's a record the delivery was made.
19. As a Driver, I want to view my delivery history, so that I can see what I've completed.
20. As an End-Consumer, I want to browse a Customer's Storefront at their subdomain, so that I can see available products.
21. As an End-Consumer, I want to place an order for delivery from a Storefront, so that I can receive goods.
22. As an End-Consumer, I want to track the status of my Order (confirmed, picked up, delivered), so that I know when to expect it.

## Implementation Decisions

### Monorepo structure

Three Next.js apps, six shared packages:

```
apps/
├── platform/     ← NEW: landing page + Platform Admin dashboard (pelerin.com)
├── customer/     ← RENAMED from apps/web: Customer dashboard + Storefront ({slug}.pelerin.com)
└── mobile/       ← NEW: Driver PWA

packages/
├── api/          ← oRPC contracts (namespace-split)
├── auth/         ← Better Auth with multi-tenancy
├── db/           ← Drizzle ORM schemas (Neon Postgres)
├── ui/           ← shadcn/ui components
├── config/       ← shared TS config
└── env/          ← t3-env
```

The existing `apps/native` (Expo/React Native) will be deleted. See ADR-0001.

### Domain model

- **Platform Admin** — manages Customers and billing. No customer_id.
- **Customer** — a business on the platform. Owns inventory, drivers, orders, storefront.
- **Driver** — executes deliveries for one Customer. Employee or freelancer. Mobile PWA user.
- **End-Consumer** — orders through a Customer's Storefront. Not a direct platform user.
- **Order** — created by End-Consumer via Storefront or manually by Customer.
- **Delivery** — physical fulfilment of an Order (pickup → transit → drop-off).
- **Inventory** — goods managed by Customer, available for Order.
- **Revenue Log** — financial record of completed Orders and Deliveries.
- **Proof of Delivery** — photo captured by Driver at drop-off.
- **Storefront** — per-Customer ordering interface at `{slug}.pelerin.com`.

Full glossary in `CONTEXT.md`. See also ADR-0002 for surface architecture rationale.

### Multi-tenancy auth model

One user belongs to exactly one Customer. The Platform Admin has no customer_id.

```
user
  customer_id → customer (nullable)
  role: "platform_admin" | "customer_admin" | "driver"
```

Better Auth extended with:
- A `customer` table with `id`, `slug`, `name`
- Role checks via oRPC middleware (`requireCustomer`, `requireRole`)
- Platform Admin authenticates at apex domain; Customer users at subdomain
- Subdomain middleware resolves `{slug}` → `customer_id` and injects into oRPC context

### oRPC contract-first development

All procedures defined in `packages/api/src/routers/`, namespace-split:

- `auth/` — login, register, session management
- `customers/` — Platform Admin: CRUD customers, manage billing
- `orders/` — create, assign, track, fulfill orders
- `drivers/` — manage drivers, assign to deliveries
- `deliveries/` — pickup, transit, drop-off, proof of delivery
- `inventory/` — product catalog management
- `storefront/` — public catalog, place order (public procedures)
- `notifications/` — push notification triggers

Each app imports only the namespaces it needs. Contracts are the source of truth — frontend and backend developed independently against them.

Two procedure types:
```ts
publicProcedure       // no auth required (storefront, health check)
protectedProcedure    // requires valid session
// Layered middleware: requireCustomer, requireRole("customer_admin"), etc.
```

### Payments

Stripe integration with a pluggable provider interface. MVP uses a fake/stub provider that implements the same interface — records payments but doesn't charge. Swap to real Stripe later.

### Maps

Maplibre GL with free OpenStreetMap tiles. Real-time driver position tracking on the Customer dashboard via polling (future: WebSocket). The `mapcn` registry is already configured in the UI package.

### File uploads

Proof-of-delivery photos stored via a file upload service. Provider TBD during implementation — evaluate uploadthing, Cloudflare R2, or S3-compatible.

### Notifications

Web Push API for the Driver PWA. Email and SMS deferred. Notification triggers are oRPC procedures in the `notifications/` namespace.

### CSV export

Dashboard endpoints can generate CSV exports for Orders, Deliveries, and Revenue Log. Implemented as oRPC procedures returning text/csv.

### PWA

Next.js PWA with service worker for offline caching and install prompts. Online-first initially — offline support (sync queue with IndexedDB) deferred.

### Database

Neon serverless Postgres with Drizzle ORM. Existing schema (`auth.ts`, `todo.ts`) retained. New tables: `customer`, `order`, `delivery`, `driver`, `inventory`, `storefront_config`, `notification`, `payment`.

### Technology stack (from existing project)

- **Runtime**: Bun (v1.3.14), TypeScript 6
- **Framework**: Next.js 16 (App Router), React 19
- **Auth**: Better Auth with Drizzle adapter, nextCookies plugin
- **API**: oRPC with Zod schemas
- **Database**: Neon Postgres, Drizzle ORM
- **State**: TanStack Query, TanStack Form
- **UI**: shadcn/ui, Tailwind CSS v4, Lucide React
- **Maps**: Maplibre GL, mapcn
- **Monorepo**: Turborepo
- **Linting**: Ultracite (Biome)

## Testing Decisions

### What makes a good test

Tests verify external behavior, not internal implementation. Test at the boundaries — oRPC procedure inputs/outputs, auth flows, and critical user journeys.

### Test layers

1. **Contract tests** (`packages/api/__tests__/`) — Each oRPC procedure tested in isolation with a test database (Neon branch or local Postgres). These are the highest-value tests: if procedures work, all three apps work.

2. **Auth integration tests** — Multi-tenancy flows: registration assigns customer_id, sessions scoped to subdomain, role guards enforce access.

3. **E2E user journeys** (per app, using Playwright or similar):
   - Platform: create Customer → invite admin → verify subdomain
   - Customer: create product → manual order → assign driver → driver completes
   - Mobile: driver login → accept delivery → pickup → photo → drop-off
   - Storefront: browse catalog → place order → order appears in dashboard

4. **PWA structural checks** — Verify manifest, service worker registration, install prompt eligibility.

### Test infrastructure

Use `bun test` for contract and integration tests (consistent with project's Bun toolchain). Use Neon database branching for isolated test databases.

## Out of Scope

- **Offline support** — PWA works online-only for MVP. Offline sync queue deferred.
- **Custom domain mapping** — only subdomain routing (`{slug}.pelerin.com`) in MVP.
- **Email and SMS notifications** — push only for MVP.
- **Real-time WebSocket tracking** — polling for driver positions in MVP.
- **Advanced analytics / dashboards** — basic revenue log and CSV export only.
- **Multi-language / i18n** — English only for MVP.
- **App store distribution** — PWA only, no native app stores. Capacitor wrapper deferred.
- **Platform Admin impersonation** — Platform Admin cannot view Customer dashboards in MVP.
- **Driver serving multiple Customers** — one Driver = one Customer per account.
- **Payment gateway integration** — fake payments provider only. Real Stripe deferred.
- **Legal / compliance** — not addressed in MVP.

## Further Notes

- The existing `apps/web` becomes `apps/customer` — rename, don't recreate. It already has oRPC, Better Auth, shadcn/ui wired.
- The existing `apps/native` is deleted entirely and replaced by `apps/mobile`.
- `packages/ui` already has mapcn and maplibre-gl installed — ready for map components.
- The `packages/api` router currently has example `todo` procedures and `healthCheck` / `privateData` — these will be reorganized into the new namespace structure.
- `packages/env` currently has `server`, `web`, and `native` entrypoints. The `native` entrypoint will be removed; a `mobile` one may be added if mobile-specific env differs from web.
