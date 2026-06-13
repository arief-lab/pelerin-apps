"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@pèlerin-apps/ui/components/card";
import { Input } from "@pèlerin-apps/ui/components/input";
import { Label } from "@pèlerin-apps/ui/components/label";
import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  CreditCard,
  Download,
  FileDown,
  ShoppingBag,
} from "lucide-react";
import { parseAsString, useQueryState } from "nuqs";
import { toast } from "sonner";

import { orpc } from "@/utils/orpc";

function shortId(id: string): string {
  return `#${id.slice(0, 8)}`;
}

function formatDate(date: Date | string | null | undefined): string {
  if (!date) {
    return "—";
  }
  return new Date(date).toLocaleDateString();
}

const REVENUE_SKELETONS = ["rv-a", "rv-b", "rv-c"] as const;

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function SummaryCard({
  icon,
  iconBg,
  isLoading,
  label,
  value,
}: {
  icon: React.ReactNode;
  iconBg: string;
  isLoading: boolean;
  label: string;
  value: string | number;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="font-medium text-muted-foreground text-sm">
          {label}
        </CardTitle>
        <div className={`rounded-md ${iconBg} p-2`}>{icon}</div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <p className="font-bold text-2xl">{value}</p>
        )}
      </CardContent>
    </Card>
  );
}

function SummaryCards({
  isLoading,
  summary,
}: {
  isLoading: boolean;
  summary: {
    avgOrderValueFormatted: string;
    orderCount: number;
    totalRevenueFormatted: string;
  } | null;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <SummaryCard
        icon={<CreditCard className="h-4 w-4 text-emerald-500" />}
        iconBg="bg-emerald-500/10"
        isLoading={isLoading}
        label="Total Revenue"
        value={summary?.totalRevenueFormatted ?? "€0.00"}
      />
      <SummaryCard
        icon={<ShoppingBag className="h-4 w-4 text-blue-500" />}
        iconBg="bg-blue-500/10"
        isLoading={isLoading}
        label="Order Count"
        value={summary?.orderCount ?? 0}
      />
      <SummaryCard
        icon={<FileDown className="h-4 w-4 text-violet-500" />}
        iconBg="bg-violet-500/10"
        isLoading={isLoading}
        label="Avg. Order Value"
        value={summary?.avgOrderValueFormatted ?? "€0.00"}
      />
    </div>
  );
}

interface OrdersTableProps {
  isExporting: boolean;
  onExport: () => Promise<void>;
  orders: Array<{
    completedAt: Date | string | null;
    driverName: string;
    id: string;
    itemSummary: string;
    totalFormatted: string;
  }>;
}

function OrdersTable({ isExporting, onExport, orders }: OrdersTableProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-sm">
          {orders.length} completed order{orders.length === 1 ? "" : "s"}
        </p>
        <Button disabled={isExporting} onClick={onExport} variant="outline">
          <Download className="mr-2 h-4 w-4" />
          {isExporting ? "Exporting…" : "Export CSV"}
        </Button>
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-lg border md:block">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground text-xs uppercase tracking-wider">
                Order
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground text-xs uppercase tracking-wider">
                Date
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground text-xs uppercase tracking-wider">
                Driver
              </th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground text-xs uppercase tracking-wider">
                Items
              </th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground text-xs uppercase tracking-wider">
                Total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((orderRow) => (
              <tr
                className="transition-colors hover:bg-muted/50"
                key={orderRow.id}
              >
                <td className="px-4 py-3">
                  <span className="font-mono text-muted-foreground text-xs">
                    {shortId(orderRow.id)}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm">
                  {formatDate(orderRow.completedAt)}
                </td>
                <td className="px-4 py-3 text-sm">{orderRow.driverName}</td>
                <td className="max-w-[200px] truncate px-4 py-3 text-sm">
                  {orderRow.itemSummary}
                </td>
                <td className="px-4 py-3 text-right font-medium text-sm">
                  {orderRow.totalFormatted}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-2 md:hidden">
        {orders.map((orderRow) => (
          <Card key={orderRow.id}>
            <CardContent className="space-y-2 py-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-muted-foreground text-xs">
                  {shortId(orderRow.id)}
                </span>
                <span className="font-medium text-sm">
                  {orderRow.totalFormatted}
                </span>
              </div>
              <div className="flex items-center gap-4 text-muted-foreground text-xs">
                <span>{formatDate(orderRow.completedAt)}</span>
                <span>{orderRow.driverName}</span>
              </div>
              <p className="text-muted-foreground text-xs">
                {orderRow.itemSummary}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function RevenueClient() {
  const [dateFrom, setDateFrom] = useQueryState(
    "dateFrom",
    parseAsString.withDefault("").withOptions({ clearOnDefault: true })
  );
  const [dateTo, setDateTo] = useQueryState(
    "dateTo",
    parseAsString.withDefault("").withOptions({ clearOnDefault: true })
  );

  const revenueQuery = useQuery(
    orpc.revenue.getLog.queryOptions({
      input: {
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      },
    })
  );

  const exportMutation = useMutation(orpc.revenue.exportCSV.mutationOptions());

  const data = revenueQuery.data;
  const orders = data?.orders ?? [];
  const summary = data?.summary ?? null;

  const isError = revenueQuery.isError && !revenueQuery.isPending;

  async function handleExport() {
    try {
      const csv = await exportMutation.mutateAsync({
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      });

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `revenue-export-${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success("CSV exported successfully.");
    } catch {
      toast.error("Failed to export CSV. Please try again.");
    }
  }

  // Error state
  if (isError) {
    return (
      <div className="space-y-6">
        <RevenueHeader />
        <DateFilters
          dateFrom={dateFrom}
          dateTo={dateTo}
          onDateFromChange={setDateFrom}
          onDateToChange={setDateTo}
        />
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-12">
            <AlertTriangle className="h-8 w-8 text-destructive" />
            <p className="text-center text-muted-foreground text-sm">
              {revenueQuery.error?.message ?? "Failed to load revenue data."}
            </p>
            <Button onClick={() => revenueQuery.refetch()} variant="outline">
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <RevenueHeader />
      <DateFilters
        dateFrom={dateFrom}
        dateTo={dateTo}
        onDateFromChange={setDateFrom}
        onDateToChange={setDateTo}
      />

      <SummaryCards isLoading={revenueQuery.isPending} summary={summary} />

      {revenueQuery.isPending && (
        <div className="space-y-3">
          {REVENUE_SKELETONS.map((key) => (
            <Skeleton className="h-16 w-full" key={key} />
          ))}
        </div>
      )}

      {!revenueQuery.isPending && orders.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12">
            <ShoppingBag className="h-8 w-8 text-muted-foreground" />
            <p className="text-muted-foreground">No completed orders yet.</p>
            <p className="text-muted-foreground text-xs">
              Orders with a &quot;delivered&quot; status will appear here.
            </p>
          </CardContent>
        </Card>
      )}

      {!revenueQuery.isPending && orders.length > 0 && (
        <OrdersTable
          isExporting={exportMutation.isPending}
          onExport={handleExport}
          orders={orders}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function RevenueHeader() {
  return (
    <div>
      <h1 className="font-bold text-2xl tracking-tight">Revenue</h1>
      <p className="text-muted-foreground text-sm">
        View completed orders and export revenue data.
      </p>
    </div>
  );
}

function DateFilters({
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
}: {
  dateFrom: string;
  dateTo: string;
  onDateFromChange: (v: string) => void;
  onDateToChange: (v: string) => void;
}) {
  return (
    <Card>
      <CardContent className="flex flex-wrap items-end gap-4 pt-6">
        <div className="space-y-2">
          <Label htmlFor="date-from">From</Label>
          <Input
            id="date-from"
            onChange={(e) => onDateFromChange(e.target.value)}
            type="date"
            value={dateFrom}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="date-to">To</Label>
          <Input
            id="date-to"
            onChange={(e) => onDateToChange(e.target.value)}
            type="date"
            value={dateTo}
          />
        </div>
        {(dateFrom || dateTo) && (
          <Button
            onClick={() => {
              onDateFromChange("");
              onDateToChange("");
            }}
            variant="ghost"
          >
            Clear filters
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
