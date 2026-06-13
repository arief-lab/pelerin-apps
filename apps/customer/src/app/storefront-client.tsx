"use client";

import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { useQuery } from "@tanstack/react-query";
import { ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { useCustomer } from "@/lib/customer-context";
import { useCartStore } from "@/stores/cart";
import { orpc } from "@/utils/orpc";

const CATALOG_SKELETONS = ["c-a", "c-b", "c-c", "c-d", "c-e", "c-f"] as const;

interface StorefrontClientProps {
  subdomainSlug: string | null;
}

export default function StorefrontClient({
  subdomainSlug,
}: StorefrontClientProps) {
  const customer = useCustomer();
  const cartTotal = useCartStore((s) => s.totalItems());

  const catalogQuery = useQuery(orpc.storefront.getCatalog.queryOptions());
  const configQuery = useQuery(orpc.storefront.getConfig.queryOptions());

  const catalog = catalogQuery.data;
  const config = configQuery.data;
  const items = catalog?.items ?? [];
  const isPending = catalogQuery.isPending || configQuery.isPending;

  // Apex domain (no subdomain) → landing page
  if (!subdomainSlug) {
    return <LandingPage />;
  }

  // No customer resolved → not found is handled by layout
  if (!customer) {
    return <ComingSoon />;
  }

  // Storefront is explicitly inactive
  if (config && !config.isActive) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <ShoppingBag className="h-8 w-8 text-muted-foreground" />
        </div>
        <h1 className="font-bold text-2xl">
          {config.brandName ?? customer.name}
        </h1>
        <p className="text-muted-foreground">
          Our store is coming soon. Check back later!
        </p>
      </div>
    );
  }

  // --- Active storefront ---
  const brandColor = config?.brandColor ?? "#000000";

  return (
    <div className="min-h-full">
      {/* Branded header */}
      <header className="border-b" style={{ borderColor: `${brandColor}30` }}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            {config?.logoUrl && (
              <Image
                alt={config.brandName ?? "Store"}
                className="h-8 w-8 rounded object-cover"
                height={32}
                src={config.logoUrl}
                unoptimized
                width={32}
              />
            )}
            <h1 className="font-bold text-lg" style={{ color: brandColor }}>
              {config?.brandName ?? customer.name}
            </h1>
          </div>
          <Link
            className="relative inline-flex items-center gap-1 rounded-md px-3 py-1.5 font-medium text-sm transition-colors hover:bg-muted"
            href={"/cart" as never}
          >
            <ShoppingBag className="h-4 w-4" />
            Cart
            {cartTotal > 0 && (
              <span
                className="absolute -top-0.5 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 font-bold text-primary-foreground text-xs"
                style={{
                  backgroundColor: brandColor,
                }}
              >
                {cartTotal}
              </span>
            )}
          </Link>
        </div>
      </header>

      {/* Product grid */}
      <main className="mx-auto max-w-6xl px-6 py-8">
        <ProductGridContent
          brandColor={brandColor}
          isPending={isPending}
          items={items}
        />
      </main>
    </div>
  );
}

function ProductGridContent({
  brandColor,
  isPending,
  items,
}: {
  brandColor: string;
  isPending: boolean;
  items: Array<{
    description: string | null;
    id: string;
    imageUrl: string | null;
    name: string;
    price: number;
  }>;
}) {
  if (isPending) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {CATALOG_SKELETONS.map((key) => (
          <Skeleton className="h-72 w-full rounded-xl" key={key} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-20">
        <ShoppingBag className="h-12 w-12 text-muted-foreground" />
        <h2 className="font-semibold text-xl">No products yet</h2>
        <p className="text-muted-foreground text-sm">
          This store hasn&apos;t added any products yet. Check back soon!
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <Link
          className="group block overflow-hidden rounded-xl border transition-shadow hover:shadow-lg"
          href={`/product/${item.id}` as never}
          key={item.id}
        >
          <div className="aspect-square bg-muted">
            {item.imageUrl ? (
              <Image
                alt={item.name}
                className="h-full w-full object-cover transition-transform group-hover:scale-105"
                height={400}
                src={item.imageUrl}
                unoptimized
                width={400}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <ShoppingBag className="h-12 w-12 text-muted-foreground/40" />
              </div>
            )}
          </div>
          <div className="p-4">
            <p className="truncate font-medium">{item.name}</p>
            {item.description && (
              <p className="mt-1 line-clamp-2 text-muted-foreground text-sm">
                {item.description}
              </p>
            )}
            <p className="mt-2 font-semibold" style={{ color: brandColor }}>
              €{(item.price / 100).toFixed(2)}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

function LandingPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-2">
      <pre className="overflow-x-auto font-mono text-sm">
        {
          "\n ██████╗ ███████╗████████╗████████╗███████╗██████╗\n ██╔══██╗██╔════╝╚══██╔══╝╚══██╔══╝██╔════╝██╔══██╗\n ██████╔╝█████╗     ██║      ██║   █████╗  ██████╔╝\n ██╔══██╗██╔══╝     ██║      ██║   ██╔══╝  ██╔══██╗\n ██████╔╝███████╗   ██║      ██║   ███████╗██║  ██║\n ╚═════╝ ╚══════╝   ╚═╝      ╚═╝   ╚══════╝╚═╝  ╚═╝\n\n ████████╗    ███████╗████████╗ █████╗  ██████╗██╗  ██╗\n ╚══██╔══╝    ██╔════╝╚══██╔══╝██╔══██╗██╔════╝██║ ██╔╝\n    ██║       ███████╗   ██║   ███████║██║     █████╔╝\n    ██║       ╚════██║   ██║   ██╔══██║██║     ██╔═██╗\n    ██║       ███████║   ██║   ██║  ██║╚██████╗██║  ██╗\n    ╚═╝       ╚══════╝   ╚═╝   ╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝\n "
        }
      </pre>
      <div className="mt-4 text-center">
        <p className="text-muted-foreground text-sm">
          A multi-tenant delivery platform for businesses.
        </p>
      </div>
    </div>
  );
}

function ComingSoon() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
        <ShoppingBag className="h-8 w-8 text-muted-foreground" />
      </div>
      <h1 className="font-bold text-2xl">Coming Soon</h1>
      <p className="text-muted-foreground">
        This storefront is not available yet.
      </p>
    </div>
  );
}
