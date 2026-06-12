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
import { AlertTriangle, Boxes, CreditCard, Package, Plus, Truck } from "lucide-react";
import Link from "next/link";

import { orpc } from "@/utils/orpc";

interface DashboardOverviewProps {
  userName?: string | null;
}

export default function DashboardOverview({
  userName,
}: DashboardOverviewProps) {
  const ordersQuery = useQuery(orpc.orders.list.queryOptions());
  const inventoryQuery = useQuery(orpc.inventory.list.queryOptions());
  const driversQuery = useQuery(orpc.drivers.list.queryOptions());

  const orders = ordersQuery.data ?? [];
  const inventory = inventoryQuery.data ?? [];
  const drivers = driversQuery.data?.drivers ?? [];

  const ordersError = ordersQuery.isError && !ordersQuery.isPending;
  const inventoryError = inventoryQuery.isError && !inventoryQuery.isPending;
  const driversError = driversQuery.isError && !driversQuery.isPending;
  const isLoadingOrders = ordersQuery.isPending;
  const isLoadingDrivers = driversQuery.isPending;
  const isLoadingInventory = inventoryQuery.isPending;

  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const activeDrivers = drivers.length;

  const stats = [
    {
      label: "Pending Orders",
      value: pendingOrders,
      icon: Boxes,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      label: "Active Drivers",
      value: activeDrivers,
      icon: Truck,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "Today's Revenue",
      value: "€0",
      icon: CreditCard,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Inventory Items",
      value: inventory.length,
      icon: Package,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
    },
  ] as const;

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div>
        <h1 className="font-bold text-2xl tracking-tight">
          Welcome{userName ? `, ${userName}` : ""}
        </h1>
        <p className="text-muted-foreground">
          Here&apos;s what&apos;s happening with your store today.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const isError =
            (stat.label === "Pending Orders" && ordersError) ||
            (stat.label === "Active Drivers" && driversError) ||
            (stat.label === "Inventory Items" && inventoryError);

          return (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="font-medium text-muted-foreground text-sm">
                  {stat.label}
                </CardTitle>
                <div className={cn("rounded-md p-2", stat.bg)}>
                  <stat.icon className={cn("h-4 w-4", stat.color)} />
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingOrders || isLoadingDrivers || isLoadingInventory ? (
                  <Skeleton className="h-8 w-20" />
                ) : isError ? (
                  <p className="text-destructive text-sm">
                    Failed to load
                  </p>
                ) : (
                  <p className="font-bold text-2xl">{stat.value}</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3">
        <Link href={"/orders/new" as never}>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Order
          </Button>
        </Link>
        <Link href={"/dashboard/inventory" as never}>
          <Button variant="outline">
            <Plus className="mr-2 h-4 w-4" />
            Add Inventory
          </Button>
        </Link>
      </div>

      {/* Recent orders */}
      <div>
        <h2 className="mb-3 font-semibold text-lg">Recent Orders</h2>
        {ordersError ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-8">
              <AlertTriangle className="h-8 w-8 text-destructive" />
              <p className="text-center text-muted-foreground text-sm">
                {ordersQuery.error?.message ?? "Failed to load orders."}
              </p>
              <Button
                onClick={() => ordersQuery.refetch()}
                variant="outline"
              >
                Retry
              </Button>
            </CardContent>
          </Card>
        ) : ordersQuery.isPending ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton className="h-16 w-full" key={i} />
            ))}
          </div>
        ) : recentOrders.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-8">
              <Boxes className="h-8 w-8 text-muted-foreground" />
              <p className="text-muted-foreground text-sm">
                No orders yet. Create your first order to get started.
              </p>
              <Link href={"/orders/new" as never}>
                <Button size="sm" variant="outline">
                  Create Order
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {recentOrders.map((order) => (
              <Link
                className="block rounded-lg border p-4 transition-colors hover:bg-accent"
                href={`/dashboard/orders/${order.id}` as never}
                key={order.id}
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium text-sm">{order.pickupAddress}</p>
                    <p className="text-muted-foreground text-xs">
                      → {order.deliveryAddress}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 font-medium text-xs",
                        order.status === "pending" &&
                          "bg-amber-100 text-amber-700",
                        order.status === "picked_up" &&
                          "bg-blue-100 text-blue-700",
                        order.status === "delivered" &&
                          "bg-emerald-100 text-emerald-700",
                        order.status === "cancelled" &&
                          "bg-red-100 text-red-700"
                      )}
                    >
                      {order.status.replace("_", " ")}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
