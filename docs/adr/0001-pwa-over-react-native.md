# PWA over React Native for mobile

The mobile app (Driver interface) will be a Next.js Progressive Web App instead of Expo/React Native. We had a working `apps/native` Expo app but chose to replace it.

The driver mobile experience requires: accepting/rejecting deliveries, scanning/confirming pickups and drop-offs, capturing proof-of-delivery photos, and viewing delivery history. None of these need native APIs (camera access works via PWA media capture). A PWA gives us code reuse across all surfaces (shared UI package, shared oRPC contracts, shared auth), zero app store overhead, and instant deployment. Offline support will be added incrementally.

**Considered Options:**
- React Native (Expo) — already scaffolded. Rejected because of the duplication cost: separate UI components, separate auth integration, platform-specific testing overhead. For an MVP with three web surfaces already sharing a component library, adding a fourth surface in a different rendering engine was unjustified.
- Capacitor — wraps the PWA in a native shell for app store distribution. Deferred; we can add it later if store presence becomes necessary without changing the PWA core.
