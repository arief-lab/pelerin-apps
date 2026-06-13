"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import { Bell, BellOff } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import {
  isPushSubscribed,
  subscribePush,
  unsubscribePush,
} from "@/lib/push-client";

const VAPID_PUBLIC_KEY =
  typeof window === "undefined" ? "" : window.__VAPID_PUBLIC_KEY__;

declare global {
  interface Window {
    __VAPID_PUBLIC_KEY__: string;
  }
}

export default function PushSetup() {
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    isPushSubscribed()
      .then(setSubscribed)
      .finally(() => setLoading(false));
  }, []);

  const handleSubscribe = useCallback(async () => {
    setLoading(true);
    try {
      const result = await subscribePush(
        VAPID_PUBLIC_KEY,
        `${navigator.userAgent?.split("/")[0] ?? "Unknown device"}`
      );
      if (result) {
        setSubscribed(true);
        toast.success("Push notifications enabled");
      } else {
        toast.error("Permission denied. Check browser notification settings.");
      }
    } catch {
      toast.error("Failed to enable push notifications.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleUnsubscribe = useCallback(async () => {
    setLoading(true);
    try {
      await unsubscribePush();
      setSubscribed(false);
      toast.success("Push notifications disabled");
    } catch {
      toast.error("Failed to disable push notifications.");
    } finally {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return null;
  }

  return (
    <div className="flex items-center justify-between rounded-xl border bg-card p-4">
      <div className="flex items-center gap-3">
        {subscribed ? (
          <Bell className="h-5 w-5 text-primary" />
        ) : (
          <BellOff className="h-5 w-5 text-muted-foreground" />
        )}
        <div>
          <p className="font-medium text-sm">
            {subscribed ? "Notifications on" : "Notifications off"}
          </p>
          <p className="text-muted-foreground text-xs">
            {subscribed
              ? "You'll get alerts for new deliveries"
              : "Enable to get delivery alerts"}
          </p>
        </div>
      </div>
      <Button
        disabled={loading}
        onClick={subscribed ? handleUnsubscribe : handleSubscribe}
        size="sm"
        variant={subscribed ? "outline" : "default"}
      >
        {subscribed ? "Disable" : "Enable"}
      </Button>
    </div>
  );
}
