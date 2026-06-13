"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@pèlerin-apps/ui/components/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@pèlerin-apps/ui/components/select";
import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { cn } from "@pèlerin-apps/ui/lib/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft, Loader2, User } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { orpc } from "@/utils/orpc";
import DeliveryTrackingMap from "./delivery-tracking-map";
import ProofPhotoUpload from "./proof-photo-upload";

interface OrderDetailClientProps {
  orderId: string;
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

function NotFoundState() {
  return (
    <div className="flex flex-col items-center gap-4 py-12">
      <p className="text-muted-foreground">Order not found.</p>
      <Link href={"/dashboard/orders" as never}>
        <Button variant="outline">Back to Orders</Button>
      </Link>
    </div>
  );
}

interface AssignDriverSectionProps {
  assignError: string | null;
  drivers: Array<{ id: string; name: string; email: string }>;
  isAssigning: boolean;
  isPending: boolean;
  onAssign: () => void;
  onDriverChange: (id: string) => void;
  selectedDriverId: string;
}

function StatusBadge({ status }: { status: string }) {
  const classes: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    picked_up: "bg-blue-100 text-blue-700",
    delivered: "bg-emerald-100 text-emerald-700",
    cancelled: "bg-red-100 text-red-700",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 font-medium text-xs",
        classes[status] ?? "bg-gray-100 text-gray-700"
      )}
    >
      {status.replace("_", " ")}
    </span>
  );
}

function AssignDriverSection({
  isPending: orderIsPending,
  drivers,
  selectedDriverId,
  onDriverChange,
  onAssign,
  isAssigning,
  assignError,
}: AssignDriverSectionProps) {
  if (!orderIsPending) {
    return <p className="text-muted-foreground text-sm">Unassigned</p>;
  }

  return (
    <div className="space-y-3">
      {drivers.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No drivers available.{" "}
          <Link
            className="text-primary underline"
            href={"/dashboard/drivers" as never}
          >
            Invite drivers first
          </Link>
          .
        </p>
      ) : (
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Select
              onValueChange={(v) => v && onDriverChange(v)}
              value={selectedDriverId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a driver" />
              </SelectTrigger>
              <SelectContent>
                {drivers.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name} ({d.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            disabled={!selectedDriverId || isAssigning}
            onClick={onAssign}
            size="sm"
          >
            {isAssigning ? (
              <>
                <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                Assigning…
              </>
            ) : (
              "Assign"
            )}
          </Button>
        </div>
      )}
      {assignError && <p className="text-red-500 text-sm">{assignError}</p>}
    </div>
  );
}

function DriverInfoCard({
  driver,
  driversQueryIsPending,
  drivers,
  isPending,
  assignError,
  isAssigning,
  selectedDriverId,
  onDriverChange,
  onAssign,
}: {
  assignError: string | null;
  driver: { name: string; email: string } | null;
  drivers: Array<{ id: string; name: string; email: string }>;
  driversQueryIsPending: boolean;
  isAssigning: boolean;
  isPending: boolean;
  onAssign: () => void;
  onDriverChange: (id: string) => void;
  selectedDriverId: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Driver</CardTitle>
      </CardHeader>
      <CardContent>
        {driver ? (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/10">
              <User className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-sm">{driver.name}</p>
              <p className="text-muted-foreground text-xs">{driver.email}</p>
            </div>
          </div>
        ) : null}

        {!driver && driversQueryIsPending && (
          <Skeleton className="h-10 w-full" />
        )}

        {!(driver || driversQueryIsPending) && (
          <AssignDriverSection
            assignError={assignError}
            drivers={drivers}
            isAssigning={isAssigning}
            isPending={isPending}
            onAssign={onAssign}
            onDriverChange={onDriverChange}
            selectedDriverId={selectedDriverId}
          />
        )}
      </CardContent>
    </Card>
  );
}

export default function OrderDetailClient({ orderId }: OrderDetailClientProps) {
  const queryClient = useQueryClient();
  const [selectedDriverId, setSelectedDriverId] = useState<string>("");

  const orderQuery = useQuery(
    orpc.orders.getById.queryOptions({ input: { id: orderId } })
  );
  const driversQuery = useQuery(orpc.drivers.list.queryOptions());
  const assignMutation = useMutation(
    orpc.orders.assignDriver.mutationOptions()
  );

  const assignError = assignMutation.isError
    ? (assignMutation.error?.message ?? "Failed to assign driver.")
    : null;

  const result = orderQuery.data;
  const order = result?.order ?? null;
  const delivery = result?.delivery ?? null;

  if (orderQuery.isPending) {
    return <SkeletonLoading />;
  }

  if (orderQuery.isError && !orderQuery.isPending) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <AlertTriangle className="h-8 w-8 text-destructive" />
        <p className="text-center text-muted-foreground text-sm">
          {orderQuery.error?.message ?? "Failed to load order."}
        </p>
        <Button onClick={() => orderQuery.refetch()} variant="outline">
          Retry
        </Button>
      </div>
    );
  }

  if (!order) {
    return <NotFoundState />;
  }

  const lineItems = order.lineItems ?? [];
  const drivers = driversQuery.data?.drivers ?? [];
  const driver = delivery?.driver ?? null;
  const isPending = order.status === "pending";

  const handleAssign = () => {
    if (!selectedDriverId) {
      return;
    }

    assignMutation
      .mutateAsync({
        orderId,
        driverId: selectedDriverId,
      })
      .then(() => {
        toast.success("Driver assigned successfully.");
        setSelectedDriverId("");
        queryClient.invalidateQueries({
          queryKey: orpc.orders.getById.key({ input: { id: orderId } }),
        });
      })
      .catch(() => {
        // error reflected by mutation state
      });
  };

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        className="inline-flex items-center gap-1 text-muted-foreground text-sm transition-colors hover:text-foreground"
        href={"/dashboard/orders" as never}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Orders
      </Link>

      {/* Order info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            Order #{order.id.slice(0, 8)}
            <StatusBadge status={order.status} />
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created</span>
            <span>{new Date(order.createdAt).toLocaleString()}</span>
          </div>
          {order.updatedAt && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Updated</span>
              <span>{new Date(order.updatedAt).toLocaleString()}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Addresses */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Pickup</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              {order.pickupAddress}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Delivery</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              {order.deliveryAddress}
            </p>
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
              <div className="flex items-center justify-between py-2 font-semibold">
                <span>Total</span>
                <span>
                  €
                  {(
                    lineItems.reduce(
                      (sum, item) => sum + item.priceCents * item.quantity,
                      0
                    ) / 100
                  ).toFixed(2)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notes */}
      {order.notes && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">{order.notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Driver info */}
      <DriverInfoCard
        assignError={assignError}
        driver={driver}
        drivers={drivers}
        driversQueryIsPending={driversQuery.isPending}
        isAssigning={assignMutation.isPending}
        isPending={isPending}
        onAssign={handleAssign}
        onDriverChange={setSelectedDriverId}
        selectedDriverId={selectedDriverId}
      />

      {/* Proof of delivery photo */}
      {delivery?.id && (
        <ProofPhotoUpload
          canUpload={false}
          deliveryId={delivery.id}
          existingPhotoUrl={delivery.proofPhotoUrl}
          orderId={orderId}
        />
      )}

      {/* Live tracking map — only when driver is assigned */}
      {delivery?.id && delivery?.driverId && (
        <DeliveryTrackingMap deliveryId={delivery.id} />
      )}
    </div>
  );
}
