import { db, pushSubscription } from "@pèlerin-apps/db";
import { eq } from "drizzle-orm";

import { notify } from "./notify-client";

interface DeliveryAssignedInput {
  deliveryAddress: string;
  orderId: string;
  pickupAddress: string;
}

interface DeliverySimpleInput {
  orderId: string;
}

interface OrderCreatedInput {
  orderId: string;
  pickupAddress: string;
}

/** The `to` field expects a serialized PushSubscription as a string. */
type DeviceToken = string;

interface SendResult {
  results: Array<{ status: string; error?: string }>;
  sent: number;
}

/**
 * Send a push notification to all devices belonging to a user.
 *
 * @param userId - The user to notify
 * @param route - Notification route name
 * @param input - Route-specific input. Must match the expected shape for the route.
 *
 * Supported routes and their input shapes:
 * - `"delivery.assigned"` → `{ orderId, deliveryAddress, pickupAddress }`
 * - `"delivery.pickedUp"` → `{ orderId }`
 * - `"delivery.delivered"` → `{ orderId }`
 * - `"order.created"`     → `{ orderId, pickupAddress }`
 */
export async function sendPushToUser(
  userId: string,
  route:
    | "delivery.assigned"
    | "delivery.pickedUp"
    | "delivery.delivered"
    | "order.created",
  input: Record<string, unknown>
): Promise<SendResult> {
  const subscriptions = await db.query.pushSubscription.findMany({
    where: eq(pushSubscription.userId, userId),
  });

  if (subscriptions.length === 0) {
    return { sent: 0, results: [] };
  }

  const results: Array<{ status: string; error?: string }> = [];

  for (const sub of subscriptions) {
    try {
      const token = JSON.stringify(sub.subscription) as DeviceToken;

      switch (route) {
        case "delivery.assigned": {
          await notify.delivery.assigned.send({
            to: token,
            input: input as unknown as DeliveryAssignedInput,
          });
          break;
        }
        case "delivery.pickedUp": {
          await notify.delivery.pickedUp.send({
            to: token,
            input: input as unknown as DeliverySimpleInput,
          });
          break;
        }
        case "delivery.delivered": {
          await notify.delivery.delivered.send({
            to: token,
            input: input as unknown as DeliverySimpleInput,
          });
          break;
        }
        case "order.created": {
          await notify.order.created.send({
            to: token,
            input: input as unknown as OrderCreatedInput,
          });
          break;
        }
        default: {
          throw new Error(`Unknown push route: ${route}`);
        }
      }
      results.push({ status: "sent" });
    } catch (error) {
      // If the subscription is expired/invalid, remove it
      if (
        error instanceof Error &&
        (error.message.includes("expired") || error.message.includes("410"))
      ) {
        await db
          .delete(pushSubscription)
          .where(eq(pushSubscription.id, sub.id));
      }
      results.push({ status: "failed", error: String(error) });
    }
  }

  return { sent: results.filter((r) => r.status === "sent").length, results };
}
