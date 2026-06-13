import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";

import type { AppRouterClient } from "./routers/index";

export function createRpcLink(headers?: Headers) {
  return new RPCLink({
    url: `${
      typeof window === "undefined"
        ? "http://localhost:3001"
        : window.location.origin
    }/api/rpc`,
    fetch(url, options) {
      return fetch(url, {
        ...options,
        credentials: "include",
      });
    },
    headers: async () => {
      if (headers) {
        return Object.fromEntries(headers);
      }
      if (typeof window !== "undefined") {
        return {};
      }
      const { headers: nextHeaders } = await import("next/headers");
      return Object.fromEntries(await nextHeaders());
    },
  });
}

export function createRpcClient(headers?: Headers): AppRouterClient {
  return createORPCClient(createRpcLink(headers));
}
