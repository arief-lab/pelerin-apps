import {
  customer,
  db,
  delivery,
  order,
  storefrontConfig,
} from "@pèlerin-apps/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

import {
  customerProcedure,
  platformProcedure,
  publicProcedure,
} from "../index";

export interface ConfigResult {
  bannerUrl: string | null;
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
      bannerUrl: null,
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
      bannerUrl: null,
      isActive: true,
      brandName: customer.name,
      brandColor: "#000000",
      logoUrl: null,
    };
  }

  return {
    bannerUrl: config.bannerUrl,
    isActive: config.isActive,
    brandName: config.brandName,
    brandColor: config.brandColor,
    logoUrl: config.logoUrl,
  };
}

async function updateExistingConfig(
  configId: string,
  input: {
    bannerUrl?: string | undefined;
    brandColor?: string | undefined;
    brandName?: string | undefined;
    isActive?: boolean | undefined;
    logoUrl?: string | undefined;
  }
) {
  const updateData: {
    bannerUrl?: string | null;
    brandColor?: string;
    brandName?: string;
    isActive?: boolean;
    logoUrl?: string | null;
  } = {};

  if (input.bannerUrl !== undefined) {
    updateData.bannerUrl = input.bannerUrl || null;
  }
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
      .where(eq(storefrontConfig.id, configId));
  }

  const updated = await db.query.storefrontConfig.findFirst({
    where: eq(storefrontConfig.id, configId),
  });

  return {
    bannerUrl: updated?.bannerUrl,
    brandColor: updated?.brandColor,
    brandName: updated?.brandName,
    isActive: updated?.isActive,
    logoUrl: updated?.logoUrl,
  };
}

async function insertNewConfig(
  customerId: string,
  customerName: string,
  input: {
    bannerUrl?: string | undefined;
    brandColor?: string | undefined;
    brandName?: string | undefined;
    isActive?: boolean | undefined;
    logoUrl?: string | undefined;
  }
) {
  const id = crypto.randomUUID();
  await db.insert(storefrontConfig).values({
    id,
    customerId,
    bannerUrl: input.bannerUrl || null,
    brandName: input.brandName ?? customerName,
    brandColor: input.brandColor ?? "#000000",
    logoUrl: input.logoUrl || null,
    isActive: input.isActive ?? true,
  });

  return {
    bannerUrl: input.bannerUrl || null,
    brandColor: input.brandColor ?? "#000000",
    brandName: input.brandName ?? customerName,
    isActive: input.isActive ?? true,
    logoUrl: input.logoUrl || null,
  };
}

export const storefrontRouter = {
  getCatalog: publicProcedure.handler(async ({ context }) => {
    const customer = context.subdomainCustomer ?? null;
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
    resolveConfig(context.subdomainCustomer ?? null)
  ),

  getConfigForAdmin: customerProcedure.handler(async ({ context }) =>
    resolveConfig(context.customer)
  ),

  /** Platform admin: get any customer's storefront config */
  getConfigByCustomerId: platformProcedure
    .input(z.object({ customerId: z.string().min(1) }))
    .handler(async ({ input }) => {
      const customerRow = (await db.query.customer.findFirst({
        columns: { id: true, name: true },
        where: eq(customer.id, input.customerId),
      })) as { id: string; name: string } | undefined;
      return resolveConfig(customerRow ?? null);
    }),

  /** Platform admin: update any customer's storefront config */
  updateConfigByCustomerId: platformProcedure
    .input(
      z.object({
        customerId: z.string().min(1),
        bannerUrl: z.string().url().optional().or(z.literal("")),
        logoUrl: z.string().url().optional().or(z.literal("")),
      })
    )
    .handler(async ({ input }) => {
      const existing = await db.query.storefrontConfig.findFirst({
        where: eq(storefrontConfig.customerId, input.customerId),
      });

      if (existing) {
        const updateData: Record<string, string | boolean | null> = {};

        if (input.bannerUrl !== undefined) {
          updateData.bannerUrl = input.bannerUrl || null;
        }
        if (input.logoUrl !== undefined) {
          updateData.logoUrl = input.logoUrl || null;
        }

        if (Object.keys(updateData).length > 0) {
          await db
            .update(storefrontConfig)
            .set(updateData)
            .where(eq(storefrontConfig.id, existing.id));
        }

        return { status: "saved" as const };
      }

      // Create new config
      const id = crypto.randomUUID();
      await db.insert(storefrontConfig).values({
        id,
        customerId: input.customerId,
        brandName: "",
        bannerUrl: input.bannerUrl || null,
        logoUrl: input.logoUrl || null,
        isActive: true,
      });

      return { status: "saved" as const };
    }),

  updateConfig: customerProcedure
    .input(
      z.object({
        brandName: z.string().min(1).optional(),
        brandColor: z.string().min(1).optional(),
        logoUrl: z.string().url().optional().or(z.literal("")),
        bannerUrl: z.string().url().optional().or(z.literal("")),
        isActive: z.boolean().optional(),
      })
    )
    .handler(async ({ context, input }) => {
      const existing = await db.query.storefrontConfig.findFirst({
        where: eq(storefrontConfig.customerId, context.customer.id),
      });

      if (existing) {
        return updateExistingConfig(existing.id, input);
      }

      return insertNewConfig(context.customer.id, context.customer.name, input);
    }),

  placeOrder: publicProcedure
    .input(
      z.object({
        deliveryAddress: z.string().min(1, "Delivery address is required"),
        items: z
          .array(
            z.object({
              inventoryItemId: z.string().min(1),
              quantity: z.number().int().min(1),
            })
          )
          .min(1, "Cart is empty"),
        notes: z.string().optional(),
      })
    )
    .handler(async ({ context, input, errors }) => {
      const customer = context.subdomainCustomer;
      if (!customer) {
        throw errors.NOT_FOUND({
          message: "Store not found",
        });
      }

      // Validate all items exist, are available, and belong to this customer
      const itemIds = input.items.map((i) => i.inventoryItemId);
      const foundItems = await db.query.inventoryItem.findMany({
        where: (item, { inArray, and, eq }) =>
          and(inArray(item.id, itemIds), eq(item.customerId, customer.id)),
      });

      if (foundItems.length !== itemIds.length) {
        throw errors.BAD_REQUEST({
          message: "Some items in your cart are no longer available",
        });
      }

      // Check all items are available
      const unavailableItem = foundItems.find((i) => !i.available);
      if (unavailableItem) {
        throw errors.BAD_REQUEST({
          message: `"${unavailableItem.name}" is no longer available`,
          data: { itemName: unavailableItem.name },
        });
      }

      // Build line items with resolved names and prices
      const itemMap = new Map(foundItems.map((i) => [i.id, i]));
      const lineItems = input.items.map((cartItem) => {
        // biome-ignore lint/style/noNonNullAssertion: Item is guaranteed to exist since we validated all items above
        const item = itemMap.get(cartItem.inventoryItemId)!;
        return {
          inventoryItemId: item.id,
          name: item.name,
          priceCents: item.price,
          quantity: cartItem.quantity,
        };
      });

      const orderId = crypto.randomUUID();
      const deliveryId = crypto.randomUUID();

      await db.transaction(async (tx) => {
        await tx.insert(order).values({
          id: orderId,
          customerId: customer.id,
          pickupAddress: "Store",
          deliveryAddress: input.deliveryAddress,
          notes: input.notes ?? null,
          status: "pending",
          lineItems,
        });

        await tx.insert(delivery).values({
          id: deliveryId,
          orderId,
          status: "pending",
        });
      });

      return {
        orderId,
        status: "placed" as const,
      };
    }),
};
