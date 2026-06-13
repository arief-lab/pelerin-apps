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
import { AlertTriangle, ArrowLeft, MapPin, Package } from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { orpc } from "@/utils/orpc";
import DeliveryTrackingMap from "../../orders/[id]/delivery-tracking-map";
import ProofPhotoUpload from "../../orders/[id]/proof-photo-upload";

interface DeliveryDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function DeliveryDetailPage({
  params,
}: DeliveryDetailPageProps) {
  const { id } = use(params);

  return <DeliveryDetailClient deliveryId={id} />;
}

function SkeletonLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}

function DeliveryDetailClient({ deliveryId }: { deliveryId: string }) {
  const deliveryQuery = useQuery(
    orpc.deliveries.getForDriver.queryOptions({
      input: { deliveryId },
    })
  );

  if (deliveryQuery.isPending) {
    return <SkeletonLoading />;
  }

  if (deliveryQuery.isError && !deliveryQuery.isPending) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <AlertTriangle className="h-8 w-8 text-destructive" />
        <p className="text-center text-muted-foreground text-sm">
          {deliveryQuery.error?.message ?? "Failed to load delivery."}
        </p>
        <Button onClick={() => deliveryQuery.refetch()} variant="outline">
          Retry
        </Button>
      </div>
    );
  }

  const data = deliveryQuery.data;

  if (!data) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <Package className="h-12 w-12 text-muted-foreground/40" />
        <h3 className="font-medium text-lg">Delivery not found</h3>
        <p className="text-muted-foreground text-sm">
          This delivery doesn&apos;t exist or isn&apos;t assigned to you.
        </p>
        <Link href={"/dashboard/deliveries" as never}>
          <Button variant="outline">Back to Deliveries</Button>
        </Link>
      </div>
    );
  }

  const orderRow = data.order;
  const lineItems = orderRow.lineItems ?? [];

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        className="inline-flex items-center gap-1 text-muted-foreground text-sm transition-colors hover:text-foreground"
        href={"/dashboard/deliveries" as never}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Deliveries
      </Link>

      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="font-bold text-2xl tracking-tight">
            Delivery #{data.id.slice(0, 8)}
          </h1>
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-0.5 font-medium text-xs",
              data.status === "assigned" &&
                "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
              data.status === "picked_up" &&
                "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
              data.status === "delivered" &&
                "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
              data.status === "cancelled" &&
                "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
            )}
          >
            {data.status.replace("_", " ")}
          </span>
        </div>
        <p className="text-muted-foreground text-sm">
          Order #{orderRow.id.slice(0, 8)} &middot; Created{" "}
          {new Date(data.createdAt).toLocaleString()}
        </p>
      </div>

      {/* Addresses */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-muted-foreground text-sm">
              <MapPin className="h-3.5 w-3.5" />
              Pickup Address
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium">{orderRow.pickupAddress}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-muted-foreground text-sm">
              <MapPin className="h-3.5 w-3.5" />
              Delivery Address
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium">{orderRow.deliveryAddress}</p>
          </CardContent>
        </Card>
      </div>

      {/* Line items */}
      {lineItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Items ({lineItems.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {lineItems.map((item) => (
                <div
                  className="flex items-center justify-between py-2 first:pt-0 last:pb-0"
                  key={item.inventoryItemId}
                >
                  <div>
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-muted-foreground text-xs">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="font-medium text-sm">
                    €{((item.priceCents * item.quantity) / 100).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notes */}
      {orderRow.notes && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">{orderRow.notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Proof of delivery photo upload */}
      <ProofPhotoUpload
        canUpload={true}
        deliveryId={data.id}
        existingPhotoUrl={data.proofPhotoUrl}
        orderId={orderRow.id}
      />

      {/* Live tracking map */}
      <DeliveryTrackingMap deliveryId={data.id} />
    </div>
  );
}
