"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft, Store } from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { toast } from "sonner";

import ImageUploader from "@/components/image-uploader";
import { orpc } from "@/utils/orpc";

interface CustomerDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function CustomerDetailPage({
  params,
}: CustomerDetailPageProps) {
  const { id } = use(params);

  return <CustomerDetailClient customerId={id} />;
}

function CustomerDetailClient({ customerId }: { customerId: string }) {
  const queryClient = useQueryClient();

  // Fetch all customers so we can find this one's name
  const customersQuery = useQuery(orpc.customers.list.queryOptions());
  const customer = customersQuery.data?.find((c) => c.id === customerId);

  // Fetch storefront config via platform procedure
  const configQuery = useQuery(
    orpc.storefront.getConfigByCustomerId.queryOptions({
      input: { customerId },
    })
  );

  // Update config via platform procedure
  const updateConfigMutation = useMutation(
    orpc.storefront.updateConfigByCustomerId.mutationOptions()
  );

  const handleLogoChange = async (url: string | null) => {
    try {
      await updateConfigMutation.mutateAsync({
        customerId,
        logoUrl: url ?? "",
      });
      queryClient.invalidateQueries({
        queryKey: orpc.storefront.getConfigByCustomerId.key({
          input: { customerId },
        }),
      });
      if (url) {
        toast.success("Logo updated.");
      }
    } catch {
      toast.error("Failed to update logo.");
    }
  };

  const handleBannerChange = async (url: string | null) => {
    try {
      await updateConfigMutation.mutateAsync({
        customerId,
        bannerUrl: url ?? "",
      });
      queryClient.invalidateQueries({
        queryKey: orpc.storefront.getConfigByCustomerId.key({
          input: { customerId },
        }),
      });
      if (url) {
        toast.success("Banner updated.");
      }
    } catch {
      toast.error("Failed to update banner.");
    }
  };

  if (customersQuery.isPending || configQuery.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <Store className="h-12 w-12 text-muted-foreground/40" />
        <h3 className="font-medium text-lg">Store not found</h3>
        <Link href={"/dashboard/customers" as never}>
          <Button variant="outline">Back to Stores</Button>
        </Link>
      </div>
    );
  }

  if (configQuery.isError && !configQuery.isPending) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <AlertTriangle className="h-8 w-8 text-destructive" />
        <p className="text-center text-muted-foreground text-sm">
          {configQuery.error?.message ?? "Failed to load storefront config."}
        </p>
        <Button onClick={() => configQuery.refetch()} variant="outline">
          Retry
        </Button>
      </div>
    );
  }

  const config = configQuery.data;

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        className="inline-flex items-center gap-1 text-muted-foreground text-sm transition-colors hover:text-foreground"
        href={"/dashboard/customers" as never}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Stores
      </Link>

      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Store className="h-5 w-5 text-muted-foreground" />
          <h1 className="font-bold text-2xl tracking-tight">{customer.name}</h1>
        </div>
        <p className="text-muted-foreground text-sm">
          Slug: {customer.slug} &middot; Created{" "}
          {new Date(customer.createdAt).toLocaleDateString()}
        </p>
      </div>

      {/* Image uploaders with auto-save */}
      {config && (
        <div className="grid gap-6 md:grid-cols-2">
          <ImageUploader
            currentUrl={config.logoUrl}
            label="Store Logo"
            onUrlChange={handleLogoChange}
          />

          <ImageUploader
            currentUrl={config.bannerUrl}
            label="Banner Image"
            onUrlChange={handleBannerChange}
          />
        </div>
      )}
    </div>
  );
}
