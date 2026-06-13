import { relations } from "drizzle-orm";
import { index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { customer } from "./customer";

export const order = pgTable(
  "order",
  {
    id: text("id").primaryKey(),
    customerId: text("customer_id")
      .notNull()
      .references(() => customer.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("pending"),
    pickupAddress: text("pickup_address").notNull(),
    deliveryAddress: text("delivery_address").notNull(),
    notes: text("notes"),
    lineItems:
      jsonb("line_items").$type<
        Array<{
          inventoryItemId: string;
          name: string;
          quantity: number;
          priceCents: number;
        }>
      >(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("order_customer_id_idx").on(table.customerId)]
);

export const orderRelations = relations(order, ({ one }) => ({
  customer: one(customer, {
    fields: [order.customerId],
    references: [customer.id],
  }),
}));
