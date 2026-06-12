import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import { customer } from "./customer";

export const inventoryItem = pgTable(
  "inventory_item",
  {
    id: text("id").primaryKey(),
    customerId: text("customer_id")
      .notNull()
      .references(() => customer.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    price: integer("price").notNull().default(0),
    available: boolean("available").notNull().default(true),
    imageUrl: text("image_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("inventory_item_customer_id_idx").on(table.customerId)]
);

export const inventoryItemRelations = relations(inventoryItem, ({ one }) => ({
  customer: one(customer, {
    fields: [inventoryItem.customerId],
    references: [customer.id],
  }),
}));
