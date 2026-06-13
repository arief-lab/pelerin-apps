"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@pèlerin-apps/ui/components/card";
import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  ExternalLink,
  ImageIcon,
  Store,
} from "lucide-react";
import Link from "next/link";

import { orpc } from "@/utils/orpc";

function SkeletonLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton className="h-32 w-full" key={`skel-${i}`} />
        ))}
      </div>
    </div>
  );
}

export default function CustomersPage() {
  const customersQuery = useQuery(orpc.customers.list.queryOptions());

  if (customersQuery.isPending) {
    return <SkeletonLoading />;
  }

  if (customersQuery.isError && !customersQuery.isPending) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <AlertTriangle className="h-8 w-8 text-destructive" />
        <p className="text-center text-muted-foreground text-sm">
          {customersQuery.error?.message ?? "Failed to load stores."}
        </p>
        <Button onClick={() => customersQuery.refetch()} variant="outline">
          Retry
        </Button>
      </div>
    );
  }

  const customers = customersQuery.data ?? [];

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        className="inline-flex items-center gap-1 text-muted-foreground text-sm transition-colors hover:text-foreground"
        href={"/dashboard" as never}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bold text-2xl tracking-tight">Stores</h1>
          <p className="text-muted-foreground text-sm">
            {customers.length} store{customers.length === 1 ? "" : "s"}{" "}
            registered
          </p>
        </div>
      </div>

      {customers.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {customers.map((c) => (
            <Card key={c.id}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Store className="h-4 w-4 text-muted-foreground" />
                  <span className="truncate">{c.name}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1 text-muted-foreground text-xs">
                  <p>
                    <span className="font-medium">Slug:</span> {c.slug}
                  </p>
                  <p>
                    <span className="font-medium">Created:</span>{" "}
                    {new Date(c.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Link
                    className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 font-medium text-xs transition-colors hover:bg-accent"
                    href={`/dashboard/customers/${c.id}` as never}
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    Media
                  </Link>
                  <Link
                    className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 font-medium text-xs transition-colors hover:bg-accent"
                    href={`http://${c.slug}.localhost:3000`}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Storefront
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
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
