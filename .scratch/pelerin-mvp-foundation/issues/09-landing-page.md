# 09 — Landing Page

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

The public landing page at the apex domain (`localhost:3002`), visible to unauthenticated visitors. Markets the product and drives signups.

**Implementation (`apps/platform`, public routes):**

- `/` page (root) — server component or static page:
  - Hero section: headline ("Run your delivery business, your way"), subheadline, CTA button ("Get Started" → `/signup`).
  - Features section: 3-4 feature cards with icons (multi-tenant management, driver PWA, branded storefront, revenue tracking).
  - How it works: 3-step visual (Create your account → Add drivers + inventory → Start delivering).
  - Pricing section: placeholder tiers (Free Trial, Pro — coming soon).
  - Footer: links, copyright.
- Uses `@pèlerin-apps/ui` components (buttons, cards, typography).
- Responsive down to mobile widths.
- Clean, professional design. Use shadcn/ui + Tailwind.
- `/` and `/login` and `/signup` are public. Everything under `/admin/*` is authenticated (handled in issue 10).

## Acceptance criteria

- [ ] Landing page visible at `localhost:3002`
- [ ] Hero section with CTA → links to `/signup`
- [ ] Features, how-it-works, and pricing sections present
- [ ] Responsive layout works on mobile viewport
- [ ] `bun x ultracite check` passes

## Blocked by

- 02-scaffold-platform — need the app to exist
