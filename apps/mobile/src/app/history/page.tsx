"use client";

import { authClient } from "@pèlerin-apps/auth/auth-client";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList, PackageOpen } from "lucide-react";
import { useRouter } from "next/navigation";
import DriverShell from "@/components/driver-shell";
import { orpc } from "@/utils/orpc";

export default function HistoryPage() {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const history = useQuery({
    ...orpc.deliveries.listForDriver.queryOptions(),
    enabled: !!session?.user,
    select: (data) =>
      data?.filter(
        (d) => d.status === "delivered" || d.status === "cancelled"
      ) ?? [],
  });

  if (sessionLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
      </div>
    );
  }

  if (!session?.user) {
    router.replace("/login");
    return null;
  }

  return (
    <DriverShell>
      <div className="px-4 pt-6 pb-4">
        <div className="mb-6 flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-muted-foreground" />
          <h1 className="font-bold text-2xl">History</h1>
        </div>

        {/* Loading */}
        {history.isPending && (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div
                className="animate-pulse rounded-xl border bg-card p-4"
                key={i}
              >
                <div className="mb-3 h-4 w-20 rounded bg-muted" />
                <div className="space-y-2">
                  <div className="h-3 w-2/3 rounded bg-muted" />
                  <div className="h-3 w-1/2 rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {history.isError && (
          <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-8 text-center">
            <p className="text-red-500 text-sm">
              {history.error?.message || "Failed to load history"}
            </p>
          </div>
        )}

        {/* Empty */}
        {!(history.isPending || history.isError) &&
          history.data?.length === 0 && (
            <div className="flex flex-col items-center gap-4 rounded-xl border bg-card p-12 text-center">
              <PackageOpen className="h-12 w-12 text-muted-foreground" />
              <div>
                <h2 className="font-semibold text-lg">No history yet</h2>
                <p className="mt-1 text-muted-foreground text-sm">
                  Completed deliveries will appear here.
                </p>
              </div>
            </div>
          )}

        {/* History list */}
        {!(history.isPending || history.isError) &&
          history.data &&
          history.data.length > 0 && (
            <div className="space-y-3">
              {history.data.map((d) => (
                <div
                  className="rounded-xl border bg-card p-4 shadow-sm"
                  key={d.id}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-muted-foreground text-sm">
                        {d.deliveryAddress}
                      </p>
                      {d.customerName && (
                        <p className="mt-0.5 text-muted-foreground text-xs">
                          {d.customerName}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-full bg-green-100 px-2.5 py-0.5 font-medium text-green-800 text-xs">
                      Delivered
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>
    </DriverShell>
  );
}
