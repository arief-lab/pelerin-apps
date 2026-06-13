import { beforeEach, describe, expect, it, type mock } from "bun:test";

import { call } from "@orpc/server";

// ---------------------------------------------------------------------------
// Shared mock data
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

const mockDriverSession = {
  user: {
    id: "driver_001",
    email: "driver@example.com",
    name: "Bob Driver",
  },
  session: { token: "tok_driver" },
};

const mockDelivery = {
  id: "delivery_001",
  orderId: "order_001",
  driverId: "driver_001",
  status: "assigned",
  pickupAt: null,
  deliveredAt: null,
  proofPhotoUrl: null,
};

// ---------------------------------------------------------------------------
// Mock modules
// ---------------------------------------------------------------------------

// NOTE: drizzle-orm is intentionally NOT mocked here.
// Its functions (eq, and, etc.) are pure — they create SQL expression objects.
// Since the mocked db.query methods return pre-resolved values without
// executing the where clause, the expressions are created but never
// serialized to SQL.  Using the real package avoids Bun v1.3.14's
// mock.module re-export resolution bug.

// ---------------------------------------------------------------------------
// Shared DB mock — sets up mock.module("@pèlerin-apps/db", ...) globally
// so the mock is consistent across all test files.
// ---------------------------------------------------------------------------

import { db } from "./db-mock";

// ---------------------------------------------------------------------------
// Dynamically import routers AFTER mocks are set up
// ---------------------------------------------------------------------------

const { deliveryRouter } = await import("../routers/deliveries");
const { revenueRouter } = await import("../routers/revenue");
const { uploadRouter } = await import("../routers/uploads");
const { billingRouter } = await import("../routers/billing");

beforeEach(() => {
  // Reset all query mocks
  for (const key of Object.keys(db.query) as Array<keyof typeof db.query>) {
    const entry = db.query[key];
    if (entry && typeof entry === "object") {
      for (const method of Object.keys(entry) as Array<keyof typeof entry>) {
        const fn = entry[method];
        if (typeof fn === "function" && "mockReset" in fn) {
          (fn as ReturnType<typeof mock>).mockReset();
          (fn as ReturnType<typeof mock>).mockResolvedValue(null);
        }
      }
    }
  }
  // Default: delivery.findFirst returns null
  (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue(
    null
  );
  (db.query.order.findMany as ReturnType<typeof mock>).mockResolvedValue([]);
  (db.query.delivery.findMany as ReturnType<typeof mock>).mockResolvedValue([]);
  (db.query.user.findMany as ReturnType<typeof mock>).mockResolvedValue([]);
});

// ==========================================================================
// deliveries.getDriverPosition
// ==========================================================================

describe("deliveries.getDriverPosition", () => {
  const ctx = {
    session: mockSession,
    customer: mockCustomer,
    role: "customer_admin",
  };

  const _driverContext = {
    session: mockDriverSession,
    role: "driver",
  };

  it("rejects with UNAUTHORIZED (401) when no session", async () => {
    const procedure = deliveryRouter.getDriverPosition;
    await expect(
      call(procedure, { deliveryId: "delivery_001" }, { context: {} })
    ).rejects.toHaveProperty("status", 401);
  });

  it("rejects with UNAUTHORIZED when no customer context", async () => {
    await expect(
      call(
        deliveryRouter.getDriverPosition,
        { deliveryId: "delivery_001" },
        { context: { session: mockSession, customer: null } }
      )
    ).rejects.toHaveProperty("status", 401);
  });

  it("returns null when delivery is not found", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue(
      null
    );

    const result = await call(
      deliveryRouter.getDriverPosition,
      { deliveryId: "nonexistent" },
      { context: ctx }
    );

    expect(result).toBeNull();
  });

  it("returns null when delivery belongs to another customer", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue({
      ...mockDelivery,
      order: { customerId: "other_customer" },
    });

    const result = await call(
      deliveryRouter.getDriverPosition,
      { deliveryId: "delivery_001" },
      { context: ctx }
    );

    expect(result).toBeNull();
  });

  it("returns null when no driver is assigned", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue({
      ...mockDelivery,
      driverId: null,
      order: { customerId: ctx.customer.id },
    });

    const result = await call(
      deliveryRouter.getDriverPosition,
      { deliveryId: "delivery_001" },
      { context: ctx }
    );

    expect(result).toBeNull();
  });

  it("returns a valid position object for a valid delivery with driver", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue({
      id: "delivery_001",
      orderId: "order_001",
      driverId: "driver_001",
      status: "assigned",
      order: {
        id: "order_001",
        customerId: ctx.customer.id,
        pickupAddress: "123 Rue de Rivoli, Paris",
        deliveryAddress: "456 Boulevard Saint-Germain, Paris",
      },
    });

    const result = await call(
      deliveryRouter.getDriverPosition,
      { deliveryId: "delivery_001" },
      { context: ctx }
    );

    expect(result).not.toBeNull();
    expect(result).toHaveProperty("lat");
    expect(result).toHaveProperty("lng");
    expect(result).toHaveProperty("pickupLat");
    expect(result).toHaveProperty("pickupLng");
    expect(result).toHaveProperty("deliveryLat");
    expect(result).toHaveProperty("deliveryLng");
    expect(result).toHaveProperty("updatedAt");

    expect(typeof result?.lat).toBe("number");
    expect(typeof result?.lng).toBe("number");
    expect(typeof result?.pickupLat).toBe("number");
    expect(typeof result?.deliveryLat).toBe("number");
    // Latitude should be near Paris base (48.8566)
    expect(result?.pickupLat).toBeGreaterThan(48.8);
    expect(result?.pickupLat).toBeLessThan(48.9);
  });

  it("returns different positions over time (simulated movement)", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue({
      id: "delivery_001",
      orderId: "order_001",
      driverId: "driver_001",
      status: "assigned",
      order: {
        id: "order_001",
        customerId: ctx.customer.id,
        pickupAddress: "123 Rue de Rivoli, Paris",
        deliveryAddress: "456 Boulevard Saint-Germain, Paris",
      },
    });

    const result1 = await call(
      deliveryRouter.getDriverPosition,
      { deliveryId: "delivery_001" },
      { context: ctx }
    );

    // Small delay to ensure time-based change
    await new Promise((r) => setTimeout(r, 50));

    const result2 = await call(
      deliveryRouter.getDriverPosition,
      { deliveryId: "delivery_001" },
      { context: ctx }
    );

    // Coordinates should differ slightly due to time-based motion simulation
    expect(result1?.lat).not.toBe(result2?.lat);
    expect(result1?.lng).not.toBe(result2?.lng);
  });
});

// ==========================================================================
// deliveries.listForDriver
// ==========================================================================

describe("deliveries.listForDriver", () => {
  const driverCtx = {
    session: mockDriverSession,
    role: "driver",
  };

  it("rejects with UNAUTHORIZED (401) when no session", async () => {
    await expect(
      call(deliveryRouter.listForDriver, undefined, { context: {} })
    ).rejects.toHaveProperty("status", 401);
  });

  it("rejects with FORBIDDEN (403) when role is not driver", async () => {
    await expect(
      call(deliveryRouter.listForDriver, undefined, {
        context: { session: mockSession, role: "customer_admin" },
      })
    ).rejects.toHaveProperty("status", 403);
  });

  it("returns empty array when driver has no deliveries", async () => {
    (db.query.delivery.findMany as ReturnType<typeof mock>).mockResolvedValue(
      []
    );

    const result = await call(deliveryRouter.listForDriver, undefined, {
      context: driverCtx,
    });

    expect(result).toEqual([]);
  });

  it("returns deliveries assigned to the current driver with order info", async () => {
    const mockRows = [
      {
        id: "delivery_001",
        orderId: "order_001",
        driverId: "driver_001",
        status: "assigned",
        pickupAt: null,
        deliveredAt: null,
        proofPhotoUrl: null,
        order: {
          id: "order_001",
          customerId: "cust_001",
          status: "pending",
          pickupAddress: "Store",
          deliveryAddress: "123 Rue de Rivoli, Paris",
          notes: null,
          lineItems: [],
          createdAt: new Date("2025-06-01"),
          updatedAt: new Date("2025-06-01"),
        },
      },
      {
        id: "delivery_002",
        orderId: "order_002",
        driverId: "driver_001",
        status: "picked_up",
        pickupAt: new Date(),
        deliveredAt: null,
        proofPhotoUrl: null,
        order: {
          id: "order_002",
          customerId: "cust_001",
          status: "picked_up",
          pickupAddress: "Store",
          deliveryAddress: "456 Boulevard Saint-Germain, Paris",
          notes: "Ring the bell",
          lineItems: [],
          createdAt: new Date("2025-06-02"),
          updatedAt: new Date("2025-06-02"),
        },
      },
    ];

    (db.query.delivery.findMany as ReturnType<typeof mock>).mockResolvedValue(
      mockRows
    );

    const result = await call(deliveryRouter.listForDriver, undefined, {
      context: driverCtx,
    });

    expect(result).toHaveLength(2);

    expect(result[0]).toMatchObject({
      id: "delivery_001",
      status: "assigned",
      pickupAddress: "Store",
      deliveryAddress: "123 Rue de Rivoli, Paris",
      orderId: "order_001",
      orderStatus: "pending",
      proofPhotoUrl: null,
    });

    expect(result[1]).toMatchObject({
      id: "delivery_002",
      status: "picked_up",
      deliveryAddress: "456 Boulevard Saint-Germain, Paris",
      orderId: "order_002",
      orderStatus: "picked_up",
    });

    // createdAt should be derived from the order, not the delivery
    expect(result[0]?.createdAt).toBeInstanceOf(Date);
  });

  it("includes proofPhotoUrl when a photo has been uploaded", async () => {
    const mockRows = [
      {
        id: "delivery_003",
        orderId: "order_003",
        driverId: "driver_001",
        status: "delivered",
        pickupAt: null,
        deliveredAt: new Date(),
        proofPhotoUrl: "https://example.com/proof.jpg",
        order: {
          id: "order_003",
          customerId: "cust_001",
          status: "delivered",
          pickupAddress: "Store",
          deliveryAddress: "789 Avenue des Champs-Élysées, Paris",
          notes: null,
          lineItems: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
    ];

    (db.query.delivery.findMany as ReturnType<typeof mock>).mockResolvedValue(
      mockRows
    );

    const result = await call(deliveryRouter.listForDriver, undefined, {
      context: driverCtx,
    });

    expect(result).toHaveLength(1);
    expect(result[0]?.proofPhotoUrl).toBe("https://example.com/proof.jpg");
  });
});

// ==========================================================================
// deliveries.getForDriver
// ==========================================================================

describe("deliveries.getForDriver", () => {
  const driverCtx = {
    session: mockDriverSession,
    role: "driver",
  };

  it("rejects with UNAUTHORIZED (401) when no session", async () => {
    await expect(
      call(
        deliveryRouter.getForDriver,
        { deliveryId: "delivery_001" },
        { context: {} }
      )
    ).rejects.toHaveProperty("status", 401);
  });

  it("rejects with FORBIDDEN (403) when role is not driver", async () => {
    await expect(
      call(
        deliveryRouter.getForDriver,
        { deliveryId: "delivery_001" },
        { context: { session: mockSession, role: "customer_admin" } }
      )
    ).rejects.toHaveProperty("status", 403);
  });

  it("returns null when delivery does not exist", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue(
      null
    );

    const result = await call(
      deliveryRouter.getForDriver,
      { deliveryId: "nonexistent" },
      { context: driverCtx }
    );

    expect(result).toBeNull();
  });

  it("returns null when delivery is assigned to a different driver", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue(
      null
    ); // `and(eq(delivery.id, id), eq(delivery.driverId, driverId))` returns null

    const result = await call(
      deliveryRouter.getForDriver,
      { deliveryId: "delivery_other" },
      { context: driverCtx }
    );

    expect(result).toBeNull();
  });

  it("returns delivery with order details for a valid delivery", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue({
      id: "delivery_001",
      orderId: "order_001",
      driverId: "driver_001",
      status: "assigned",
      pickupAt: null,
      deliveredAt: null,
      proofPhotoUrl: null,
      order: {
        id: "order_001",
        customerId: "cust_001",
        status: "pending",
        pickupAddress: "Store",
        deliveryAddress: "123 Rue de Rivoli, Paris",
        notes: "Leave at the door",
        lineItems: [
          {
            inventoryItemId: "item_001",
            name: "Croissant",
            quantity: 2,
            priceCents: 350,
          },
        ],
        createdAt: new Date("2025-06-01"),
        updatedAt: new Date("2025-06-01"),
      },
    });

    const result = await call(
      deliveryRouter.getForDriver,
      { deliveryId: "delivery_001" },
      { context: driverCtx }
    );

    expect(result).not.toBeNull();

    // Delivery fields
    expect(result?.id).toBe("delivery_001");
    expect(result?.status).toBe("assigned");
    expect(result?.proofPhotoUrl).toBeNull();
    expect(result?.createdAt).toBeInstanceOf(Date);

    // Nested order fields
    expect(result?.order).toMatchObject({
      id: "order_001",
      status: "pending",
      pickupAddress: "Store",
      deliveryAddress: "123 Rue de Rivoli, Paris",
      notes: "Leave at the door",
    });

    expect(result?.order.lineItems).toHaveLength(1);
    expect(result?.order.lineItems[0]?.name).toBe("Croissant");
    expect(result?.order.lineItems[0]?.quantity).toBe(2);
  });

  it("returns proofPhotoUrl when set on the delivery", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue({
      id: "delivery_001",
      orderId: "order_001",
      driverId: "driver_001",
      status: "delivered",
      pickupAt: null,
      deliveredAt: new Date(),
      proofPhotoUrl: "https://example.com/proof.jpg",
      order: {
        id: "order_001",
        customerId: "cust_001",
        status: "delivered",
        pickupAddress: "Store",
        deliveryAddress: "Addr",
        notes: null,
        lineItems: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    const result = await call(
      deliveryRouter.getForDriver,
      { deliveryId: "delivery_001" },
      { context: driverCtx }
    );

    expect(result?.proofPhotoUrl).toBe("https://example.com/proof.jpg");
  });

  it("rejects empty delivery ID", async () => {
    await expect(
      call(
        deliveryRouter.getForDriver,
        { deliveryId: "" },
        { context: driverCtx }
      )
    ).rejects.toThrow();
  });
});

// ==========================================================================
// revenue.getLog
// ==========================================================================

describe("revenue.getLog", () => {
  const ctx = {
    session: mockSession,
    customer: mockCustomer,
    role: "customer_admin",
  };

  it("rejects with UNAUTHORIZED (401) when no session", async () => {
    await expect(
      call(revenueRouter.getLog, {}, { context: {} })
    ).rejects.toHaveProperty("status", 401);
  });

  it("rejects with UNAUTHORIZED (401) when no customer context", async () => {
    await expect(
      call(
        revenueRouter.getLog,
        {},
        { context: { session: mockSession, customer: null } }
      )
    ).rejects.toHaveProperty("status", 401);
  });

  it("returns empty orders and zero summary when no completed orders exist", async () => {
    (db.query.order.findMany as ReturnType<typeof mock>).mockResolvedValue([]);

    const result = await call(revenueRouter.getLog, {}, { context: ctx });

    expect(result.orders).toEqual([]);
    expect(result.summary).toEqual({
      avgOrderValueCents: 0,
      avgOrderValueFormatted: "€0.00",
      orderCount: 0,
      totalRevenueCents: 0,
      totalRevenueFormatted: "€0.00",
    });
  });

  it("returns correct totals for a single completed order", async () => {
    const orderRow = {
      id: "order_001",
      customerId: ctx.customer.id,
      status: "delivered",
      pickupAddress: "Store",
      deliveryAddress: "123 Rue de Rivoli, Paris",
      notes: null,
      lineItems: [
        {
          inventoryItemId: "item_001",
          name: "Croissant",
          quantity: 2,
          priceCents: 350,
        },
        {
          inventoryItemId: "item_002",
          name: "Baguette",
          quantity: 1,
          priceCents: 120,
        },
      ],
      createdAt: new Date("2025-06-01"),
      updatedAt: new Date("2025-06-01"),
    };

    const deliveryRow = {
      id: "delivery_001",
      orderId: "order_001",
      driverId: "driver_001",
      status: "delivered",
      deliveredAt: new Date("2025-06-01T14:00:00Z"),
    };

    const driverRow = {
      id: "driver_001",
      name: "Bob Driver",
      email: "driver@example.com",
    };

    (db.query.order.findMany as ReturnType<typeof mock>).mockResolvedValue([
      orderRow,
    ]);
    (db.query.delivery.findMany as ReturnType<typeof mock>).mockResolvedValue([
      deliveryRow,
    ]);
    (db.query.user.findMany as ReturnType<typeof mock>).mockResolvedValue([
      driverRow,
    ]);

    const result = await call(revenueRouter.getLog, {}, { context: ctx });

    expect(result.summary.orderCount).toBe(1);
    expect(result.summary.totalRevenueCents).toBe(820); // 2*350 + 1*120
    expect(result.summary.totalRevenueFormatted).toBe("€8.20");
    expect(result.summary.avgOrderValueCents).toBe(820);
    expect(result.summary.avgOrderValueFormatted).toBe("€8.20");

    expect(result.orders).toHaveLength(1);
    expect(result.orders[0]?.driverName).toBe("Bob Driver");
    expect(result.orders[0]?.itemSummary).toBe("2 items"); // Croissant + Baguette
    expect(result.orders[0]?.totalFormatted).toBe("€8.20");
  });

  it("returns correct totals for multiple completed orders", async () => {
    const orders = [
      {
        id: "order_001",
        customerId: ctx.customer.id,
        status: "delivered",
        pickupAddress: "Store",
        deliveryAddress: "Addr 1",
        notes: null,
        lineItems: [
          {
            inventoryItemId: "item_001",
            name: "Croissant",
            quantity: 1,
            priceCents: 350,
          },
        ],
        createdAt: new Date("2025-06-01"),
        updatedAt: new Date("2025-06-01"),
      },
      {
        id: "order_002",
        customerId: ctx.customer.id,
        status: "delivered",
        pickupAddress: "Store",
        deliveryAddress: "Addr 2",
        notes: null,
        lineItems: [
          {
            inventoryItemId: "item_002",
            name: "Baguette",
            quantity: 3,
            priceCents: 120,
          },
        ],
        createdAt: new Date("2025-06-02"),
        updatedAt: new Date("2025-06-02"),
      },
    ];

    const deliveries = [
      {
        id: "delivery_001",
        orderId: "order_001",
        driverId: "driver_001",
        status: "delivered",
        deliveredAt: new Date(),
      },
      {
        id: "delivery_002",
        orderId: "order_002",
        driverId: null,
        status: "delivered",
        deliveredAt: new Date(),
      },
    ];

    const drivers = [
      { id: "driver_001", name: "Bob Driver", email: "driver@example.com" },
    ];

    (db.query.order.findMany as ReturnType<typeof mock>).mockResolvedValue(
      orders
    );
    (db.query.delivery.findMany as ReturnType<typeof mock>).mockResolvedValue(
      deliveries
    );
    (db.query.user.findMany as ReturnType<typeof mock>).mockResolvedValue(
      drivers
    );

    const result = await call(revenueRouter.getLog, {}, { context: ctx });

    expect(result.summary.orderCount).toBe(2);
    expect(result.summary.totalRevenueCents).toBe(350 + 360); // 350 + 3*120
    expect(result.summary.totalRevenueFormatted).toBe("€7.10");
    expect(result.summary.avgOrderValueCents).toBe(355);

    expect(result.orders).toHaveLength(2);
    // First order has driver
    expect(result.orders[0]?.driverName).toBe("Bob Driver");
    // Second order has no driver → "Unassigned"
    expect(result.orders[1]?.driverName).toBe("Unassigned");
  });

  it("filters by date range", async () => {
    // The mock will be called with function-form where clause;
    // just verify the query runs and returns empty since mock returns []
    (db.query.order.findMany as ReturnType<typeof mock>).mockResolvedValue([]);

    const result = await call(
      revenueRouter.getLog,
      { dateFrom: "2025-06-01", dateTo: "2025-06-30" },
      { context: ctx }
    );

    expect(result.orders).toEqual([]);
  });

  it("returns multi-item summary correctly", async () => {
    const orderRow = {
      id: "order_001",
      customerId: ctx.customer.id,
      status: "delivered",
      pickupAddress: "Store",
      deliveryAddress: "Addr",
      notes: null,
      lineItems: [
        {
          inventoryItemId: "item_001",
          name: "Croissant",
          quantity: 1,
          priceCents: 350,
        },
        {
          inventoryItemId: "item_002",
          name: "Baguette",
          quantity: 2,
          priceCents: 120,
        },
        {
          inventoryItemId: "item_003",
          name: "Pain au chocolat",
          quantity: 1,
          priceCents: 380,
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (db.query.order.findMany as ReturnType<typeof mock>).mockResolvedValue([
      orderRow,
    ]);
    (db.query.delivery.findMany as ReturnType<typeof mock>).mockResolvedValue([
      {
        id: "delivery_001",
        orderId: "order_001",
        driverId: null,
        status: "delivered",
        deliveredAt: new Date(),
      },
    ]);
    (db.query.user.findMany as ReturnType<typeof mock>).mockResolvedValue([]);

    const result = await call(revenueRouter.getLog, {}, { context: ctx });

    expect(result.orders[0]?.itemSummary).toBe("3 items"); // More than 1 item → summary count
  });
});

// ==========================================================================
// revenue.exportCSV
// ==========================================================================

describe("revenue.exportCSV", () => {
  const ctx = {
    session: mockSession,
    customer: mockCustomer,
    role: "customer_admin",
  };

  it("produces CSV with headers and no data rows when empty", async () => {
    (db.query.order.findMany as ReturnType<typeof mock>).mockResolvedValue([]);

    const csv = await call(revenueRouter.exportCSV, {}, { context: ctx });

    const lines = csv.split("\n");
    // CSV headers are produced by headers.join(",") without individual quoting
    expect(lines[0]).toBe("Order ID,Date,Driver,Items,Total,Delivery Address");
    expect(lines).toHaveLength(1);
  });

  it("produces CSV with correct headers and data row for one order", async () => {
    const orderRow = {
      id: "order_001",
      customerId: ctx.customer.id,
      status: "delivered",
      pickupAddress: "Store",
      deliveryAddress: "123 Rue de Rivoli, Paris",
      notes: null,
      lineItems: [
        {
          inventoryItemId: "item_001",
          name: "Croissant",
          quantity: 1,
          priceCents: 350,
        },
      ],
      createdAt: new Date("2025-06-01T10:00:00Z"),
      updatedAt: new Date("2025-06-01"),
    };

    const deliveryRow = {
      id: "delivery_001",
      orderId: "order_001",
      driverId: "driver_001",
      status: "delivered",
      deliveredAt: new Date("2025-06-01T14:00:00Z"),
    };

    const driverRow = {
      id: "driver_001",
      name: "Bob Driver",
      email: "driver@example.com",
    };

    (db.query.order.findMany as ReturnType<typeof mock>).mockResolvedValue([
      orderRow,
    ]);
    (db.query.delivery.findMany as ReturnType<typeof mock>).mockResolvedValue([
      deliveryRow,
    ]);
    (db.query.user.findMany as ReturnType<typeof mock>).mockResolvedValue([
      driverRow,
    ]);

    const csv = await call(revenueRouter.exportCSV, {}, { context: ctx });

    const lines = csv.split("\n");
    expect(lines).toHaveLength(2); // header + 1 data row
    // CSV headers are produced by headers.join(",") without individual quoting
    expect(lines[0]).toBe("Order ID,Date,Driver,Items,Total,Delivery Address");
    expect(lines[1]).toContain("Bob Driver");
    expect(lines[1]).toContain("€3.50");
    expect(lines[1]).toContain("1× Croissant");
    expect(lines[1]).toContain("2025-06-01");
  });

  it("escapes CSV fields that contain quotes or commas", async () => {
    const orderRow = {
      id: "order_001",
      customerId: ctx.customer.id,
      status: "delivered",
      pickupAddress: "Store",
      deliveryAddress: '123 "Main Street", Paris',
      notes: null,
      lineItems: [
        {
          inventoryItemId: "item_001",
          name: "Croissant",
          quantity: 1,
          priceCents: 350,
        },
      ],
      createdAt: new Date("2025-06-01"),
      updatedAt: new Date("2025-06-01"),
    };
    const deliveryRow = {
      id: "delivery_001",
      orderId: "order_001",
      driverId: null,
      status: "delivered",
      deliveredAt: new Date(),
    };

    (db.query.order.findMany as ReturnType<typeof mock>).mockResolvedValue([
      orderRow,
    ]);
    (db.query.delivery.findMany as ReturnType<typeof mock>).mockResolvedValue([
      deliveryRow,
    ]);
    (db.query.user.findMany as ReturnType<typeof mock>).mockResolvedValue([]);

    const csv = await call(revenueRouter.exportCSV, {}, { context: ctx });

    const csvLines = csv.split("\n");
    expect(csvLines.length).toBeGreaterThanOrEqual(2);
    // The delivery address has a quote inside — should be escaped as ""
    expect(csvLines[1]).toContain('"123 ""Main Street"", Paris"');
  });
});

// ==========================================================================
// deliveries.accept
// ==========================================================================

describe("deliveries.accept", () => {
  const driverCtx = {
    session: mockDriverSession,
    role: "driver",
  };

  it("rejects with UNAUTHORIZED (401) when no session", async () => {
    await expect(
      call(
        deliveryRouter.accept,
        { deliveryId: "delivery_001" },
        { context: {} }
      )
    ).rejects.toHaveProperty("status", 401);
  });

  it("rejects with FORBIDDEN (403) when role is not driver", async () => {
    await expect(
      call(
        deliveryRouter.accept,
        { deliveryId: "delivery_001" },
        { context: { session: mockSession, role: "customer_admin" } }
      )
    ).rejects.toHaveProperty("status", 403);
  });

  it("rejects with NOT_FOUND when delivery does not exist or driver not assigned", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue(
      null
    );

    await expect(
      call(
        deliveryRouter.accept,
        { deliveryId: "nonexistent" },
        { context: driverCtx }
      )
    ).rejects.toHaveProperty("status", 404);
  });

  it("rejects with BAD_REQUEST when delivery is not in assigned status", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue({
      id: "delivery_001",
      orderId: "order_001",
      driverId: "driver_001",
      status: "in_transit",
      pickupAt: null,
      deliveredAt: null,
      proofPhotoUrl: null,
    });

    await expect(
      call(
        deliveryRouter.accept,
        { deliveryId: "delivery_001" },
        { context: driverCtx }
      )
    ).rejects.toHaveProperty("status", 400);
  });

  it("transitions from assigned to accepted", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>)
      // First call: validation finds assigned delivery
      .mockResolvedValueOnce({
        id: "delivery_001",
        orderId: "order_001",
        driverId: "driver_001",
        status: "assigned",
        pickupAt: null,
        deliveredAt: null,
        proofPhotoUrl: null,
      })
      // Second call: post-update returns delivery with accepted status
      .mockResolvedValueOnce({
        id: "delivery_001",
        orderId: "order_001",
        driverId: "driver_001",
        status: "accepted",
        pickupAt: null,
        deliveredAt: null,
        proofPhotoUrl: null,
        order: {
          id: "order_001",
          customerId: "cust_001",
          status: "pending",
          pickupAddress: "Store",
          deliveryAddress: "123 Rue de Rivoli, Paris",
          notes: null,
          lineItems: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

    const result = await call(
      deliveryRouter.accept,
      { deliveryId: "delivery_001" },
      { context: driverCtx }
    );

    expect(result).toMatchObject({ status: "accepted" });
    expect(result?.delivery?.status).toBe("accepted");
  });

  it("rejects empty delivery ID", async () => {
    await expect(
      call(deliveryRouter.accept, { deliveryId: "" }, { context: driverCtx })
    ).rejects.toThrow();
  });
});

// ==========================================================================
// deliveries.markPickedUp
// ==========================================================================

describe("deliveries.markPickedUp", () => {
  const driverCtx = {
    session: mockDriverSession,
    role: "driver",
  };

  it("rejects with UNAUTHORIZED (401) when no session", async () => {
    await expect(
      call(
        deliveryRouter.markPickedUp,
        { deliveryId: "delivery_001" },
        { context: {} }
      )
    ).rejects.toHaveProperty("status", 401);
  });

  it("rejects with FORBIDDEN (403) when role is not driver", async () => {
    await expect(
      call(
        deliveryRouter.markPickedUp,
        { deliveryId: "delivery_001" },
        { context: { session: mockSession, role: "customer_admin" } }
      )
    ).rejects.toHaveProperty("status", 403);
  });

  it("rejects with NOT_FOUND when delivery does not exist", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue(
      null
    );

    await expect(
      call(
        deliveryRouter.markPickedUp,
        { deliveryId: "nonexistent" },
        { context: driverCtx }
      )
    ).rejects.toHaveProperty("status", 404);
  });

  it("rejects with BAD_REQUEST when delivery is not in accepted status", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue({
      id: "delivery_001",
      orderId: "order_001",
      driverId: "driver_001",
      status: "assigned",
      pickupAt: null,
      deliveredAt: null,
      proofPhotoUrl: null,
    });

    await expect(
      call(
        deliveryRouter.markPickedUp,
        { deliveryId: "delivery_001" },
        { context: driverCtx }
      )
    ).rejects.toHaveProperty("status", 400);
  });

  it("transitions from accepted to in_transit and sets pickupAt", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>)
      // First call: validation finds accepted delivery
      .mockResolvedValueOnce({
        id: "delivery_001",
        orderId: "order_001",
        driverId: "driver_001",
        status: "accepted",
        pickupAt: null,
        deliveredAt: null,
        proofPhotoUrl: null,
      })
      // Second call: post-update returns delivery with in_transit status
      .mockResolvedValueOnce({
        id: "delivery_001",
        orderId: "order_001",
        driverId: "driver_001",
        status: "in_transit",
        pickupAt: new Date(),
        deliveredAt: null,
        proofPhotoUrl: null,
        order: {
          id: "order_001",
          customerId: "cust_001",
          status: "pending",
          pickupAddress: "Store",
          deliveryAddress: "123 Rue de Rivoli, Paris",
          notes: null,
          lineItems: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

    const result = await call(
      deliveryRouter.markPickedUp,
      { deliveryId: "delivery_001" },
      { context: driverCtx }
    );

    expect(result).toMatchObject({ status: "in_transit" });
    expect(result?.delivery?.status).toBe("in_transit");
  });

  it("rejects empty delivery ID", async () => {
    await expect(
      call(
        deliveryRouter.markPickedUp,
        { deliveryId: "" },
        { context: driverCtx }
      )
    ).rejects.toThrow();
  });
});

// ==========================================================================
// deliveries.markDelivered
// ==========================================================================

describe("deliveries.markDelivered", () => {
  const driverCtx = {
    session: mockDriverSession,
    role: "driver",
  };

  it("rejects with UNAUTHORIZED (401) when no session", async () => {
    await expect(
      call(
        deliveryRouter.markDelivered,
        { deliveryId: "delivery_001" },
        { context: {} }
      )
    ).rejects.toHaveProperty("status", 401);
  });

  it("rejects with FORBIDDEN (403) when role is not driver", async () => {
    await expect(
      call(
        deliveryRouter.markDelivered,
        { deliveryId: "delivery_001" },
        { context: { session: mockSession, role: "customer_admin" } }
      )
    ).rejects.toHaveProperty("status", 403);
  });

  it("rejects with NOT_FOUND when delivery does not exist", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue(
      null
    );

    await expect(
      call(
        deliveryRouter.markDelivered,
        { deliveryId: "nonexistent" },
        { context: driverCtx }
      )
    ).rejects.toHaveProperty("status", 404);
  });

  it("rejects with BAD_REQUEST when delivery is not in in_transit status", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue({
      id: "delivery_001",
      orderId: "order_001",
      driverId: "driver_001",
      status: "accepted",
      pickupAt: null,
      deliveredAt: null,
      proofPhotoUrl: null,
    });

    await expect(
      call(
        deliveryRouter.markDelivered,
        { deliveryId: "delivery_001" },
        { context: driverCtx }
      )
    ).rejects.toHaveProperty("status", 400);
  });

  it("transitions from in_transit to delivered and updates Order status", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>)
      // First call: validation finds in_transit delivery with order
      .mockResolvedValueOnce({
        id: "delivery_001",
        orderId: "order_001",
        driverId: "driver_001",
        status: "in_transit",
        pickupAt: new Date(),
        deliveredAt: null,
        proofPhotoUrl: null,
        order: {
          id: "order_001",
          customerId: "cust_001",
          status: "picked_up",
          pickupAddress: "Store",
          deliveryAddress: "123 Rue de Rivoli, Paris",
          notes: null,
          lineItems: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      })
      // Second call: post-update returns delivery with delivered status
      .mockResolvedValueOnce({
        id: "delivery_001",
        orderId: "order_001",
        driverId: "driver_001",
        status: "delivered",
        pickupAt: new Date(),
        deliveredAt: new Date(),
        proofPhotoUrl: null,
        order: {
          id: "order_001",
          customerId: "cust_001",
          status: "delivered",
          pickupAddress: "Store",
          deliveryAddress: "123 Rue de Rivoli, Paris",
          notes: null,
          lineItems: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

    const result = await call(
      deliveryRouter.markDelivered,
      { deliveryId: "delivery_001" },
      { context: driverCtx }
    );

    expect(result).toMatchObject({ status: "delivered" });
    expect(result?.delivery?.status).toBe("delivered");
    expect(result?.delivery?.order?.status).toBe("delivered");
    expect(result?.deliveredAt).toBeInstanceOf(Date);
  });

  it("rejects empty delivery ID", async () => {
    await expect(
      call(
        deliveryRouter.markDelivered,
        { deliveryId: "" },
        { context: driverCtx }
      )
    ).rejects.toThrow();
  });
});

// ==========================================================================
// billing.getCustomerPlans
// ==========================================================================

describe("billing.getCustomerPlans", () => {
  const platformCtx = {
    session: mockSession,
    role: "platform_admin",
  };

  it("rejects with UNAUTHORIZED (401) when no session", async () => {
    await expect(
      call(billingRouter.getCustomerPlans, {}, { context: {} })
    ).rejects.toHaveProperty("status", 401);
  });

  it("rejects with FORBIDDEN (403) when role is not platform_admin", async () => {
    await expect(
      call(
        billingRouter.getCustomerPlans,
        {},
        {
          context: { session: mockSession, role: "customer_admin" },
        }
      )
    ).rejects.toHaveProperty("status", 403);
  });

  it("returns hardcoded Free Trial plans for platform admin", async () => {
    const result = await call(
      billingRouter.getCustomerPlans,
      {},
      { context: platformCtx }
    );

    expect(Array.isArray(result)).toBe(true);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      customerId: "all",
      plan: "Free Trial",
      status: "active",
    });
  });
});

// ==========================================================================
// uploads.uploadProofPhoto
// ==========================================================================

describe("uploads.uploadProofPhoto", () => {
  const driverCtx = {
    session: mockDriverSession,
    role: "driver",
  };

  it("rejects with UNAUTHORIZED (401) when no session", async () => {
    await expect(
      call(
        uploadRouter.uploadProofPhoto,
        {
          deliveryId: "delivery_001",
          photoUrl: "https://example.com/photo.jpg",
        },
        { context: {} }
      )
    ).rejects.toHaveProperty("status", 401);
  });

  it("rejects with FORBIDDEN (403) when role is not driver", async () => {
    await expect(
      call(
        uploadRouter.uploadProofPhoto,
        {
          deliveryId: "delivery_001",
          photoUrl: "https://example.com/photo.jpg",
        },
        { context: { session: mockSession, role: "customer_admin" } }
      )
    ).rejects.toHaveProperty("status", 403);
  });

  it("rejects with NOT_FOUND when delivery does not exist or driver not assigned", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue(
      null
    );

    await expect(
      call(
        uploadRouter.uploadProofPhoto,
        {
          deliveryId: "nonexistent",
          photoUrl: "https://example.com/photo.jpg",
        },
        { context: driverCtx }
      )
    ).rejects.toMatchObject({
      status: 404,
      message: "Delivery not found or you are not assigned to this delivery.",
    });
  });

  it("returns saved when photo URL is uploaded successfully", async () => {
    (db.query.delivery.findFirst as ReturnType<typeof mock>).mockResolvedValue({
      id: "delivery_001",
      orderId: "order_001",
      driverId: "driver_001",
      status: "picked_up",
    });

    const result = await call(
      uploadRouter.uploadProofPhoto,
      { deliveryId: "delivery_001", photoUrl: "https://example.com/proof.jpg" },
      { context: driverCtx }
    );

    expect(result).toEqual({
      status: "saved",
      photoUrl: "https://example.com/proof.jpg",
    });
  });

  it("rejects invalid URL format", async () => {
    await expect(
      call(
        uploadRouter.uploadProofPhoto,
        { deliveryId: "delivery_001", photoUrl: "not-a-url" },
        { context: driverCtx }
      )
    ).rejects.toThrow();
  });

  it("rejects empty delivery ID", async () => {
    await expect(
      call(
        uploadRouter.uploadProofPhoto,
        { deliveryId: "", photoUrl: "https://example.com/photo.jpg" },
        { context: driverCtx }
      )
    ).rejects.toThrow();
  });
});
