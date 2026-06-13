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
import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  Boxes,
  CreditCard,
  Package,
  Plus,
  Truck,
} from "lucide-react";
import Link from "next/link";

import { orpc } from "@/utils/orpc";

interface DashboardOverviewProps {
  userName?: string | null;
}

const ORDER_SKELETONS = ["oa", "ob", "oc"] as const;

interface StatCardProps {
  bg: string;
  color: string;
  icon: LucideIcon;
  isError: boolean;
  isLoading: boolean;
  label: string;
  value: string | number;
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  bg,
  isLoading,
  isError,
}: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="font-medium text-muted-foreground text-sm">
          {label}
        </CardTitle>
        <div className={cn("rounded-md p-2", bg)}>
          <Icon className={cn("h-4 w-4", color)} />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? <Skeleton className="h-8 w-20" /> : null}
        {isError && !isLoading ? (
          <p className="text-destructive text-sm">Failed to load</p>
        ) : null}
        {isLoading || isError ? null : (
          <p className="font-bold text-2xl">{value}</p>
        )}
      </CardContent>
    </Card>
  );
}

interface RecentOrdersListProps {
  errorMessage?: string;
  isError: boolean;
  isLoading: boolean;
  onRetry: () => void;
  orders: Array<{
    id: string;
    pickupAddress: string;
    deliveryAddress: string;
    status: string;
    createdAt: Date | string;
  }>;
}

function RecentOrdersList({
  orders,
  isLoading,
  isError,
  errorMessage,
  onRetry,
}: RecentOrdersListProps) {
  if (isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-8">
          <AlertTriangle className="h-8 w-8 text-destructive" />
          <p className="text-center text-muted-foreground text-sm">
            {errorMessage ?? "Failed to load orders."}
          </p>
          <Button onClick={onRetry} variant="outline">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-2">
        {ORDER_SKELETONS.map((key) => (
          <Skeleton className="h-16 w-full" key={key} />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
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
    );
  }

  return (
    <div className="space-y-2">
      {orders.map((order) => (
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
                  order.status === "pending" && "bg-amber-100 text-amber-700",
                  order.status === "picked_up" && "bg-blue-100 text-blue-700",
                  order.status === "delivered" &&
                    "bg-emerald-100 text-emerald-700",
                  order.status === "cancelled" && "bg-red-100 text-red-700"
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
  );
}

export default function DashboardOverview({
  userName,
}: DashboardOverviewProps) {
  const ordersQuery = useQuery(
    orpc.orders.list.queryOptions({
      input: { page: 1, pageSize: 5 },
    })
  );
  const inventoryQuery = useQuery(orpc.inventory.list.queryOptions());
  const driversQuery = useQuery(orpc.drivers.list.queryOptions());

  const orders = ordersQuery.data?.orders ?? [];
  const inventory = inventoryQuery.data?.items ?? [];
  const drivers = driversQuery.data?.drivers ?? [];

  const ordersError = ordersQuery.isError && !ordersQuery.isPending;
  const inventoryError = inventoryQuery.isError && !inventoryQuery.isPending;
  const driversError = driversQuery.isError && !driversQuery.isPending;

  const stats = [
    {
      label: "Pending Orders",
      value: orders.filter((o) => o.status === "pending").length,
      icon: Boxes,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
      isLoading: ordersQuery.isPending,
      isError: ordersError,
    },
    {
      label: "Active Drivers",
      value: drivers.length,
      icon: Truck,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      isLoading: driversQuery.isPending,
      isError: driversError,
    },
    {
      label: "Today's Revenue",
      value: "€0",
      icon: CreditCard,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      isLoading: false,
      isError: false,
    },
    {
      label: "Inventory Items",
      value: inventory.length,
      icon: Package,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
      isLoading: inventoryQuery.isPending,
      isError: inventoryError,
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
        {stats.map((stat) => (
          <StatCard
            bg={stat.bg}
            color={stat.color}
            icon={stat.icon}
            isError={stat.isError}
            isLoading={stat.isLoading}
            key={stat.label}
            label={stat.label}
            value={stat.value}
          />
        ))}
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
        <RecentOrdersList
          errorMessage={ordersQuery.error?.message}
          isError={ordersError}
          isLoading={ordersQuery.isPending}
          onRetry={() => ordersQuery.refetch()}
          orders={recentOrders}
        />
      </div>
    </div>
  );
}
