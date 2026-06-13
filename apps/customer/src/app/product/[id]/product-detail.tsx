"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Minus, Plus, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useCartStore } from "@/stores/cart";
import { orpc } from "@/utils/orpc";

interface ProductDetailProps {
  productId: string;
  subdomainSlug: string | null;
}

export default function ProductDetail({ productId }: ProductDetailProps) {
  const router = useRouter();
  const cartItems = useCartStore((s) => s.items);
  const addToCart = useCartStore((s) => s.addItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeFromCart = useCartStore((s) => s.removeItem);

  const catalogQuery = useQuery(orpc.storefront.getCatalog.queryOptions());
  const configQuery = useQuery(orpc.storefront.getConfig.queryOptions());
  const items = catalogQuery.data?.items ?? [];
  const product = items.find((i) => i.id === productId);

  if (catalogQuery.isPending) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-8">
        <Skeleton className="mb-8 h-8 w-32" />
        <div className="grid gap-8 md:grid-cols-2">
          <Skeleton className="aspect-square rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center gap-4 py-20">
        <ShoppingBag className="h-12 w-12 text-muted-foreground" />
        <h1 className="font-bold text-2xl">Product not found</h1>
        <Button onClick={() => router.back()} variant="outline">
          Go back
        </Button>
      </div>
    );
  }

  const cartItem = cartItems.find((i) => i.inventoryItemId === product.id);
  const inCartQty = cartItem?.quantity ?? 0;

  const brandColor = configQuery.data?.brandColor ?? "#000000";

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      {/* Back link */}
      <Link
        className="mb-8 inline-flex items-center gap-1 text-muted-foreground text-sm transition-colors hover:text-foreground"
        href={"/" as never}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to store
      </Link>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Image */}
        <div className="aspect-square overflow-hidden rounded-xl bg-muted">
          {product.imageUrl ? (
            <Image
              alt={product.name}
              className="h-full w-full object-cover"
              height={400}
              src={product.imageUrl}
              unoptimized
              width={400}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <ShoppingBag className="h-16 w-16 text-muted-foreground/40" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-4">
          <div>
            <h1 className="font-bold text-2xl">{product.name}</h1>
            {product.description && (
              <p className="mt-2 text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            )}
          </div>

          <p className="font-bold text-2xl" style={{ color: brandColor }}>
            €{(product.price / 100).toFixed(2)}
          </p>

          {/* Cart actions */}
          <div className="mt-4">
            {inCartQty > 0 ? (
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => updateQuantity(product.id, inCartQty - 1)}
                  size="icon"
                  variant="outline"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-8 text-center font-semibold text-lg">
                  {inCartQty}
                </span>
                <Button
                  onClick={() => updateQuantity(product.id, inCartQty + 1)}
                  size="icon"
                  variant="outline"
                >
                  <Plus className="h-4 w-4" />
                </Button>
                <Button
                  className="ml-2"
                  onClick={() => removeFromCart(product.id)}
                  size="sm"
                  variant="ghost"
                >
                  Remove
                </Button>
              </div>
            ) : (
              <Button
                className="w-full sm:w-auto"
                onClick={() =>
                  addToCart({
                    inventoryItemId: product.id,
                    name: product.name,
                    priceCents: product.price,
                    imageUrl: product.imageUrl ?? null,
                  })
                }
                size="lg"
              >
                <ShoppingBag className="mr-2 h-4 w-4" />
                Add to Cart
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
