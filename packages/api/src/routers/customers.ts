import { ORPCError } from "@orpc/server";
import { customer, db, user } from "@pèlerin-apps/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { platformProcedure, publicProcedure } from "../index";

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63);
}

export const customerRouter = {
  list: platformProcedure.handler(async () => []),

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
