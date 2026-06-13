import { relations } from "drizzle-orm";
import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { customer } from "./customer";

export const driverInvite = pgTable(
  "driver_invite",
  {
    id: text("id").primaryKey(),
    customerId: text("customer_id")
      .notNull()
      .references(() => customer.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    token: text("token").notNull().unique(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("driver_invite_token_idx").on(table.token),
    index("driver_invite_customer_id_idx").on(table.customerId),
  ]
);

export const driverInviteRelations = relations(driverInvite, ({ one }) => ({
  customer: one(customer, {
    fields: [driverInvite.customerId],
    references: [customer.id],
  }),
}));
