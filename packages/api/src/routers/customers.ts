import { ORPCError } from "@orpc/server";
import { customer, db, user } from "@pèlerin-apps/db";
import { eq, ilike, type SQL } from "drizzle-orm";
import { z } from "zod";

import { platformProcedure, publicProcedure } from "../index";
import { generateSlug } from "../slug";

export const customerRouter = {
  list: platformProcedure
    .input(
      z
        .object({
          search: z.string().max(200).optional(),
          sort: z.enum(["name", "recent"]).optional(),
        })
        .optional()
    )
    .handler(async ({ input }) => {
      const where = input?.search
        ? (ilike(customer.name, `%${input.search}%`) as SQL<unknown>)
        : undefined;

      const rows = await db.query.customer.findMany({
        where: () => where,
        orderBy: (customer, { asc: ascOp, desc: descOp }) =>
          input?.sort === "name"
            ? ascOp(customer.name)
            : descOp(customer.createdAt),
      });

      return rows;
    }),

  register: publicProcedure
    .input(
      z.object({
        storeName: z
          .string()
          .min(2, "Store name must be at least 2 characters"),
        ownerEmail: z.string().email("Invalid email address"),
        ownerPassword: z
          .string()
          .min(8, "Password must be at least 8 characters"),
        ownerName: z.string().min(2, "Name must be at least 2 characters"),
      })
    )
    .handler(async ({ input }) => {
      const slug = generateSlug(input.storeName);

      if (!slug) {
        throw new ORPCError("BAD_REQUEST", {
          message:
            "Could not generate a valid store URL from that name. Please use a different name with at least one letter or number.",
        });
      }

      const existingEmail = await db.query.user.findFirst({
        where: eq(user.email, input.ownerEmail),
      });

      if (existingEmail) {
        throw new ORPCError("CONFLICT", {
          message:
            "An account with this email already exists. Please sign in instead.",
        });
      }

      const existing = await db.query.customer.findFirst({
        where: eq(customer.slug, slug),
      });

      if (existing) {
        throw new ORPCError("CONFLICT", {
          message:
            "A store with this name already exists. Please choose a different name.",
        });
      }

      const id = crypto.randomUUID();

      await db.insert(customer).values({
        id,
        slug,
        name: input.storeName,
      });

      return {
        customerId: id,
        slug,
        name: input.storeName,
      };
    }),
};
