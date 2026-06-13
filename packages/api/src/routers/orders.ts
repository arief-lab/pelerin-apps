import { db, delivery, order } from "@pèlerin-apps/db";
import { and, eq, ilike, or, type SQL, sql } from "drizzle-orm";
import { z } from "zod";

import { customerProcedure, publicProcedure } from "../index";

export const orderRouter = {
  list: customerProcedure
    .input(
      z.object({
        status: z
          .enum(["pending", "picked_up", "delivered", "cancelled"])
          .optional(),
        search: z.string().max(200).optional(),
        page: z.number().int().min(1).default(1),
        pageSize: z.number().int().min(1).max(100).default(10),
      })
    )
    .handler(async ({ context, input }) => {
      const conditions: SQL<unknown>[] = [
        eq(order.customerId, context.customer.id),
      ];

      if (input.status) {
        conditions.push(eq(order.status, input.status));
      }

      if (input.search) {
        conditions.push(
          or(
            ilike(order.pickupAddress, `%${input.search}%`),
            ilike(order.deliveryAddress, `%${input.search}%`)
          ) as SQL<unknown>
        );
      }

      const where = and(...conditions);

      const [rows, countResult] = await Promise.all([
        db.query.order.findMany({
          where: () => where,
          orderBy: (order, { desc }) => desc(order.createdAt),
          limit: input.pageSize,
          offset: (input.page - 1) * input.pageSize,
        }),
        db.select({ count: sql<number>`count(*)` }).from(order).where(where),
      ]);

      return {
        orders: rows,
        total: Number(countResult[0]?.count ?? 0),
        page: input.page,
        pageSize: input.pageSize,
      };
    }),

  create: customerProcedure
    .input(
      z.object({
        pickupAddress: z.string().min(1, "Pickup address is required"),
        deliveryAddress: z.string().min(1, "Delivery address is required"),
        notes: z.string().optional(),
        lineItems: z
          .array(
            z.object({
              inventoryItemId: z.string().min(1),
              name: z.string().min(1),
              quantity: z.number().int().min(1),
              priceCents: z.number().int().min(0),
            })
          )
          .optional(),
      })
    )
    .handler(async ({ context, input }) => {
      const orderId = crypto.randomUUID();
      const deliveryId = crypto.randomUUID();

      await db.transaction(async (tx) => {
        await tx.insert(order).values({
          id: orderId,
          customerId: context.customer.id,
          status: "pending",
          pickupAddress: input.pickupAddress,
          deliveryAddress: input.deliveryAddress,
          notes: input.notes ?? null,
          lineItems: input.lineItems ?? null,
        });

        await tx.insert(delivery).values({
          id: deliveryId,
          orderId,
          status: "pending",
        });
      });

      const created = await db.query.order.findFirst({
        where: (order, { eq }) => eq(order.id, orderId),
        with: {
          customer: true,
        },
      });

      // The record was just inserted in the transaction above
      // biome-ignore lint/style/noNonNullAssertion: Record was just inserted in the transaction above
      return created!;
    }),

  getById: customerProcedure
    .input(z.object({ id: z.string().min(1) }))
    .handler(async ({ context, input }) => {
      const row = await db.query.order.findFirst({
        where: (order, { eq, and }) =>
          and(
            eq(order.id, input.id),
            eq(order.customerId, context.customer.id)
          ),
        with: {
          customer: true,
        },
      });

      if (!row) {
        return null;
      }

      const deliveryRow = await db.query.delivery.findFirst({
        where: (delivery, { eq }) => eq(delivery.orderId, input.id),
        with: {
          driver: true,
        },
      });

      return { order: row, delivery: deliveryRow ?? null };
    }),

  assignDriver: customerProcedure
    .input(
      z.object({
        orderId: z.string().min(1),
        driverId: z.string().min(1),
      })
    )
    .handler(async ({ context, input, errors }) => {
      // Verify order belongs to this customer
      const existingOrder = await db.query.order.findFirst({
        where: (order, { eq, and }) =>
          and(
            eq(order.id, input.orderId),
            eq(order.customerId, context.customer.id)
          ),
      });

      if (!existingOrder) {
        throw errors.NOT_FOUND({
          message: "Order not found",
        });
      }

      // Verify driver belongs to this customer
      const driver = await db.query.user.findFirst({
        where: (user, { eq, and }) =>
          and(
            eq(user.id, input.driverId),
            eq(user.customerId, context.customer.id),
            eq(user.role, "driver")
          ),
      });

      if (!driver) {
        throw errors.NOT_FOUND({
          message: "Driver not found",
        });
      }

      // Find the linked delivery record
      const deliveryRow = await db.query.delivery.findFirst({
        where: (delivery, { eq }) => eq(delivery.orderId, input.orderId),
      });

      if (!deliveryRow) {
        throw errors.BAD_REQUEST({
          message: "No delivery record found for this order",
        });
      }

      // Update delivery with driver and set status to assigned
      await db
        .update(delivery)
        .set({
          driverId: input.driverId,
          status: "assigned",
        })
        .where(eq(delivery.id, deliveryRow.id));

      const updated = await db.query.delivery.findFirst({
        where: (delivery, { eq }) => eq(delivery.id, deliveryRow.id),
        with: {
          driver: true,
        },
      });

      return {
        status: "assigned" as const,
        // biome-ignore lint/style/noNonNullAssertion: Delivery was just updated in the statement above
        delivery: updated!,
      };
    }),

  track: publicProcedure
    .input(z.object({ orderId: z.string().min(1) }))
    .handler(async ({ input }) => {
      const row = await db.query.order.findFirst({
        where: (order, { eq }) => eq(order.id, input.orderId),
        with: {
          customer: true,
        },
      });

      if (!row) {
        return null;
      }

      const deliveryRow = await db.query.delivery.findFirst({
        where: (delivery, { eq }) => eq(delivery.orderId, input.orderId),
      });

      return { order: row, delivery: deliveryRow ?? null };
    }),
};
