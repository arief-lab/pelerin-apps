import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { createRpcClient } from "@pèlerin-apps/api/shared-client";
import { QueryCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function createQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        toast.error(`Error: ${error.message}`, {
          action: {
            label: "retry",
            onClick: () => {
              query.invalidate();
            },
          },
        });
      },
    }),
  });
}

export const queryClient = createQueryClient();

export const client = createRpcClient();

export const orpc = createTanstackQueryUtils(client);
