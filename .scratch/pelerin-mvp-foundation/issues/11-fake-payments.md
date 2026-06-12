# 11 — Fake Payments Provider

> Status: `ready-for-agent`

## Parent

PRD: `.scratch/pelerin-mvp-foundation/PRD.md`

## What to build

A pluggable payments provider interface with a fake/stub implementation for MVP. Real Stripe integration can be swapped in later by implementing the same interface.

**Implementation** (`packages/api/src/payments/`):

- `types.ts` — interface:
```ts
interface PaymentProvider {
  createCustomer(params: { email: string; name: string }): Promise<{ providerCustomerId: string }>;
  createSubscription(params: { providerCustomerId: string; planId: string }): Promise<{ subscriptionId: string; status: string }>;
  cancelSubscription(params: { subscriptionId: string }): Promise<void>;
  getInvoices(params: { providerCustomerId: string }): Promise<Array<{ id: string; amount: number; status: string; date: Date }>>;
}
```
- `fake.ts` — FakePaymentProvider implementing the interface. All methods return mock data. `createCustomer` returns a random ID. `createSubscription` returns status `"active"`. `getInvoices` returns an empty array.
- `index.ts` — exports the interface and fake implementation.
- Register in oRPC context: `context.payments = new FakePaymentProvider()`. Available to all procedures.

## Acceptance criteria

- [ ] `PaymentProvider` interface defined
- [ ] `FakePaymentProvider` implements all methods without throwing
- [ ] Available in oRPC context as `context.payments`
- [ ] `bun x ultracite check` passes

## Blocked by

- 04-db-schemas — need schemas before creating package structure
