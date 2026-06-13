import { relations } from "drizzle-orm";
import { boolean, pgTable, text } from "drizzle-orm/pg-core";

import { customer } from "./customer";

export const storefrontConfig = pgTable("storefront_config", {
  id: text("id").primaryKey(),
  customerId: text("customer_id")
    .notNull()
    .unique()
    .references(() => customer.id, { onDelete: "cascade" }),
  brandName: text("brand_name").notNull(),
  brandColor: text("brand_color").notNull().default("#000000"),
  logoUrl: text("logo_url"),
  bannerUrl: text("banner_url"),
  isActive: boolean("is_active").notNull().default(true),
});

export const storefrontConfigRelations = relations(
  storefrontConfig,
  ({ one }) => ({
    customer: one(customer, {
      fields: [storefrontConfig.customerId],
      references: [customer.id],
    }),
  })
);
