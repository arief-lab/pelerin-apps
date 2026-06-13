"use client";

import { useEffect } from "react";

export function PwaProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Service worker registration failed — non-critical for MVP
    });

    const handler = (event: Event) => {
      event.preventDefault();
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  return <>{children}</>;
}

/**
 * Injects the VAPID public key into `window.__VAPID_PUBLIC_KEY__` so
 * client-side code can use it without an extra API call.
 */
export function PushPublicKeyScript({ publicKey }: { publicKey: string }) {
  return (
    <script
      // biome-ignore lint/security/noDangerouslySetInnerHtml: needed for injecting VAPID public key into service worker scope
      dangerouslySetInnerHTML={{
        __html: `window.__VAPID_PUBLIC_KEY__ = ${JSON.stringify(publicKey)};`,
      }}
    />
  );
}
