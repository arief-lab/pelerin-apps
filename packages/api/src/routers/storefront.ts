import { db, storefrontConfig } from "@pèlerin-apps/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { customerProcedure, publicProcedure } from "../index";

interface ConfigResult {
  brandColor: string | null;
  brandName: string | null;
  isActive: boolean;
  logoUrl: string | null;
}

async function resolveConfig(
  customer: { id: string; name: string } | null
): Promise<ConfigResult> {
  if (!customer) {
    return {
      isActive: false,
      brandName: null,
      brandColor: null,
      logoUrl: null,
    };
  }

  const config = await db.query.storefrontConfig.findFirst({
    where: eq(storefrontConfig.customerId, customer.id),
  });

  if (!config) {
    return {
      isActive: true,
      brandName: customer.name,
      brandColor: "#000000",
      logoUrl: null,
    };
  }

  return {
    isActive: config.isActive,
    brandName: config.brandName,
    brandColor: config.brandColor,
    logoUrl: config.logoUrl,
  };
}

export const storefrontRouter = {
  getCatalog: publicProcedure.handler(async ({ context }) => {
    const customer = context.subdomainCustomer;
    if (!customer) {
      return { items: [], customerName: null };
    }

    const items = await db.query.inventoryItem.findMany({
      where: (item, { eq, and }) =>
        and(eq(item.customerId, customer.id), eq(item.available, true)),
      columns: {
        id: true,
        name: true,
        description: true,
        price: true,
        imageUrl: true,
      },
      orderBy: (item, { desc }) => desc(item.createdAt),
    });

    return { items, customerName: customer.name };
  }),

  getConfig: publicProcedure.handler(async ({ context }) =>
    resolveConfig(context.subdomainCustomer)
  ),

  getConfigForAdmin: customerProcedure.handler(async ({ context }) =>
    resolveConfig(context.customer)
  ),

  updateConfig: customerProcedure
    .input(
      z.object({
        brandName: z.string().min(1).optional(),
        brandColor: z.string().min(1).optional(),
        logoUrl: z.string().url().optional().or(z.literal("")),
        isActive: z.boolean().optional(),
      })
    )
    .handler(async ({ context, input }) => {
      const existing = await db.query.storefrontConfig.findFirst({
        where: eq(storefrontConfig.customerId, context.customer.id),
      });

      if (existing) {
        const updateData: {
          brandName?: string;
          brandColor?: string;
          logoUrl?: string | null;
          isActive?: boolean;
        } = {};
        if (input.brandName !== undefined) {
          updateData.brandName = input.brandName;
        }
        if (input.brandColor !== undefined) {
          updateData.brandColor = input.brandColor;
        }
        if (input.logoUrl !== undefined) {
          updateData.logoUrl = input.logoUrl || null;
        }
        if (input.isActive !== undefined) {
          updateData.isActive = input.isActive;
        }

        if (Object.keys(updateData).length > 0) {
          await db
            .update(storefrontConfig)
            .set(updateData)
            .where(eq(storefrontConfig.id, existing.id));
        }

        const updated = await db.query.storefrontConfig.findFirst({
          where: eq(storefrontConfig.id, existing.id),
        });

        return {
          isActive: updated?.isActive,
          brandName: updated?.brandName,
          brandColor: updated?.brandColor,
          logoUrl: updated?.logoUrl,
        };
      }

      // Insert new config
      const id = crypto.randomUUID();
      await db.insert(storefrontConfig).values({
        id,
        customerId: context.customer.id,
        brandName: input.brandName ?? context.customer.name,
        brandColor: input.brandColor ?? "#000000",
        logoUrl: input.logoUrl || null,
        isActive: input.isActive ?? true,
      });

      return {
        isActive: input.isActive ?? true,
        brandName: input.brandName ?? context.customer.name,
        brandColor: input.brandColor ?? "#000000",
        logoUrl: input.logoUrl || null,
      };
    }),
};
