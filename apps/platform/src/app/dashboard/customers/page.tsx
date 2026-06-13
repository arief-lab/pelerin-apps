"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@pèlerin-apps/ui/components/card";
import { Input } from "@pèlerin-apps/ui/components/input";
import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  ExternalLink,
  ImageIcon,
  Search,
  Store,
  X,
} from "lucide-react";
import Link from "next/link";
import { parseAsString, parseAsStringLiteral, useQueryState } from "nuqs";

import { orpc } from "@/utils/orpc";

function SkeletonLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <Skeleton className="h-32 w-full" key={`skel-${n}`} />
        ))}
      </div>
    </div>
  );
}

export default function CustomersPage() {
  const [search, setSearch] = useQueryState(
    "q",
    parseAsString
      .withDefault("")
      .withOptions({ clearOnDefault: true, throttleMs: 400 })
  );
  const [sort, setSort] = useQueryState(
    "sort",
    parseAsStringLiteral(["", "name", "recent"] as const)
      .withDefault("")
      .withOptions({ clearOnDefault: true })
  );

  const customersQuery = useQuery(
    orpc.customers.list.queryOptions(
      search || sort
        ? {
            ...(search ? { search } : {}),
            ...(sort ? { sort } : {}),
          }
        : undefined
    )
  );
  const customers = customersQuery.data ?? [];

  const isFiltered = !!search || !!sort;

  if (customersQuery.isPending) {
    return <SkeletonLoading />;
  }

  if (customersQuery.isError && !customersQuery.isPending) {
    return (
      <div className="space-y-6">
        <BackLink />
        <Header
          allCount={customers.length}
          filteredCount={customers.length}
          isFiltered={isFiltered}
        />
        <CustomerFilterBar
          onSearchChange={setSearch}
          onSortChange={setSort}
          search={search}
          sort={sort}
        />
        <div className="flex flex-col items-center gap-4 py-12">
          <AlertTriangle className="h-8 w-8 text-destructive" />
          <p className="text-center text-muted-foreground text-sm">
            {customersQuery.error?.message ?? "Failed to load stores."}
          </p>
          <Button onClick={() => customersQuery.refetch()} variant="outline">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BackLink />

      <Header
        allCount={customers.length}
        filteredCount={customers.length}
        isFiltered={isFiltered}
      />

      <CustomerFilterBar
        onSearchChange={setSearch}
        onSortChange={setSort}
        search={search}
        sort={sort}
      />

      {renderCustomersContent({ customers, isFiltered })}
    </div>
  );
}

function renderCustomersContent({
  customers,
  isFiltered,
}: {
  customers: Array<{
    createdAt: Date | string;
    id: string;
    name: string;
    slug: string;
  }>;
  isFiltered: boolean;
}) {
  if (customers.length === 0 && !isFiltered) {
    return <EmptyState />;
  }

  if (customers.length === 0) {
    return <FilteredEmptyState />;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {customers.map((c) => (
        <CustomerCard customer={c} key={c.id} />
      ))}
    </div>
  );
}

function BackLink() {
  return (
    <Link
      className="inline-flex items-center gap-1 text-muted-foreground text-sm transition-colors hover:text-foreground"
      href={"/dashboard" as never}
    >
      <ArrowLeft className="h-4 w-4" />
      Back to Dashboard
    </Link>
  );
}

function Header({
  allCount,
  filteredCount,
  isFiltered,
}: {
  allCount: number;
  filteredCount: number;
  isFiltered: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-bold text-2xl tracking-tight">Stores</h1>
        <p className="text-muted-foreground text-sm">
          {isFiltered
            ? `${filteredCount} of ${allCount} store${allCount === 1 ? "" : "s"} registered`
            : `${allCount} store${allCount === 1 ? "" : "s"} registered`}
        </p>
      </div>
    </div>
  );
}

function CustomerFilterBar({
  search,
  sort,
  onSearchChange,
  onSortChange,
}: {
  search: string;
  sort: string;
  onSearchChange: (v: string) => void;
  onSortChange: (v: "" | "name" | "recent") => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Search */}
      <div className="relative max-w-sm flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pr-8 pl-9"
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by name…"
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

      {/* Sort dropdown */}
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground text-xs">Sort by:</span>
        {[
          { value: "" as const, label: "Default" },
          { value: "name" as const, label: "Name" },
          { value: "recent" as const, label: "Most Recent" },
        ].map((opt) => (
          <button
            className={
              opt.value === sort
                ? "inline-flex items-center rounded-full bg-primary px-3 py-1 font-medium text-primary-foreground text-xs transition-colors hover:bg-primary/90"
                : "inline-flex items-center rounded-full bg-muted px-3 py-1 font-medium text-muted-foreground text-xs transition-colors hover:bg-muted/80"
            }
            key={opt.value}
            onClick={() => onSortChange(opt.value)}
            type="button"
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function CustomerCard({
  customer,
}: {
  customer: {
    createdAt: Date | string;
    id: string;
    name: string;
    slug: string;
  };
}) {
  return (
    <Card key={customer.id}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Store className="h-4 w-4 text-muted-foreground" />
          <span className="truncate">{customer.name}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1 text-muted-foreground text-xs">
          <p>
            <span className="font-medium">Slug:</span> {customer.slug}
          </p>
          <p>
            <span className="font-medium">Created:</span>{" "}
            {new Date(customer.createdAt).toLocaleDateString()}
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 font-medium text-xs transition-colors hover:bg-accent"
            href={`/dashboard/customers/${customer.id}` as never}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Media
          </Link>
          <Link
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 font-medium text-xs transition-colors hover:bg-accent"
            href={`http://${customer.slug}.localhost:3000`}
            rel="noopener noreferrer"
            target="_blank"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Storefront
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-4 py-16">
      <Store className="h-12 w-12 text-muted-foreground/40" />
      <h3 className="font-medium text-lg">No stores registered</h3>
      <p className="max-w-sm text-center text-muted-foreground text-sm">
        Stores appear here when customers register through the storefront signup
        page.
      </p>
    </div>
  );
}

function FilteredEmptyState() {
  return (
    <div className="flex flex-col items-center gap-4 py-16">
      <Search className="h-12 w-12 text-muted-foreground/40" />
      <h3 className="font-medium text-lg">No stores match your search</h3>
      <p className="max-w-sm text-center text-muted-foreground text-sm">
        Try adjusting your search or clearing the filters.
      </p>
    </div>
  );
}
