import { db, pushSubscription } from "@pèlerin-apps/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { customerProcedure, driverProcedure } from "../index";

export const notificationRouter = {
  /** Subscribe a device to push notifications for the current user */
  subscribe: driverProcedure
    .input(
      z.object({
        subscription: z.object({
          endpoint: z.string().url(),
          expirationTime: z.number().nullable(),
          keys: z.object({
            p256dh: z.string(),
            auth: z.string(),
          }),
        }),
        deviceLabel: z.string().max(200).optional(),
      })
    )
    .handler(async ({ context, input }) => {
      const userId = context.session.user.id;
      const endpoint = input.subscription.endpoint;

      // Find existing subscription with this endpoint for this user
      // (subscription is a JSONB column, so we use raw SQL to access endpoint)
      const allUserSubs = await db.query.pushSubscription.findMany({
        where: eq(pushSubscription.userId, userId),
      });
      const existing = allUserSubs.find(
        (s) => s.subscription.endpoint === endpoint
      );

      if (existing) {
        // Update existing subscription (keys may have rotated)
        await db
          .update(pushSubscription)
          .set({
            subscription: input.subscription,
            deviceLabel: input.deviceLabel ?? existing.deviceLabel,
            userAgent: context.session.session?.userAgent ?? existing.userAgent,
          })
          .where(eq(pushSubscription.id, existing.id));

        return { status: "updated" as const, id: existing.id };
      }

      const id = crypto.randomUUID();
      await db.insert(pushSubscription).values({
        id,
        userId,
        subscription: input.subscription,
        deviceLabel: input.deviceLabel,
        userAgent: context.session.session?.userAgent ?? null,
      });

      return { status: "subscribed" as const, id };
    }),

  /** Unsubscribe a device from push notifications */
  unsubscribe: driverProcedure
    .input(
      z.object({
        endpoint: z.string().url(),
      })
    )
    .handler(async ({ context, input }) => {
      const userId = context.session.user.id;

      // Find by user, then filter subscription by endpoint in memory
      const allUserSubs = await db.query.pushSubscription.findMany({
        where: eq(pushSubscription.userId, userId),
      });
      const match = allUserSubs.find(
        (s) => s.subscription.endpoint === input.endpoint
      );

      if (match) {
        await db
          .delete(pushSubscription)
          .where(eq(pushSubscription.id, match.id));
      }

      return { status: "unsubscribed" as const };
    }),

  /** List all subscribed devices for the current user */
  listSubscriptions: driverProcedure.handler(async ({ context }) => {
    const userId = context.session.user.id;
    const subscriptions = await db.query.pushSubscription.findMany({
      where: eq(pushSubscription.userId, userId),
    });

    return subscriptions.map((s) => ({
      id: s.id,
      deviceLabel: s.deviceLabel,
      createdAt: s.createdAt,
    }));
  }),

  /** Subscribe a customer device to push notifications */
  subscribeCustomer: customerProcedure
    .input(
      z.object({
        subscription: z.object({
          endpoint: z.string().url(),
          expirationTime: z.number().nullable(),
          keys: z.object({
            p256dh: z.string(),
            auth: z.string(),
          }),
        }),
        deviceLabel: z.string().max(200).optional(),
      })
    )
    .handler(async ({ context, input }) => {
      const userId = context.session.user.id;
      const endpoint = input.subscription.endpoint;

      // Find existing subscription with this endpoint for this user
      const allUserSubs = await db.query.pushSubscription.findMany({
        where: eq(pushSubscription.userId, userId),
      });
      const existing = allUserSubs.find(
        (s) => s.subscription.endpoint === endpoint
      );

      if (existing) {
        await db
          .update(pushSubscription)
          .set({
            subscription: input.subscription,
            deviceLabel: input.deviceLabel ?? existing.deviceLabel,
          })
          .where(eq(pushSubscription.id, existing.id));

        return { status: "updated" as const, id: existing.id };
      }

      const id = crypto.randomUUID();
      await db.insert(pushSubscription).values({
        id,
        userId,
        subscription: input.subscription,
        deviceLabel: input.deviceLabel ?? null,
        userAgent: null,
      });

      return { status: "subscribed" as const, id };
    }),

  /** Unsubscribe a customer device */
  unsubscribeCustomer: customerProcedure
    .input(z.object({ endpoint: z.string().url() }))
    .handler(async ({ context, input }) => {
      const userId = context.session.user.id;

      const allUserSubs = await db.query.pushSubscription.findMany({
        where: eq(pushSubscription.userId, userId),
      });
      const match = allUserSubs.find(
        (s) => s.subscription.endpoint === input.endpoint
      );

      if (match) {
        await db
          .delete(pushSubscription)
          .where(eq(pushSubscription.id, match.id));
      }

      return { status: "unsubscribed" as const };
    }),
};
