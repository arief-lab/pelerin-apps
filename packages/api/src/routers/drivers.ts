import { db, driverInvite, user } from "@pèlerin-apps/db";
import { and, eq, ilike, or, type SQL, sql } from "drizzle-orm";
import { z } from "zod";

import { customerProcedure, publicProcedure } from "../index";

export const driverRouter = {
  list: customerProcedure
    .input(
      z
        .object({
          search: z.string().max(200).optional(),
          page: z.number().int().min(1).optional(),
          pageSize: z.number().int().min(1).max(100).optional(),
        })
        .optional()
    )
    .handler(async ({ context, input }) => {
      // Build conditions for driver filtering
      const conditions: SQL<unknown>[] = [
        eq(user.customerId, context.customer.id),
        eq(user.role, "driver"),
      ];

      if (input?.search) {
        conditions.push(
          or(
            ilike(user.name, `%${input.search}%`),
            ilike(user.email, `%${input.search}%`)
          ) as SQL<unknown>
        );
      }

      const where = and(...conditions);

      // Parallel: fetch paginated drivers + count + invites
      const [drivers, countResult, invites] = await Promise.all([
        db.query.user.findMany({
          where: () => where,
          columns: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
          },
          orderBy: (user, { desc }) => desc(user.createdAt),
          ...(input?.page && input?.pageSize
            ? {
                limit: input.pageSize,
                offset: (input.page - 1) * input.pageSize,
              }
            : {}),
        }),
        db.select({ count: sql<number>`count(*)` }).from(user).where(where),
        db.query.driverInvite.findMany({
          where: eq(driverInvite.customerId, context.customer.id),
          orderBy: (invite, { desc }) => desc(invite.createdAt),
        }),
      ]);

      // Get delivery counts per driver
      const driverIds = drivers.map((d) => d.id);
      const countByDriver = new Map<string, number>();

      if (driverIds.length > 0) {
        const deliveryCounts = await db.query.delivery.findMany({
          where: (delivery, { inArray }) =>
            inArray(delivery.driverId, driverIds),
          columns: {
            driverId: true,
            id: true,
          },
        });

        for (const d of deliveryCounts) {
          if (d.driverId) {
            countByDriver.set(
              d.driverId,
              (countByDriver.get(d.driverId) ?? 0) + 1
            );
          }
        }
      }

      return {
        drivers: drivers.map((d) => ({
          ...d,
          status: "active" as const,
          deliveryCount: countByDriver.get(d.id) ?? 0,
        })),
        total: Number(countResult[0]?.count ?? 0),
        invites: invites.map((inv) => ({
          id: inv.id,
          email: inv.email,
          token: inv.token,
          status: "invited" as const,
          createdAt: inv.createdAt,
        })),
      };
    }),

  invite: customerProcedure
    .input(
      z.object({
        email: z.string().email("Invalid email address"),
      })
    )
    .handler(async ({ context, input, errors }) => {
      // Check if a driver with this email already exists for this customer
      const existingDriver = await db.query.user.findFirst({
        where: and(
          eq(user.email, input.email),
          eq(user.customerId, context.customer.id),
          eq(user.role, "driver")
        ),
      });

      if (existingDriver) {
        throw errors.CONFLICT({
          message: "A driver with this email already exists.",
        });
      }

      // Check for existing invite — delete if expired, return if still valid
      const existingInvite = await db.query.driverInvite.findFirst({
        where: and(
          eq(driverInvite.email, input.email),
          eq(driverInvite.customerId, context.customer.id)
        ),
      });

      if (existingInvite) {
        // Delete expired invite and create a new one below
        if (existingInvite.expiresAt < new Date()) {
          await db
            .delete(driverInvite)
            .where(eq(driverInvite.id, existingInvite.id));
        } else {
          // Return the existing invite info — client shows UI to copy link
          return {
            status: "already_invited" as const,
            inviteId: existingInvite.id,
            token: existingInvite.token,
          };
        }
      }

      const id = crypto.randomUUID();
      const token = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      await db.insert(driverInvite).values({
        id,
        customerId: context.customer.id,
        email: input.email,
        token,
        expiresAt,
      });

      return {
        status: "invited" as const,
        inviteId: id,
        token,
      };
    }),

  remove: customerProcedure
    .input(
      z.object({
        driverId: z.string().min(1),
      })
    )
    .handler(async ({ context, input, errors }) => {
      // Verify the driver belongs to this customer
      const driver = await db.query.user.findFirst({
        where: and(
          eq(user.id, input.driverId),
          eq(user.customerId, context.customer.id),
          eq(user.role, "driver")
        ),
      });

      if (!driver) {
        throw errors.NOT_FOUND({ message: "Driver not found" });
      }

      // Check no active deliveries
      const activeDelivery = await db.query.delivery.findFirst({
        where: (delivery, { eq, and, inArray }) =>
          and(
            eq(delivery.driverId, input.driverId),
            inArray(delivery.status, ["pending", "picked_up"])
          ),
      });

      if (activeDelivery) {
        throw errors.FORBIDDEN({
          message: "Cannot remove driver with active deliveries.",
        });
      }

      // Remove: set customer_id to null
      await db
        .update(user)
        .set({ customerId: null })
        .where(eq(user.id, input.driverId));

      return { status: "removed" as const };
    }),

  revokeInvite: customerProcedure
    .input(z.object({ inviteId: z.string().min(1) }))
    .handler(async ({ context, input, errors }) => {
      const invite = await db.query.driverInvite.findFirst({
        where: and(
          eq(driverInvite.id, input.inviteId),
          eq(driverInvite.customerId, context.customer.id)
        ),
      });

      if (!invite) {
        throw errors.NOT_FOUND({ message: "Invite not found" });
      }

      await db.delete(driverInvite).where(eq(driverInvite.id, input.inviteId));

      return { status: "revoked" as const };
    }),

  lookupInvite: publicProcedure
    .input(
      z.object({
        token: z.string().min(1),
      })
    )
    .handler(async ({ input, errors }) => {
      const invite = await db.query.driverInvite.findFirst({
        where: eq(driverInvite.token, input.token),
        with: {
          customer: true,
        },
      });

      if (!invite) {
        throw errors.NOT_FOUND({ message: "Invite not found" });
      }

      if (invite.expiresAt < new Date()) {
        throw errors.BAD_REQUEST({ message: "Invite has expired" });
      }

      return {
        status: "valid" as const,
        inviteId: invite.id,
        email: invite.email,
        customerId: invite.customerId,
        customerName: invite.customer.name,
        customerSlug: invite.customer.slug,
      };
    }),
};
