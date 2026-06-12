import { relations } from "drizzle-orm";
import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { order } from "./order";

export const delivery = pgTable(
  "delivery",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .unique()
      .references(() => order.id, { onDelete: "cascade" }),
    driverId: text("driver_id").references(() => user.id, {
      onDelete: "set null",
    }),
    status: text("status").notNull().default("pending"),
    pickupAt: timestamp("pickup_at"),
    deliveredAt: timestamp("delivered_at"),
    proofPhotoUrl: text("proof_photo_url"),
  },
  (table) => [
    index("delivery_order_id_idx").on(table.orderId),
    index("delivery_driver_id_idx").on(table.driverId),
  ]
);

export const deliveryRelations = relations(delivery, ({ one }) => ({
  order: one(order, {
    fields: [delivery.orderId],
    references: [order.id],
  }),
  driver: one(user, {
    fields: [delivery.driverId],
    references: [user.id],
  }),
}));
