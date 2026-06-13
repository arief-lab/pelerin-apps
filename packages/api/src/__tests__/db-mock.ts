import { mock } from "bun:test";

// ---------------------------------------------------------------------------
// Shared DB mock for all contract/context tests
// ---------------------------------------------------------------------------
// Bun's mock.module is process-global, so all test files MUST use the same
// mock for @pèlerin-apps/db.  This file centralizes that mock and also
// exposes the mock db reference so tests can set per-test return values.

// Table stubs — plain objects with column-name strings.
// The real drizzle-orm eq/and functions (never mocked) will receive these
// as column references and create SQL expression objects from them.
// Since the mocked db.query methods return pre-resolved values without
// executing the where clause, those expressions are never serialized
// to actual SQL.  Using the real package avoids Bun v1.3.14's
// mock.module re-export resolution bug.

const delivery = {
  id: "delivery.id",
  orderId: "delivery.orderId",
  driverId: "delivery.driverId",
  status: "delivery.status",
  createdAt: "delivery.createdAt",
};

const order = {
  id: "order.id",
  customerId: "order.customerId",
  status: "order.status",
  createdAt: "order.createdAt",
};

const user = {
  id: "user.id",
  name: "user.name",
  email: "user.email",
  createdAt: "user.createdAt",
};

const customer = {
  id: "customer.id",
  slug: "customer.slug",
  name: "customer.name",
};

const mockDb = {
  query: {
    delivery: {
      findFirst: mock(() => Promise.resolve(null)),
      findMany: mock(() => Promise.resolve([])),
    },
    order: {
      findFirst: mock(() => Promise.resolve(null)),
      findMany: mock(() => Promise.resolve([])),
    },
    user: {
      findFirst: mock(() => Promise.resolve(null)),
      findMany: mock(() => Promise.resolve([])),
    },
    customer: {
      findFirst: mock(() => Promise.resolve(null)),
      findMany: mock(() => Promise.resolve([])),
    },
  },
  insert: mock(() => ({
    values: mock(() => Promise.resolve()),
  })),
  update: mock(() => ({
    set: mock(() => ({
      where: mock(() => Promise.resolve()),
    })),
  })),
  transaction: mock((fn: (tx: unknown) => unknown) =>
    fn({ insert: mock(() => ({ values: mock(() => Promise.resolve()) })) })
  ),
};

mock.module("@pèlerin-apps/db", () => ({
  db: mockDb,
  delivery,
  order,
  user,
  customer,
  session: { id: "session.id" },
  account: { id: "account.id" },
  verification: { id: "verification.id" },
  inventoryItem: { id: "inventoryItem.id" },
  storefrontConfig: { id: "storefrontConfig.id" },
  driverInvite: { id: "driverInvite.id" },
  createDb: () => undefined,
}));

export { mockDb as db };
