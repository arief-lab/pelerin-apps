import { createClient } from "@betternotify/core";
import { createTransport } from "@betternotify/core/transports";
import type { RenderedPush } from "@betternotify/push";
import { env } from "@pèlerin-apps/env/server";
import webpush from "web-push";

import { catalog } from "./notify";

webpush.setVapidDetails(
  env.VAPID_SUBJECT,
  env.VAPID_PUBLIC_KEY,
  env.VAPID_PRIVATE_KEY
);

/**
 * Web Push VAPID transport for @betternotify/push.
 * The `to` field on send args is expected to be a JSON-stringified
 * PushSubscription object (endpoint + keys).
 */
const vapidTransport = createTransport<RenderedPush, { messageId: string }>({
  name: "web-push-vapid",
  async send(rendered) {
    // The recipient is the `to` field on the rendered notification,
    // which holds a PushSubscription JSON object (stored in the DB)
    const subscription =
      typeof rendered.to === "string"
        ? (JSON.parse(rendered.to) as webpush.PushSubscription)
        : (rendered.to as unknown as webpush.PushSubscription);

    const payload = JSON.stringify({
      title: rendered.title,
      body: rendered.body,
      data: rendered.data,
      badge: rendered.badge,
    });

    await webpush.sendNotification(subscription, payload, {
      TTL: 86_400, // 24 hours
    });

    return { ok: true as const, data: { messageId: crypto.randomUUID() } };
  },
});

export const notify = createClient({
  catalog,
  transportsByChannel: {
    push: vapidTransport,
  },
});
