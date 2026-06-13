"use client";

import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { createRpcClient } from "@pèlerin-apps/api/shared-client";

const client = createRpcClient();
const orpc = createTanstackQueryUtils(client);

/**
 * Subscribe the current browser to push notifications using a VAPID public key.
 * Returns the PushSubscription JSON or null if denied/permission not granted.
 */
export async function subscribePush(
  applicationServerKey: string,
  deviceLabel?: string
): Promise<PushSubscriptionJSON | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }

  const registration = await navigator.serviceWorker.ready;

  let subscription = await registration.pushManager.getSubscription();

  if (subscription) {
    // Already subscribed — update on server
    await orpc.notifications.subscribe.mutate({
      subscription: subscription.toJSON() as PushSubscriptionJSON,
      deviceLabel,
    });
    return subscription.toJSON();
  }

  // Request permission
  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    return null;
  }

  subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey,
  });

  await orpc.notifications.subscribe.mutate({
    subscription: subscription.toJSON() as PushSubscriptionJSON,
    deviceLabel,
  });

  return subscription.toJSON();
}

/**
 * Unsubscribe the current browser from push notifications.
 */
export async function unsubscribePush(): Promise<boolean> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return false;
  }

  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    return false;
  }

  const endpoint = subscription.endpoint;
  await subscription.unsubscribe();
  await orpc.notifications.unsubscribe.mutate({ endpoint });

  return true;
}

/**
 * Check if the browser is currently subscribed to push notifications.
 */
export async function isPushSubscribed(): Promise<boolean> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return false;
  }
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();
  return !!subscription;
}
