"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import { Card, CardContent } from "@pèlerin-apps/ui/components/card";
import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { cn } from "@pèlerin-apps/ui/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Boxes, Plus } from "lucide-react";
import Link from "next/link";

import { orpc } from "@/utils/orpc";

const ORDER_SKELETONS = ["ol-a", "ol-b", "ol-c", "ol-d"] as const;

interface Order {
  createdAt: Date | string;
  deliveryAddress: string;
  id: string;
  lineItems: unknown[] | null;
  pickupAddress: string;
  status: string;
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function OrdersSkeleton() {
  return (
    <div className="space-y-3">
      {ORDER_SKELETONS.map((key) => (
        <Skeleton className="h-20 w-full" key={key} />
      ))}
    </div>
  );
}

function OrdersEmpty() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-12">
        <Boxes className="h-8 w-8 text-muted-foreground" />
        <p className="text-muted-foreground">No orders yet.</p>
        <Link href={"/orders/new" as never}>
          <Button variant="outline">Create your first order</Button>
        </Link>
      </CardContent>
    </Card>
  );
}

function OrdersContent({
  isLoading,
  orders,
}: {
  isLoading: boolean;
  orders: Order[];
}) {
  if (isLoading) {
    return <OrdersSkeleton />;
  }

  if (orders.length === 0) {
    return <OrdersEmpty />;
  }

  return <OrdersList orders={orders} />;
}

function OrdersList({ orders }: { orders: Order[] }) {
  return (
    <div className="space-y-2">
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  return (
    <Link
      className="block rounded-lg border p-4 transition-colors hover:bg-accent"
      href={`/dashboard/orders/${order.id}` as never}
    >
      <div className="flex items-center justify-between">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <p className="font-medium font-mono text-muted-foreground text-xs">
              #{order.id.slice(0, 8)}
            </p>
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 font-medium text-xs",
                order.status === "pending" && "bg-amber-100 text-amber-700",
                order.status === "picked_up" && "bg-blue-100 text-blue-700",
                order.status === "delivered" &&
                  "bg-emerald-100 text-emerald-700",
                order.status === "cancelled" && "bg-red-100 text-red-700"
              )}
            >
              {order.status.replace("_", " ")}
            </span>
          </div>
          <p className="truncate font-medium text-sm">{order.pickupAddress}</p>
          <p className="truncate text-muted-foreground text-xs">
            → {order.deliveryAddress}
          </p>
          {order.lineItems && order.lineItems.length > 0 && (
            <p className="text-muted-foreground text-xs">
              {order.lineItems.length} item
              {order.lineItems.length === 1 ? "" : "s"}
            </p>
          )}
        </div>
        <span className="ml-4 shrink-0 text-muted-foreground text-xs">
          {new Date(order.createdAt).toLocaleDateString()}
        </span>
      </div>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function OrdersClient() {
  const ordersQuery = useQuery(orpc.orders.list.queryOptions());

  const orders = ordersQuery.data ?? [];

  if (ordersQuery.isError && !ordersQuery.isPending) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <AlertTriangle className="h-8 w-8 text-destructive" />
        <p className="text-center text-muted-foreground text-sm">
          {ordersQuery.error?.message ?? "Failed to load orders."}
        </p>
        <Button onClick={() => ordersQuery.refetch()} variant="outline">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bold text-2xl tracking-tight">Orders</h1>
          <p className="text-muted-foreground text-sm">
            {orders.length} order{orders.length === 1 ? "" : "s"}
          </p>
        </div>
        <Link href={"/orders/new" as never}>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Order
          </Button>
        </Link>
      </div>

      <OrdersContent isLoading={ordersQuery.isPending} orders={orders} />
    </div>
  );
}
