"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import { Card, CardContent } from "@pèlerin-apps/ui/components/card";
import { Input } from "@pèlerin-apps/ui/components/input";
import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { cn } from "@pèlerin-apps/ui/lib/utils";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryState,
} from "nuqs";
import { useMemo } from "react";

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

function OrdersEmpty({ isFiltered }: { isFiltered?: boolean }) {
  if (isFiltered) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12">
          <Search className="h-8 w-8 text-muted-foreground" />
          <p className="text-muted-foreground">No orders match your filters.</p>
          <p className="text-muted-foreground text-xs">
            Try adjusting your search or clearing the filters.
          </p>
        </CardContent>
      </Card>
    );
  }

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
  isFiltered,
  orders,
}: {
  isLoading: boolean;
  isFiltered: boolean;
  orders: Order[];
}) {
  if (isLoading) {
    return <OrdersSkeleton />;
  }

  if (orders.length === 0) {
    return <OrdersEmpty isFiltered={isFiltered} />;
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
// Filter & pagination sub-components
// ---------------------------------------------------------------------------

function OrdersHeader({
  allOrdersCount,
  filteredCount,
  isFiltered,
}: {
  allOrdersCount: number;
  filteredCount: number;
  isFiltered: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-bold text-2xl tracking-tight">Orders</h1>
        <p className="text-muted-foreground text-sm">
          {isFiltered
            ? `${filteredCount} of ${allOrdersCount} order${allOrdersCount === 1 ? "" : "s"}`
            : `${allOrdersCount} order${allOrdersCount === 1 ? "" : "s"}`}
        </p>
      </div>
      <Link href={"/orders/new" as never}>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Order
        </Button>
      </Link>
    </div>
  );
}

const STATUS_OPTIONS: Array<{
  value: "" | "pending" | "picked_up" | "delivered" | "cancelled";
  label: string;
  className: string;
}> = [
  {
    value: "",
    label: "All",
    className: "bg-primary text-primary-foreground hover:bg-primary/90",
  },
  {
    value: "pending",
    label: "Pending",
    className:
      "bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400",
  },
  {
    value: "picked_up",
    label: "Picked Up",
    className:
      "bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400",
  },
  {
    value: "delivered",
    label: "Delivered",
    className:
      "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400",
  },
  {
    value: "cancelled",
    label: "Cancelled",
    className:
      "bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400",
  },
];

function OrdersFilterBar({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: {
  search: string;
  status: string;
  onSearchChange: (v: string) => void;
  onStatusChange: (
    v: "" | "pending" | "picked_up" | "delivered" | "cancelled"
  ) => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Search */}
      <div className="relative max-w-sm flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pr-8 pl-9"
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by address…"
          type="text"
          value={search}
        />
        {search && (
          <button
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
            onClick={() => onSearchChange("")}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Status filter chips */}
      <div className="flex flex-wrap gap-1.5">
        {STATUS_OPTIONS.map((opt) => (
          <button
            className={cn(
              "inline-flex items-center rounded-full px-3 py-1 font-medium text-xs transition-colors",
              opt.value === status
                ? opt.className
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            )}
            key={opt.value}
            onClick={() => onStatusChange(opt.value)}
            type="button"
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function PaginationControls({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  const pageNumbers = useMemo(() => {
    const delta = 2;
    const start = Math.max(1, currentPage - delta);
    const end = Math.min(totalPages, currentPage + delta);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [currentPage, totalPages]);

  return (
    <div className="flex items-center justify-center gap-1">
      <Button
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        size="sm"
        variant="outline"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {pageNumbers[0] > 1 && (
        <>
          <Button
            className="min-w-[2rem]"
            onClick={() => onPageChange(1)}
            size="sm"
            variant="outline"
          >
            1
          </Button>
          {pageNumbers[0] > 2 && (
            <span className="px-1 text-muted-foreground">…</span>
          )}
        </>
      )}

      {pageNumbers.map((p) => (
        <Button
          className="min-w-[2rem]"
          key={p}
          onClick={() => onPageChange(p)}
          size="sm"
          variant={p === currentPage ? "default" : "outline"}
        >
          {p}
        </Button>
      ))}

      {pageNumbers[pageNumbers.length - 1] < totalPages && (
        <>
          {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
            <span className="px-1 text-muted-foreground">…</span>
          )}
          <Button
            className="min-w-[2rem]"
            onClick={() => onPageChange(totalPages)}
            size="sm"
            variant="outline"
          >
            {totalPages}
          </Button>
        </>
      )}

      <Button
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        size="sm"
        variant="outline"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function OrdersClient() {
  const [search, setSearch] = useQueryState(
    "q",
    parseAsString
      .withDefault("")
      .withOptions({ clearOnDefault: true, throttleMs: 400 })
  );
  const [status, setStatus] = useQueryState(
    "status",
    parseAsStringLiteral([
      "" as const,
      "pending",
      "picked_up",
      "delivered",
      "cancelled",
    ] as const)
      .withDefault("")
      .withOptions({ clearOnDefault: true })
  );
  const [page, setPage] = useQueryState(
    "page",
    parseAsInteger.withDefault(1).withOptions({ clearOnDefault: true })
  );

  const ordersQuery = useQuery(
    orpc.orders.list.queryOptions({
      input: {
        status: status ? status : undefined,
        search: search || undefined,
        page,
        pageSize: 10,
      },
    })
  );

  const data = ordersQuery.data;
  const allOrders = data?.orders ?? [];
  const totalPages = data?.total ? Math.ceil(data.total / data.pageSize) : 1;
  const safePage = Math.min(Math.max(1, page), totalPages);

  const isFiltered = !!status || !!search;

  const totalCount = data?.total ?? 0;
  const currentCount = allOrders.length;

  if (ordersQuery.isError && !ordersQuery.isPending) {
    return (
      <div className="space-y-6">
        <OrdersHeader
          allOrdersCount={totalCount}
          filteredCount={currentCount}
          isFiltered={isFiltered}
        />
        <OrdersFilterBar
          onSearchChange={setSearch}
          onStatusChange={(s) => {
            setStatus(s);
            setPage(1);
          }}
          search={search}
          status={status}
        />
        <div className="flex flex-col items-center gap-4 py-12">
          <AlertTriangle className="h-8 w-8 text-destructive" />
          <p className="text-center text-muted-foreground text-sm">
            {ordersQuery.error?.message ?? "Failed to load orders."}
          </p>
          <Button onClick={() => ordersQuery.refetch()} variant="outline">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <OrdersHeader
        allOrdersCount={totalCount}
        filteredCount={currentCount}
        isFiltered={isFiltered}
      />
      <OrdersFilterBar
        onSearchChange={setSearch}
        onStatusChange={(s) => {
          setStatus(s);
          setPage(1);
        }}
        search={search}
        status={status}
      />

      <OrdersContent
        isFiltered={isFiltered}
        isLoading={ordersQuery.isPending}
        orders={allOrders}
      />

      {!ordersQuery.isPending && totalPages > 1 && (
        <PaginationControls
          currentPage={safePage}
          onPageChange={setPage}
          totalPages={totalPages}
        />
      )}
    </div>
  );
}
