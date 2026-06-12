import { beforeEach, describe, expect, it, mock } from "bun:test";

import type { NextRequest } from "next/server";

// ---------------------------------------------------------------------------
// Mock data
// ---------------------------------------------------------------------------

const mockCustomerRow = {
  id: "cust_001",
  slug: "boulangerie-dupont",
  name: "Boulangerie Dupont",
  createdAt: new Date(),
  updatedAt: new Date(),
};

function mockSession(userId: string) {
  return {
    user: { id: userId, email: "test@example.com", name: "Alice" },
    session: { token: "tok_abc" },
  };
}

// ---------------------------------------------------------------------------
// Mock modules
// ---------------------------------------------------------------------------

mock.module("@pèlerin-apps/auth", () => ({
  auth: {
    api: { getSession: mock(() => Promise.resolve(null)) },
  },
}));

mock.module("@pèlerin-apps/db", () => {
  const dbQuery = {
    user: {
      findFirst: mock(() => Promise.resolve(null)),
    },
    customer: {
      findFirst: mock(() => Promise.resolve(null)),
    },
  };

  return {
    db: { query: dbQuery },
    customer: {},
    user: {},
  };
});

mock.module("drizzle-orm", () => ({
  eq: mock((a: unknown, b: unknown) => ({ field: a, value: b })),
}));

// ---------------------------------------------------------------------------
// Dynamically import createContext AFTER mocks are set up
// ---------------------------------------------------------------------------

const { createContext } = await import("../context");
const { auth } = await import("@pèlerin-apps/auth");
const { db } = await import("@pèlerin-apps/db");

beforeEach(() => {
  (auth.api.getSession as ReturnType<typeof mock>).mockReset();
  (auth.api.getSession as ReturnType<typeof mock>).mockResolvedValue(null);

  (db.query.user.findFirst as ReturnType<typeof mock>).mockReset();
  (db.query.user.findFirst as ReturnType<typeof mock>).mockResolvedValue(null);

  (db.query.customer.findFirst as ReturnType<typeof mock>).mockReset();
  (db.query.customer.findFirst as ReturnType<typeof mock>).mockResolvedValue(
    null
  );
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeRequest(headers: Record<string, string> = {}): NextRequest {
  return {
    headers: new Headers(headers),
  } as NextRequest;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("createContext", () => {
  it("returns nullish customer and role when no session", async () => {
    const ctx = await createContext(makeRequest());

    expect(ctx.session).toBeNull();
    expect(ctx.customer).toBeNull();
    expect(ctx.role).toBeNull();
    expect(ctx.subdomainCustomer).toBeNull();
    expect(ctx.subdomainSlug).toBeNull();

    // db.user.findFirst should NOT be called when there is no userId
    expect(db.query.user.findFirst).not.toHaveBeenCalled();
  });

  it("enriches customer from session user's customerId", async () => {
    const session = mockSession("user_001");
    (auth.api.getSession as ReturnType<typeof mock>).mockResolvedValue(session);

    (db.query.user.findFirst as ReturnType<typeof mock>).mockResolvedValue({
      customer: mockCustomerRow,
      role: "customer_admin",
    });

    const ctx = await createContext(makeRequest());

    expect(ctx.session).toEqual(session);
    expect(ctx.customer).toEqual(mockCustomerRow);
    expect(ctx.role).toBe("customer_admin");

    // Verify findFirst was called (contract: queries user table by session userId)
    expect(db.query.user.findFirst).toHaveBeenCalled();
  });

  it("customer is null when user has no linked customer", async () => {
    const session = mockSession("user_002");
    (auth.api.getSession as ReturnType<typeof mock>).mockResolvedValue(session);

    (db.query.user.findFirst as ReturnType<typeof mock>).mockResolvedValue({
      customer: null,
      role: "platform_admin",
    });

    const ctx = await createContext(makeRequest());

    expect(ctx.session).toEqual(session);
    expect(ctx.customer).toBeNull();
    expect(ctx.role).toBe("platform_admin");
  });

  it("customer is null when session exists but DB user not found", async () => {
    const session = mockSession("user_deleted");
    (auth.api.getSession as ReturnType<typeof mock>).mockResolvedValue(session);
    // findFirst returns null (default from beforeEach)

    const ctx = await createContext(makeRequest());

    expect(ctx.session).toEqual(session);
    expect(ctx.customer).toBeNull();
    expect(ctx.role).toBeNull();
    expect(db.query.user.findFirst).toHaveBeenCalled();
  });

  it("propagates auth.api.getSession errors", async () => {
    (auth.api.getSession as ReturnType<typeof mock>).mockRejectedValue(
      new Error("DB down")
    );

    await expect(createContext(makeRequest())).rejects.toThrow("DB down");
  });

  it("resolves subdomainCustomer from x-customer-slug header", async () => {
    (db.query.customer.findFirst as ReturnType<typeof mock>).mockResolvedValue(
      mockCustomerRow
    );

    const ctx = await createContext(
      makeRequest({ "x-customer-slug": "boulangerie-dupont" })
    );

    expect(ctx.subdomainSlug).toBe("boulangerie-dupont");
    expect(ctx.subdomainCustomer).toEqual(mockCustomerRow);

    // Verify findFirst was called (contract: queries customer table by slug)
    expect(db.query.customer.findFirst).toHaveBeenCalled();
  });

  it("subdomainCustomer is null when x-customer-slug header is missing", async () => {
    const ctx = await createContext(makeRequest());

    expect(ctx.subdomainSlug).toBeNull();
    expect(ctx.subdomainCustomer).toBeNull();
    expect(db.query.customer.findFirst).not.toHaveBeenCalled();
  });

  it("subdomainCustomer is null when slug does not match a Customer", async () => {
    (db.query.customer.findFirst as ReturnType<typeof mock>).mockResolvedValue(
      null
    );

    const ctx = await createContext(
      makeRequest({ "x-customer-slug": "unknown-tenant" })
    );

    expect(ctx.subdomainSlug).toBe("unknown-tenant");
    expect(ctx.subdomainCustomer).toBeNull();
    expect(db.query.customer.findFirst).toHaveBeenCalled();
  });

  it("resolves both session customer and subdomain customer independently", async () => {
    const session = mockSession("user_001");
    (auth.api.getSession as ReturnType<typeof mock>).mockResolvedValue(session);

    (db.query.user.findFirst as ReturnType<typeof mock>).mockResolvedValue({
      customer: mockCustomerRow,
      role: "customer_admin",
    });

    const subdomainCustomer = {
      ...mockCustomerRow,
      id: "cust_002",
      slug: "autre-boulangerie",
      name: "Autre Boulangerie",
    };

    (db.query.customer.findFirst as ReturnType<typeof mock>).mockResolvedValue(
      subdomainCustomer
    );

    const ctx = await createContext(
      makeRequest({ "x-customer-slug": "autre-boulangerie" })
    );

    expect(ctx.customer).toEqual(mockCustomerRow);
    expect(ctx.subdomainCustomer).toEqual(subdomainCustomer);
    expect(ctx.subdomainSlug).toBe("autre-boulangerie");

    expect(db.query.user.findFirst).toHaveBeenCalled();
    expect(db.query.customer.findFirst).toHaveBeenCalled();
  });

  it("user is null when session has no user id", async () => {
    (auth.api.getSession as ReturnType<typeof mock>).mockResolvedValue({
      session: { token: "tok" },
    } as never);

    const ctx = await createContext(makeRequest());

    expect(ctx.session).toBeDefined();
    expect(ctx.customer).toBeNull();
    expect(ctx.role).toBeNull();
    expect(db.query.user.findFirst).not.toHaveBeenCalled();
  });

  it("role is null when user has no role set", async () => {
    const session = mockSession("user_003");
    (auth.api.getSession as ReturnType<typeof mock>).mockResolvedValue(session);

    (db.query.user.findFirst as ReturnType<typeof mock>).mockResolvedValue({
      customer: null,
      role: null,
    });

    const ctx = await createContext(makeRequest());

    expect(ctx.role).toBeNull();
  });
});
