# Three-app monorepo with merged surfaces

The platform has three Next.js apps, not five. Landing page merges into the Platform Admin app, and the Storefront merges into the Customer dashboard app.

**Apps:**
- `apps/platform` — public landing page + Platform Admin dashboard (apex domain: `pelerin.com`)
- `apps/customer` — Customer dashboard + End-Consumer Storefront (subdomain: `{slug}.pelerin.com`)
- `apps/mobile` — Driver PWA

**Why merge:**
- Landing + Admin share authentication context — visitors sign up and become Platform Admins in the same app. Middleware handles public vs authenticated routing.
- Customer dashboard + Storefront share the product catalog, order flow, and authentication context. The Storefront is the public face of the same data the Customer manages. Separating them would force data synchronization between two apps for the same domain objects.

**Why separate apps (not one monolith):**
- Platform (`apps/platform`) and Customer (`apps/customer`) have different auth scopes, different middleware, different deployment concerns. Platform Admin has no `customer_id`; Customer users authenticate scoped to their subdomain.
- Driver PWA (`apps/mobile`) is a fundamentally different UX — mobile-first, minimal, action-oriented. It imports only the `drivers` and `deliveries` contracts from the API package.

**Domain boundary:**
- Each app imports only the oRPC contract namespaces it needs.
- `apps/platform` → `customers.*`, `billing.*`
- `apps/customer` → `orders.*`, `inventory.*`, `drivers.*`, `storefront.*`
- `apps/mobile` → `drivers.*`, `deliveries.*`
