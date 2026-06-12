import { describe, expect, it } from "bun:test";

import { call } from "@orpc/server";

import {
  customerProcedure,
  driverProcedure,
  platformProcedure,
  protectedProcedure,
  publicProcedure,
  requireRole,
} from "../index";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const mockCustomer = {
  id: "cust_001",
  slug: "boulangerie-dupont",
  name: "Boulangerie Dupont",
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockSession = {
  user: { id: "user_001", email: "test@example.com", name: "Alice" },
  session: { token: "tok_abc" },
};

// ---------------------------------------------------------------------------
// requireAuth
// ---------------------------------------------------------------------------

describe("requireAuth middleware", () => {
  const authedProcedure = protectedProcedure.handler(() => "authed");
  const publicProc = publicProcedure.handler(() => "public");

  it("rejects with UNAUTHORIZED (401) when session is null", async () => {
    await expect(
      call(authedProcedure, undefined, { context: { session: null } })
    ).rejects.toHaveProperty("status", 401);
  });

  it("rejects with UNAUTHORIZED (401) when session has no user", async () => {
    await expect(
      call(authedProcedure, undefined, {
        context: { session: { user: undefined } as never },
      })
    ).rejects.toHaveProperty("status", 401);
  });

  it("passes through when session is present", async () => {
    await expect(
      call(authedProcedure, undefined, {
        context: { session: mockSession },
      })
    ).resolves.toBe("authed");
  });

  it("publicProcedure does not require auth", async () => {
    await expect(call(publicProc, undefined, { context: {} })).resolves.toBe(
      "public"
    );
  });

  it("stacked guards: customerProcedure rejects at requireAuth when session missing", async () => {
    const procedure = customerProcedure.handler(() => "ok");
    await expect(
      call(procedure, undefined, { context: { customer: mockCustomer } })
    ).rejects.toHaveProperty("status", 401);
  });
});

// ---------------------------------------------------------------------------
// requireCustomer
// ---------------------------------------------------------------------------

describe("requireCustomer middleware", () => {
  const customerProc = customerProcedure.handler(() => "customer");

  it("rejects with UNAUTHORIZED (401) when customer is null", async () => {
    await expect(
      call(customerProc, undefined, {
        context: { session: mockSession, customer: null },
      })
    ).rejects.toHaveProperty("status", 401);
  });

  it("passes through when customer is present (and session)", async () => {
    await expect(
      call(customerProc, undefined, {
        context: { session: mockSession, customer: mockCustomer },
      })
    ).resolves.toBe("customer");
  });

  it("handler receives the narrowed customer in context", async () => {
    const probeProc = customerProcedure.handler(
      ({ context }) => context.customer.slug
    );

    await expect(
      call(probeProc, undefined, {
        context: { session: mockSession, customer: mockCustomer },
      })
    ).resolves.toBe("boulangerie-dupont");
  });
});

// ---------------------------------------------------------------------------
// requireRole
// ---------------------------------------------------------------------------

describe("requireRole middleware", () => {
  const adminProc = platformProcedure.handler(() => "platform_admin");
  const driverProc = driverProcedure.handler(() => "driver");

  it("rejects with FORBIDDEN (403) when role is null", async () => {
    await expect(
      call(adminProc, undefined, {
        context: { session: mockSession, role: null },
      })
    ).rejects.toHaveProperty("status", 403);
  });

  it("rejects with FORBIDDEN (403) when role is missing", async () => {
    await expect(
      call(adminProc, undefined, { context: { session: mockSession } })
    ).rejects.toHaveProperty("status", 403);
  });

  it("rejects with FORBIDDEN (403) when role does not match", async () => {
    await expect(
      call(adminProc, undefined, {
        context: { session: mockSession, role: "customer_admin" },
      })
    ).rejects.toHaveProperty("status", 403);

    await expect(
      call(driverProc, undefined, {
        context: { session: mockSession, role: "customer_admin" },
      })
    ).rejects.toHaveProperty("status", 403);
  });

  it("passes through when role matches", async () => {
    await expect(
      call(adminProc, undefined, {
        context: { session: mockSession, role: "platform_admin" },
      })
    ).resolves.toBe("platform_admin");

    await expect(
      call(driverProc, undefined, {
        context: { session: mockSession, role: "driver" },
      })
    ).resolves.toBe("driver");
  });

  it("custom requireRole accepts a list of allowed roles", async () => {
    const multiRoleProcedure = protectedProcedure
      .use(requireRole("customer_admin", "platform_admin"))
      .handler(() => "multi-ok");

    await expect(
      call(multiRoleProcedure, undefined, {
        context: { session: mockSession, role: "customer_admin" },
      })
    ).resolves.toBe("multi-ok");

    await expect(
      call(multiRoleProcedure, undefined, {
        context: { session: mockSession, role: "platform_admin" },
      })
    ).resolves.toBe("multi-ok");

    await expect(
      call(multiRoleProcedure, undefined, {
        context: { session: mockSession, role: "driver" },
      })
    ).rejects.toHaveProperty("status", 403);
  });

  it("rejects all roles when called with no arguments", async () => {
    const noRoleProcedure = protectedProcedure
      .use(requireRole())
      .handler(() => "nope");

    await expect(
      call(noRoleProcedure, undefined, {
        context: { session: mockSession, role: "platform_admin" },
      })
    ).rejects.toHaveProperty("status", 403);
  });
});
