"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@pèlerin-apps/ui/components/card";
import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { cn } from "@pèlerin-apps/ui/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Camera, MapPin, Package } from "lucide-react";
import Link from "next/link";

import { orpc } from "@/utils/orpc";

const statusConfig: Record<string, { label: string; classes: string }> = {
  pending: {
    label: "Pending Pickup",
    classes:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  },
  assigned: {
    label: "Assigned",
    classes: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  },
  picked_up: {
    label: "In Transit",
    classes:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  },
  delivered: {
    label: "Delivered",
    classes:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  },
  cancelled: {
    label: "Cancelled",
    classes: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  },
};

function getStatusConfig(status: string) {
  return (
    statusConfig[status] ?? {
      label: status,
      classes: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
    }
  );
}

const DELIVERY_SKELETONS = ["dl-a", "dl-b", "dl-c", "dl-d"] as const;

function SkeletonLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 sm:grid-cols-2">
        {DELIVERY_SKELETONS.map((key) => (
          <Skeleton className="h-32 w-full" key={key} />
        ))}
      </div>
    </div>
  );
}

export default function DriverDeliveriesPage() {
  const deliveriesQuery = useQuery(
    orpc.deliveries.listForDriver.queryOptions()
  );

  if (deliveriesQuery.isPending) {
    return <SkeletonLoading />;
  }

  if (deliveriesQuery.isError && !deliveriesQuery.isPending) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <AlertTriangle className="h-8 w-8 text-destructive" />
        <p className="text-center text-muted-foreground text-sm">
          {deliveriesQuery.error?.message ?? "Failed to load deliveries."}
        </p>
        <Button onClick={() => deliveriesQuery.refetch()} variant="outline">
          Retry
        </Button>
      </div>
    );
  }

  const deliveries = deliveriesQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bold text-2xl tracking-tight">My Deliveries</h1>
          <p className="text-muted-foreground text-sm">
            {deliveries.length} delivery{deliveries.length === 1 ? "" : "ies"}{" "}
            assigned to you
          </p>
        </div>
      </div>

      {deliveries.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {deliveries.map((d) => {
            const cfg = getStatusConfig(d.status);
            return (
              <Link
                className="block rounded-lg border bg-card transition-all hover:shadow-md hover:ring-1 hover:ring-primary/20"
                href={`/dashboard/deliveries/${d.id}` as never}
                key={d.id}
              >
                <Card className="border-0 shadow-none">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2 text-sm">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        Order #{d.orderId.slice(0, 8)}
                      </CardTitle>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 font-medium text-xs",
                          cfg.classes
                        )}
                      >
                        {cfg.label}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 pb-4">
                    <div className="flex items-start gap-2 text-xs">
                      <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="text-muted-foreground">Pickup</p>
                        <p className="truncate font-medium">
                          {d.pickupAddress}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 text-xs">
                      <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground" />
                      <div className="min-w-0">
                        <p className="text-muted-foreground">Delivery</p>
                        <p className="truncate font-medium">
                          {d.deliveryAddress}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-1 text-muted-foreground text-xs">
                      <Camera className="h-3 w-3" />
                      {d.proofPhotoUrl ? (
                        <span className="text-emerald-600 dark:text-emerald-400">
                          Photo uploaded
                        </span>
                      ) : (
                        <span>No photo yet</span>
                      )}
                    </div>
                    <p className="pt-1 text-muted-foreground text-xs">
                      Created {new Date(d.createdAt).toLocaleDateString()}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-4 py-16">
      <Package className="h-12 w-12 text-muted-foreground/40" />
      <h3 className="font-medium text-lg">No deliveries assigned</h3>
      <p className="max-w-sm text-center text-muted-foreground text-sm">
        When a store assigns a delivery to you, it will appear here.
      </p>
    </div>
  );
}
