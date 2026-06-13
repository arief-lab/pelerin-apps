import { db, order } from "@pèlerin-apps/db";
import { and, eq, gte, lte } from "drizzle-orm";
import { z } from "zod";

import { customerProcedure } from "../index";

function formatEur(cents: number): string {
  return `€${(cents / 100).toFixed(2)}`;
}

function escapeCsv(val: string): string {
  const escaped = val.replace(/"/g, '""');
  return `"${escaped}"`;
}

interface DriverResult {
  email: string;
  id: string;
  name: string;
}

interface RevenueLineItem {
  inventoryItemId: string;
  name: string;
  priceCents: number;
  quantity: number;
}

interface RevenueOrder {
  completedAt: Date | null;
  deliveryAddress: string;
  driverName: string;
  id: string;
  itemSummary: string;
  items: Array<{
    name: string;
    priceCents: number;
    quantity: number;
  }>;
  totalCents: number;
  totalFormatted: string;
}

export interface RevenueLogResult {
  orders: RevenueOrder[];
  summary: {
    avgOrderValueCents: number;
    avgOrderValueFormatted: string;
    orderCount: number;
    totalRevenueCents: number;
    totalRevenueFormatted: string;
  };
}

function buildItemSummary(lineItems: RevenueLineItem[]): string {
  if (!lineItems || lineItems.length === 0) {
    return "—";
  }
  if (lineItems.length === 1) {
    const item = lineItems[0];
    if (!item) {
      return "1 item";
    }
    return `${item.quantity}× ${item.name}`;
  }
  return `${lineItems.length} items`;
}

function sumLineItems(lineItems: RevenueLineItem[]): number {
  if (!lineItems) {
    return 0;
  }
  return lineItems.reduce(
    (sum, item) => sum + item.priceCents * item.quantity,
    0
  );
}

function deliveredConditions(
  customerId: string,
  dateFrom?: string,
  dateTo?: string
) {
  const conditions = [
    eq(order.customerId, customerId),
    eq(order.status, "delivered"),
  ];

  if (dateFrom) {
    conditions.push(gte(order.createdAt, new Date(dateFrom)));
  }
  if (dateTo) {
    const endDate = new Date(dateTo);
    endDate.setHours(23, 59, 59, 999);
    conditions.push(lte(order.createdAt, endDate));
  }

  return and(...conditions);
}

async function fetchCompletedOrders(
  customerId: string,
  dateFrom?: string,
  dateTo?: string
) {
  const where = deliveredConditions(customerId, dateFrom, dateTo);

  const ordersRaw = await db.query.order.findMany({
    where: () => where,
    orderBy: (order, { desc }) => desc(order.createdAt),
  });

  const orderIds = ordersRaw.map((o) => o.id);
  const deliveriesRaw =
    orderIds.length > 0
      ? await db.query.delivery.findMany({
          where: (delivery, { inArray }) => inArray(delivery.orderId, orderIds),
        })
      : [];

  const deliveryByOrderId = new Map(deliveriesRaw.map((d) => [d.orderId, d]));

  const driverIds = deliveriesRaw
    .map((d) => d.driverId)
    .filter((id): id is string => id !== null);
  const uniqueDriverIds = [...new Set(driverIds)];

  const driverRecords =
    uniqueDriverIds.length > 0
      ? await db.query.user.findMany({
          where: (user, { inArray }) => inArray(user.id, uniqueDriverIds),
          columns: {
            email: true,
            id: true,
            name: true,
          },
        })
      : [];

  const driverById = new Map(
    (driverRecords as DriverResult[]).map((d) => [d.id, d])
  );

  return { deliveryByOrderId, driverById, ordersRaw };
}

export const revenueRouter = {
  getLog: customerProcedure
    .input(
      z.object({
        dateFrom: z.string().optional(),
        dateTo: z.string().optional(),
      })
    )
    .handler(async ({ context, input }): Promise<RevenueLogResult> => {
      const { ordersRaw, deliveryByOrderId, driverById } =
        await fetchCompletedOrders(
          context.customer.id,
          input.dateFrom ?? undefined,
          input.dateTo ?? undefined
        );

      const orders: RevenueOrder[] = ordersRaw.map((orderRow) => {
        const lineItems = (orderRow.lineItems ?? []) as RevenueLineItem[];
        const deliveryRow = deliveryByOrderId.get(orderRow.id);
        const driverRow = deliveryRow?.driverId
          ? driverById.get(deliveryRow.driverId)
          : null;

        return {
          completedAt: deliveryRow?.deliveredAt ?? null,
          deliveryAddress: orderRow.deliveryAddress,
          driverName: driverRow?.name ?? "Unassigned",
          id: orderRow.id,
          itemSummary: buildItemSummary(lineItems),
          items: lineItems.map((item) => ({
            name: item.name,
            priceCents: item.priceCents,
            quantity: item.quantity,
          })),
          totalCents: sumLineItems(lineItems),
          totalFormatted: formatEur(sumLineItems(lineItems)),
        };
      });

      const totalRevenueCents = orders.reduce(
        (sum, orderRow) => sum + orderRow.totalCents,
        0
      );
      const orderCount = orders.length;
      const avgOrderValueCents =
        orderCount > 0 ? Math.round(totalRevenueCents / orderCount) : 0;

      return {
        orders,
        summary: {
          avgOrderValueCents,
          avgOrderValueFormatted: formatEur(avgOrderValueCents),
          orderCount,
          totalRevenueCents,
          totalRevenueFormatted: formatEur(totalRevenueCents),
        },
      };
    }),

  exportCSV: customerProcedure
    .input(
      z.object({
        dateFrom: z.string().optional(),
        dateTo: z.string().optional(),
      })
    )
    .handler(async ({ context, input }): Promise<string> => {
      const { ordersRaw, deliveryByOrderId, driverById } =
        await fetchCompletedOrders(
          context.customer.id,
          input.dateFrom ?? undefined,
          input.dateTo ?? undefined
        );

      const headers = [
        "Order ID",
        "Date",
        "Driver",
        "Items",
        "Total",
        "Delivery Address",
      ];

      const csvRows = ordersRaw.map((orderRow) => {
        const lineItems = (orderRow.lineItems ?? []) as RevenueLineItem[];
        const deliveryRow = deliveryByOrderId.get(orderRow.id);
        const driverRow = deliveryRow?.driverId
          ? driverById.get(deliveryRow.driverId)
          : null;

        const date = orderRow.createdAt
          ? new Date(orderRow.createdAt).toISOString().split("T")[0]
          : "";
        const driverName: string = driverRow ? driverRow.name : "Unassigned";
        const itemsStr = buildItemSummary(lineItems);
        const total = formatEur(sumLineItems(lineItems));

        return [
          orderRow.id,
          date,
          driverName,
          itemsStr,
          total,
          orderRow.deliveryAddress,
        ]
          .map((v) => escapeCsv(String(v)))
          .join(",");
      });

      return [headers.join(","), ...csvRows].join("\n");
    }),
};
