import { relations } from "drizzle-orm";
import { index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { user } from "./auth";

export const pushSubscription = pgTable(
  "push_subscription",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** The raw PushSubscription JSON from the browser */
    subscription: jsonb("subscription")
      .$type<{
        endpoint: string;
        expirationTime: number | null;
        keys: { p256dh: string; auth: string };
      }>()
      .notNull(),
    /** Human-readable device label (e.g. "Chrome on Android") */
    deviceLabel: text("device_label"),
    /** User-Agent string at subscription time */
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("push_subscription_user_id_idx").on(table.userId)]
);

export const pushSubscriptionRelations = relations(
  pushSubscription,
  ({ one }) => ({
    user: one(user, {
      fields: [pushSubscription.userId],
      references: [user.id],
    }),
  })
);
