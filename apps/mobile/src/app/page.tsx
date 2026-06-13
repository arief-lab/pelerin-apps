"use client";

import { authClient } from "@pèlerin-apps/auth/auth-client";
import { useQuery } from "@tanstack/react-query";
import { PackageOpen } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import DeliveryCard from "@/components/delivery-card";
import DriverShell from "@/components/driver-shell";
import { orpc } from "@/utils/orpc";

function DeliveryList() {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const deliveries = useQuery({
    ...orpc.deliveries.listForDriver.queryOptions(),
    enabled: !!session?.user,
  });

  const [refreshing, setRefreshing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    deliveries.refetch().finally(() => setRefreshing(false));
  }, [deliveries]);

  if (sessionLoading) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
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
        <div className="mb-6">
          <h1 className="font-bold text-2xl">Deliveries</h1>
          <p className="text-muted-foreground text-sm">
            Welcome back, {session.user.name}
          </p>
        </div>

        <div className="space-y-3" ref={containerRef}>
          {/* Pull-to-refresh indicator */}
          {refreshing && (
            <div className="flex justify-center py-2">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-muted border-t-primary" />
            </div>
          )}

          {/* Loading skeletons */}
          {deliveries.isPending && (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  className="animate-pulse rounded-xl border bg-card p-4"
                  key={i}
                >
                  <div className="mb-3 h-4 w-24 rounded bg-muted" />
                  <div className="space-y-2">
                    <div className="h-3 w-3/4 rounded bg-muted" />
                    <div className="h-3 w-full rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error state */}
          {deliveries.isError && (
            <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-8 text-center">
              <p className="text-red-500 text-sm">
                {deliveries.error?.message || "Failed to load deliveries"}
              </p>
              <button
                className="rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground text-sm"
                onClick={handleRefresh}
                type="button"
              >
                Retry
              </button>
            </div>
          )}

          {/* Empty state */}
          {!(deliveries.isPending || deliveries.isError) &&
            deliveries.data?.length === 0 && (
              <div className="flex flex-col items-center gap-4 rounded-xl border bg-card p-12 text-center">
                <PackageOpen className="h-12 w-12 text-muted-foreground" />
                <div>
                  <h2 className="font-semibold text-lg">No deliveries</h2>
                  <p className="mt-1 text-muted-foreground text-sm">
                    You don&apos;t have any deliveries assigned yet.
                  </p>
                </div>
                <button
                  className="rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground text-sm"
                  onClick={handleRefresh}
                  type="button"
                >
                  Refresh
                </button>
              </div>
            )}

          {/* Delivery list */}
          {!(deliveries.isPending || deliveries.isError) &&
            deliveries.data &&
            deliveries.data.length > 0 && (
              <>
                {/* Group by status: active first */}
                {deliveries.data
                  .filter(
                    (d) => d.status !== "delivered" && d.status !== "cancelled"
                  )
                  .map((d) => (
                    <DeliveryCard
                      customerName={d.customerName}
                      deliveryAddress={d.deliveryAddress}
                      id={d.id}
                      key={d.id}
                      pickupAddress={d.pickupAddress}
                      status={d.status}
                    />
                  ))}

                <button
                  className="flex w-full items-center justify-center gap-2 py-2 text-muted-foreground text-sm"
                  onClick={handleRefresh}
                  type="button"
                >
                  <span>Pull down to refresh</span>
                </button>
              </>
            )}
        </div>
      </div>
    </DriverShell>
  );
}

export default function HomePage() {
  return <DeliveryList />;
}
