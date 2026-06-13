import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { parseError } from "@pèlerin-apps/api/lib/evlog";
import { createRpcClient } from "@pèlerin-apps/api/shared-client";
import { QueryCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function createQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        const parsed = parseError(error);
        const description = [parsed.why, parsed.fix].filter(Boolean).join(" ");
        toast.error(parsed.message, {
          description: description || undefined,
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
