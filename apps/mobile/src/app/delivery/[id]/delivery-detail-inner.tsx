"use client";

import { authClient } from "@pèlerin-apps/auth/auth-client";
import { Button } from "@pèlerin-apps/ui/components/button";
import { ErrorDisplay } from "@pèlerin-apps/ui/components/error-display";
import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { useMutation, useQuery } from "@tanstack/react-query";
import { parseError } from "evlog";
import { ArrowRight, CheckCircle2, MapPin, Package } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import DeliveryMiniMap from "@/components/delivery-mini-map";
import DeliveryNote from "@/components/delivery-note";
import StatusTimeline from "@/components/status-timeline";
import { orpc } from "@/utils/orpc";

interface DeliveryDetailInnerProps {
  deliveryId: string;
}

export default function DeliveryDetailInner({
  deliveryId,
}: DeliveryDetailInnerProps) {
  const router = useRouter();

  const delivery = useQuery({
    ...orpc.deliveries.getForDriver.queryOptions({
      input: {
        deliveryId,
      },
    }),
  });

  const acceptMutation = useMutation(
    orpc.deliveries.accept.mutationOptions({
      onSuccess: () => {
        delivery.refetch();
        toast.success("Delivery accepted!");
      },
      onError: (error) => {
        const parsed = parseError(error);
        toast.error(parsed.message || "Failed to accept delivery.");
      },
    })
  );

  const pickupMutation = useMutation(
    orpc.deliveries.markPickedUp.mutationOptions({
      onSuccess: () => {
        delivery.refetch();
        toast.success("Marked as picked up! Head to delivery.");
      },
      onError: (error) => {
        const parsed = parseError(error);
        toast.error(parsed.message || "Failed to mark as picked up.");
      },
    })
  );

  const deliverMutation = useMutation(
    orpc.deliveries.markDelivered.mutationOptions({
      onSuccess: () => {
        delivery.refetch();
        toast.success("Delivery completed!");
      },
      onError: (error) => {
        const parsed = parseError(error);
        toast.error(parsed.message || "Failed to mark as delivered.");
      },
    })
  );

  const [showConfirmDeliver, setShowConfirmDeliver] = useState(false);

  const { data: session, isPending: sessionLoading } = authClient.useSession();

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

  // Loading state
  if (delivery.isPending) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  // Error state
  if (delivery.isError) {
    return (
      <ErrorDisplay
        error={delivery.error}
        onRetry={() => delivery.refetch()}
        variant="card"
      />
    );
  }

  // Not found
  if (!delivery.data) {
    return (
      <div className="flex flex-col items-center gap-4 p-12 text-center">
        <Package className="h-10 w-10 text-muted-foreground" />
        <p className="text-muted-foreground text-sm">
          Delivery not found or no longer assigned to you.
        </p>
        <Button onClick={() => router.push("/")} variant="outline">
          Back to deliveries
        </Button>
      </div>
    );
  }

  const d = delivery.data;
  const isActionLoading =
    acceptMutation.isPending ||
    pickupMutation.isPending ||
    deliverMutation.isPending;

  return (
    <div className="space-y-6 p-4 pt-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">From</span>
          <span className="font-medium">{d.order.pickupAddress}</span>
        </div>
        <div className="mt-1 flex items-center gap-2 text-sm">
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">To</span>
          <span className="font-medium">{d.order.deliveryAddress}</span>
        </div>
        {d.customerName && (
          <p className="mt-2 text-muted-foreground text-xs">
            Customer: {d.customerName}
          </p>
        )}
      </div>

      {/* Status Timeline */}
      <div className="rounded-xl border bg-card p-4">
        <h2 className="mb-4 font-semibold text-sm">Progress</h2>
        <StatusTimeline currentStatus={d.status} />
      </div>

      {/* Mini-map */}
      {d.pickupLat != null && d.deliveryLat != null && (
        <div>
          <h2 className="mb-2 font-semibold text-sm">Map</h2>
          <DeliveryMiniMap
            deliveryLat={d.deliveryLat}
            deliveryLng={d.deliveryLng}
            pickupLat={d.pickupLat}
            pickupLng={d.pickupLng}
          />
        </div>
      )}

      {/* Order Items */}
      {d.order.lineItems && d.order.lineItems.length > 0 && (
        <div className="rounded-xl border bg-card p-4">
          <h2 className="mb-3 font-semibold text-sm">Items</h2>
          <div className="space-y-2">
            {" "}
            {d.order.lineItems.map((item) => (
              <div
                className="flex items-center justify-between"
                key={item.inventoryItemId}
              >
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{item.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground text-sm">
                    ×{item.quantity}
                  </span>
                  <span className="font-medium text-sm">
                    €{(item.priceCents / 100).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notes */}
      {d.order.notes && <DeliveryNote notes={d.order.notes} />}

      {/* Action Buttons */}
      <div className="space-y-3 pt-2">
        {d.status === "assigned" && (
          <Button
            className="h-12 w-full text-base"
            disabled={isActionLoading}
            onClick={() => acceptMutation.mutate({ deliveryId })}
          >
            {acceptMutation.isPending ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Accepting…
              </>
            ) : (
              <>
                <MapPin className="mr-2 h-5 w-5" />
                Accept Delivery
              </>
            )}
          </Button>
        )}

        {d.status === "accepted" && (
          <Button
            className="h-12 w-full text-base"
            disabled={isActionLoading}
            onClick={() => pickupMutation.mutate({ deliveryId })}
          >
            {pickupMutation.isPending ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Updating…
              </>
            ) : (
              <>
                <Package className="mr-2 h-5 w-5" />
                Picked Up
              </>
            )}
          </Button>
        )}

        {d.status === "in_transit" && (
          <>
            <div className="rounded-xl border bg-amber-50 p-4 text-center text-amber-800 text-sm">
              Delivery in progress. Complete the delivery when ready.
            </div>

            {showConfirmDeliver ? (
              <div className="space-y-3 rounded-xl border bg-card p-4">
                <p className="text-center font-medium text-sm">
                  Confirm delivery is complete?
                </p>
                <div className="flex gap-3">
                  <Button
                    className="flex-1"
                    disabled={deliverMutation.isPending}
                    onClick={() => deliverMutation.mutate({ deliveryId })}
                    variant="default"
                  >
                    {deliverMutation.isPending ? (
                      <>
                        <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Completing…
                      </>
                    ) : (
                      "Yes, Complete"
                    )}
                  </Button>
                  <Button
                    className="flex-1"
                    disabled={deliverMutation.isPending}
                    onClick={() => setShowConfirmDeliver(false)}
                    variant="outline"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                className="h-12 w-full text-base"
                onClick={() => setShowConfirmDeliver(true)}
              >
                <CheckCircle2 className="mr-2 h-5 w-5" />
                Mark Delivered
              </Button>
            )}
          </>
        )}

        {d.status === "delivered" && (
          <div className="rounded-xl border bg-emerald-50 p-4 text-center text-emerald-800 text-sm">
            ✓ Delivery completed
          </div>
        )}
      </div>
    </div>
  );
}
