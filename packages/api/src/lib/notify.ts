import { createNotify } from "@betternotify/core";
import {
  withEventLogger,
  withIdempotency,
  withRateLimit,
} from "@betternotify/core/middlewares";
import { consoleEventSink } from "@betternotify/core/sinks";
import {
  inMemoryIdempotencyStore,
  inMemoryRateLimitStore,
} from "@betternotify/core/stores";
import { pushChannel } from "@betternotify/push";
import { z } from "zod";

/** Shared push channel with defaults. */
export const ch = pushChannel();

const rpc = createNotify({ channels: { push: ch } })
  .use(
    withRateLimit({
      store: inMemoryRateLimitStore(),
      key: ({ args }) => String(args.to),
      max: 10,
      window: 60_000,
    })
  )
  .use(
    withIdempotency({
      store: inMemoryIdempotencyStore(),
      key: ({ args, route }) => `${route}:${String(args.to)}`,
      ttl: 30_000,
    })
  )
  .use(withEventLogger({ sink: consoleEventSink() }));

/**
 * Notification catalog.
 * Routes use dot-path IDs, e.g. `delivery.assigned`, `delivery.pickedUp`.
 */
export const catalog = rpc.catalog({
  delivery: rpc.catalog({
    assigned: rpc
      .push()
      .input(
        z.object({
          orderId: z.string(),
          pickupAddress: z.string(),
          deliveryAddress: z.string(),
        })
      )
      .title(({ input: _ }) => "New delivery assigned!")
      .body(
        ({ input }) =>
          `Pick up at ${input.pickupAddress} → ${input.deliveryAddress}`
      )
      .data(({ input }) => ({
        type: "delivery_assigned" as const,
        orderId: input.orderId,
      })),

    pickedUp: rpc
      .push()
      .input(
        z.object({
          orderId: z.string(),
        })
      )
      .title("Delivery picked up")
      .body("Your delivery has been picked up and is on its way.")
      .data(({ input }) => ({
        type: "delivery_picked_up" as const,
        orderId: input.orderId,
      })),

    delivered: rpc
      .push()
      .input(
        z.object({
          orderId: z.string(),
        })
      )
      .title("Delivery completed")
      .body("The delivery has been completed successfully.")
      .data(({ input }) => ({
        type: "delivery_delivered" as const,
        orderId: input.orderId,
      })),
  }),

  order: rpc.catalog({
    created: rpc
      .push()
      .input(
        z.object({
          orderId: z.string(),
          pickupAddress: z.string(),
        })
      )
      .title("New order received!")
      .body(({ input }) => `Order ready for pickup at ${input.pickupAddress}`)
      .data(({ input }) => ({
        type: "order_created" as const,
        orderId: input.orderId,
      })),
  }),
});

export type Catalog = typeof catalog;
