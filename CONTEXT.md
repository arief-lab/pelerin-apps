# Pèlerin — Domain Glossary

## Actors

- **Platform Admin** — The SaaS operator. Manages all Customers, billing, and platform-wide configuration.
- **Customer** — A business operating on the platform (restaurant, bakery, retailer, etc.). Each Customer gets a full-featured dashboard to manage their delivery operations.
- **Driver** — A person who physically executes deliveries for a single Customer. May be an employee or a freelancer of that Customer. Uses the mobile PWA.
- **End-Consumer** — A person who orders goods from a Customer. Not a direct platform user; interacts through a Customer's Storefront.

## Concepts

- **Storefront** — A Customer-facing ordering interface (web) provided by the platform. End-Consumers browse a Customer's catalog and place Orders.
- **Order** — A request for goods to be delivered. Created by an End-Consumer through a Storefront, or entered manually by a Customer (walk-in / phone order).
- **Delivery** — The physical fulfilment of an Order by a Driver: pickup → transit → drop-off.
- **Inventory** — Goods that a Customer manages in their dashboard, available for Order.
- **Revenue Log** — A Customer's record of financial activity from Orders and Deliveries.
- **Proof of Delivery** — Photo or signature captured by a Driver at drop-off, stored as a file upload.

## Infrastructure

- **Payments** — Stripe for production. MVP uses a stub/fake provider with the same interface.
- **Maps** — Maplibre GL with free tile sources (OpenStreetMap). Real-time driver tracking on the Customer dashboard.
- **File Storage** — For proof-of-delivery photos and product images. Provider TBD.
- **Notifications** — Push notifications first (Web Push API for PWA). Email and SMS deferred.
- **CSV Export** — Dashboards can export Orders, Deliveries, and Revenue Log data as CSV.
