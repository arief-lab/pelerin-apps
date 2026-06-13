import { db, delivery, order } from "@pèlerin-apps/db";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { customerProcedure, driverProcedure } from "../index";

function hashToFloat(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    // biome-ignore lint/suspicious/noBitwiseOperators: Intentional bitwise hash for deterministic float generation
    hash = (hash << 5) - hash + char;
    // biome-ignore lint/suspicious/noBitwiseOperators: Intentional bitwise int32 conversion
    hash |= 0; // Convert to 32-bit int
  }
  return Math.abs(hash) / 0x7f_ff_ff_ff;
}

const BASE_LAT = 48.8566;
const BASE_LNG = 2.3522;
const SPREAD = 0.05;

function mockCoords(seed: string): [number, number] {
  const latOffset = (hashToFloat(`${seed}-lat`) - 0.5) * 2 * SPREAD;
  const lngOffset = (hashToFloat(`${seed}-lng`) - 0.5) * 2 * SPREAD;
  return [BASE_LNG + lngOffset, BASE_LAT + latOffset];
}

function mockDriverPosition(
  pickupCoords: [number, number],
  deliveryCoords: [number, number],
  customerId: string,
  deliveryId: string
): { lat: number; lng: number } {
  const now = Date.now();
  const progress = (Math.sin(now / 15_000) + 1) / 2;
  const seed = `${customerId}-${deliveryId}`;
  const wobble = (hashToFloat(`wobble-${seed}`) - 0.5) * 0.005;

  const lng =
    pickupCoords[0] + (deliveryCoords[0] - pickupCoords[0]) * progress + wobble;
  const lat =
    pickupCoords[1] + (deliveryCoords[1] - pickupCoords[1]) * progress + wobble;

  return { lat, lng };
}

export const deliveryRouter = {
  /** List deliveries assigned to the current driver */
  listForDriver: driverProcedure.handler(async ({ context }) => {
    const driverId = context.session.user.id;
    const rows = await db.query.delivery.findMany({
      where: eq(delivery.driverId, driverId),
      with: {
        order: {
          with: {
            customer: true,
          },
        },
      },
      orderBy: (delivery, { desc }) => desc(delivery.status),
    });

    return rows.map((d) => ({
      id: d.id,
      status: d.status,
      pickupAddress: d.order.pickupAddress,
      deliveryAddress: d.order.deliveryAddress,
      proofPhotoUrl: d.proofPhotoUrl,
      orderStatus: d.order.status,
      orderId: d.order.id,
      customerName: d.order.customer?.name ?? null,
      createdAt: d.order.createdAt,
    }));
  }),

  /** Get a single delivery with order details (must be assigned to this driver) */
  getForDriver: driverProcedure
    .input(
      z.object({
        deliveryId: z.string().min(1, "Delivery ID is required"),
      })
    )
    .handler(async ({ context, input }) => {
      const driverId = context.session.user.id;
      const deliveryRow = await db.query.delivery.findFirst({
        where: and(
          eq(delivery.id, input.deliveryId),
          eq(delivery.driverId, driverId)
        ),
        with: {
          order: {
            with: {
              customer: true,
            },
          },
        },
      });

      if (!deliveryRow) {
        return null;
      }

      const orderRow = deliveryRow.order;

      const pickupCoords = mockCoords(
        `${orderRow.customerId}-pickup-${orderRow.pickupAddress}`
      );
      const deliveryCoords = mockCoords(
        `${orderRow.customerId}-delivery-${orderRow.deliveryAddress}`
      );

      return {
        id: deliveryRow.id,
        status: deliveryRow.status,
        proofPhotoUrl: deliveryRow.proofPhotoUrl,
        pickupAt: deliveryRow.pickupAt,
        deliveredAt: deliveryRow.deliveredAt,
        pickupLat: pickupCoords[1],
        pickupLng: pickupCoords[0],
        deliveryLat: deliveryCoords[1],
        deliveryLng: deliveryCoords[0],
        createdAt: orderRow.createdAt,
        customerName: deliveryRow.order.customer?.name ?? null,
        order: {
          id: orderRow.id,
          status: orderRow.status,
          pickupAddress: orderRow.pickupAddress,
          deliveryAddress: orderRow.deliveryAddress,
          notes: orderRow.notes,
          lineItems: orderRow.lineItems,
          createdAt: orderRow.createdAt,
        },
      };
    }),

  /** Accept an assigned delivery — transitions assigned → accepted */
  accept: driverProcedure
    .input(
      z.object({
        deliveryId: z.string().min(1, "Delivery ID is required"),
      })
    )
    .handler(async ({ context, input, errors }) => {
      const driverId = context.session.user.id;
      const deliveryRow = await db.query.delivery.findFirst({
        where: and(
          eq(delivery.id, input.deliveryId),
          eq(delivery.driverId, driverId)
        ),
      });

      if (!deliveryRow) {
        throw errors.NOT_FOUND({
          message: "Delivery not found",
        });
      }

      if (deliveryRow.status !== "assigned") {
        throw errors.BAD_REQUEST({
          message: `Cannot accept delivery in status '${deliveryRow.status}'. Expected 'assigned'.`,
        });
      }

      await db
        .update(delivery)
        .set({ status: "accepted" })
        .where(eq(delivery.id, input.deliveryId));

      const updated = await db.query.delivery.findFirst({
        where: eq(delivery.id, input.deliveryId),
        with: { order: true },
      });

      return { status: "accepted" as const, delivery: updated };
    }),

  /** Mark a delivery as picked up — transitions accepted → in_transit */
  markPickedUp: driverProcedure
    .input(
      z.object({
        deliveryId: z.string().min(1, "Delivery ID is required"),
      })
    )
    .handler(async ({ context, input, errors }) => {
      const driverId = context.session.user.id;
      const deliveryRow = await db.query.delivery.findFirst({
        where: and(
          eq(delivery.id, input.deliveryId),
          eq(delivery.driverId, driverId)
        ),
      });

      if (!deliveryRow) {
        throw errors.NOT_FOUND({
          message: "Delivery not found",
        });
      }

      if (deliveryRow.status !== "accepted") {
        throw errors.BAD_REQUEST({
          message: `Cannot mark delivery as picked up in status '${deliveryRow.status}'. Expected 'accepted'.`,
        });
      }

      await db
        .update(delivery)
        .set({
          status: "in_transit",
          pickupAt: new Date(),
        })
        .where(eq(delivery.id, input.deliveryId));

      const updated = await db.query.delivery.findFirst({
        where: eq(delivery.id, input.deliveryId),
        with: { order: true },
      });

      return { status: "in_transit" as const, delivery: updated };
    }),

  /** Mark a delivery as delivered — transitions in_transit → delivered */
  markDelivered: driverProcedure
    .input(
      z.object({
        deliveryId: z.string().min(1, "Delivery ID is required"),
      })
    )
    .handler(async ({ context, input, errors }) => {
      const driverId = context.session.user.id;
      const deliveryRow = await db.query.delivery.findFirst({
        where: and(
          eq(delivery.id, input.deliveryId),
          eq(delivery.driverId, driverId)
        ),
        with: { order: true },
      });

      if (!deliveryRow) {
        throw errors.NOT_FOUND({
          message: "Delivery not found",
        });
      }

      if (deliveryRow.status !== "in_transit") {
        throw errors.BAD_REQUEST({
          message: `Cannot mark delivery as delivered in status '${deliveryRow.status}'. Expected 'in_transit'.`,
        });
      }

      const now = new Date();

      await db
        .update(delivery)
        .set({
          status: "delivered",
          deliveredAt: now,
        })
        .where(eq(delivery.id, input.deliveryId));

      // Also update the parent Order status
      await db
        .update(order)
        .set({ status: "delivered" })
        .where(eq(order.id, deliveryRow.order.id));

      const updated = await db.query.delivery.findFirst({
        where: eq(delivery.id, input.deliveryId),
        with: { order: true },
      });

      return {
        status: "delivered" as const,
        deliveredAt: now,
        delivery: updated,
      };
    }),

  getDriverPosition: customerProcedure
    .input(
      z.object({
        deliveryId: z.string().min(1, "Delivery ID is required"),
      })
    )
    .handler(async ({ context, input }) => {
      const deliveryRow = await db.query.delivery.findFirst({
        where: (delivery, { eq }) => eq(delivery.id, input.deliveryId),
        with: {
          order: true,
        },
      });

      if (!deliveryRow) {
        return null;
      }

      if (deliveryRow.order.customerId !== context.customer.id) {
        return null;
      }

      if (!deliveryRow.driverId) {
        return null;
      }

      const pickupCoords = mockCoords(
        `${deliveryRow.order.customerId}-pickup-${deliveryRow.order.pickupAddress}`
      );
      const deliveryCoords = mockCoords(
        `${deliveryRow.order.customerId}-delivery-${deliveryRow.order.deliveryAddress}`
      );

      const position = mockDriverPosition(
        pickupCoords,
        deliveryCoords,
        deliveryRow.order.customerId,
        input.deliveryId
      );

      return {
        lat: position.lat,
        lng: position.lng,
        pickupLat: pickupCoords[1],
        pickupLng: pickupCoords[0],
        deliveryLat: deliveryCoords[1],
        deliveryLng: deliveryCoords[0],
        updatedAt: new Date().toISOString(),
      };
    }),
};
