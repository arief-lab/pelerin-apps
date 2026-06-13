import { db, inventoryItem } from "@pèlerin-apps/db";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { customerProcedure } from "../index";

export const inventoryRouter = {
  list: customerProcedure
    .input(
      z
        .object({
          available: z.boolean().optional(),
        })
        .optional()
    )
    .handler(async ({ context, input }) => {
      const where =
        input?.available === undefined
          ? eq(inventoryItem.customerId, context.customer.id)
          : and(
              eq(inventoryItem.customerId, context.customer.id),
              eq(inventoryItem.available, input.available)
            );

      const rows = await db.query.inventoryItem.findMany({
        where: () => where,
        orderBy: (inventoryItem, { desc }) => desc(inventoryItem.createdAt),
      });

      return rows;
    }),

  create: customerProcedure
    .input(
      z.object({
        name: z.string().min(1, "Name is required"),
        description: z.string().optional(),
        price: z.number().int().min(0, "Price must be non-negative"),
        imageUrl: z.string().url().optional(),
      })
    )
    .handler(async ({ context, input }) => {
      const id = crypto.randomUUID();

      await db.insert(inventoryItem).values({
        id,
        customerId: context.customer.id,
        name: input.name,
        description: input.description ?? null,
        price: input.price,
        imageUrl: input.imageUrl ?? null,
      });

      const created = await db.query.inventoryItem.findFirst({
        where: (inventoryItem, { eq }) => eq(inventoryItem.id, id),
      });

      // biome-ignore lint/style/noNonNullAssertion: Record was just inserted in the statement above
      return created!;
    }),

  update: customerProcedure
    .input(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        price: z.number().int().min(0, "Price must be non-negative").optional(),
        available: z.boolean().optional(),
        imageUrl: z.string().url().optional(),
      })
    )
    .handler(async ({ context, input }) => {
      // Verify the item belongs to this customer
      const existing = await db.query.inventoryItem.findFirst({
        where: (inventoryItem, { eq, and }) =>
          and(
            eq(inventoryItem.id, input.id),
            eq(inventoryItem.customerId, context.customer.id)
          ),
      });

      if (!existing) {
        return null;
      }

      const { id, ...fields } = input;

      await db
        .update(inventoryItem)
        .set(fields)
        .where(eq(inventoryItem.id, id));

      const updated = await db.query.inventoryItem.findFirst({
        where: (inventoryItem, { eq }) => eq(inventoryItem.id, id),
      });

      return updated;
    }),

  delete: customerProcedure
    .input(z.object({ id: z.string().min(1) }))
    .handler(async ({ context, input }) => {
      // Verify the item belongs to this customer
      const existing = await db.query.inventoryItem.findFirst({
        where: (inventoryItem, { eq, and }) =>
          and(
            eq(inventoryItem.id, input.id),
            eq(inventoryItem.customerId, context.customer.id)
          ),
      });

      if (!existing) {
        return null;
      }

      await db.delete(inventoryItem).where(eq(inventoryItem.id, input.id));

      return { deleted: true };
    }),
};
