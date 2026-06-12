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
import { Textarea } from "@pèlerin-apps/ui/components/textarea";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { useCartStore } from "@/stores/cart";
import { orpc } from "@/utils/orpc";

interface CartClientProps {
  subdomainSlug: string | null;
}

export default function CartClient({ subdomainSlug }: CartClientProps) {
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const totalItems = useCartStore((s) => s.totalItems)();
  const totalCents = useCartStore((s) => s.totalCents)();

  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmationOrderId, setConfirmationOrderId] = useState<
    string | null
  >(null);

  const placeOrderMutation = useMutation(
    orpc.storefront.placeOrder.mutationOptions(),
  );

  const configQuery = useQuery(orpc.storefront.getConfig.queryOptions());
  const brandColor = configQuery.data?.brandColor ?? "#000000";

  const handlePlaceOrder = async () => {
    if (!deliveryAddress.trim() || items.length === 0) {
      return;
    }

    try {
      const result = await placeOrderMutation.mutateAsync({
        deliveryAddress: deliveryAddress.trim(),
        notes: notes.trim() || undefined,
        items: items.map((i) => ({
          inventoryItemId: i.inventoryItemId,
          quantity: i.quantity,
        })),
      });

      if (result.status === "placed") {
        clearCart();
        setConfirmationOrderId(result.orderId);
        toast.success("Order placed successfully!");
      } else if (result.status === "item_unavailable") {
        toast.error(
          `"${result.itemName}" is no longer available.`,
        );
      } else if (result.status === "invalid_items") {
        toast.error("Some items are no longer available. Please refresh.");
      } else {
        toast.error("Could not place order. Please try again.");
      }
    } catch {
      // error reflected by mutation state
    }
  };

  // Confirmation screen
  if (confirmationOrderId) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-6 px-6 py-20">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle className="h-10 w-10 text-emerald-600" />
        </div>
        <div className="text-center">
          <h1 className="font-bold text-2xl">Order Placed!</h1>
          <p className="mt-2 text-muted-foreground">
            Your order has been received and is being processed.
          </p>
        </div>
        <Card className="w-full">
          <CardContent className="flex flex-col items-center gap-2 py-6">
            <p className="text-muted-foreground text-sm">Order ID</p>
            <code className="rounded bg-muted px-4 py-2 font-mono font-semibold text-lg">
              #{confirmationOrderId.slice(0, 8)}
            </code>
          </CardContent>
        </Card>
        <div className="flex gap-3">
          <Link href={"/" as never}>
            <Button variant="outline">Back to Store</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          className="mb-4 inline-flex items-center gap-1 text-muted-foreground text-sm transition-colors hover:text-foreground"
          href={"/" as never}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to store
        </Link>
        <h1 className="font-bold text-2xl tracking-tight">Your Cart</h1>
        <p className="text-muted-foreground text-sm">
          {totalItems} item{totalItems === 1 ? "" : "s"}
        </p>
      </div>

      {/* Empty cart */}
      {items.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-12">
            <ShoppingBag className="h-12 w-12 text-muted-foreground" />
            <div className="text-center">
              <p className="font-semibold">Your cart is empty</p>
              <p className="text-muted-foreground text-sm">
                Add some products to get started.
              </p>
            </div>
            <Link href={"/" as never}>
              <Button>Browse Products</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Cart items */}
      {items.length > 0 && (
        <div className="space-y-6">
          {/* Items list */}
          <Card>
            <CardHeader>
              <CardTitle>Items</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              {items.map((item) => (
                <div
                  className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
                  key={item.inventoryItemId}
                >
                  {/* Item image */}
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                    {item.imageUrl ? (
                      <Image
                        alt={item.name}
                        className="object-cover"
                        fill
                        height={56}
                        sizes="56px"
                        src={item.imageUrl}
                        width={56}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ShoppingBag className="h-5 w-5 text-muted-foreground/40" />
                      </div>
                    )}
                  </div>

                  {/* Item info */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-sm">
                      {item.name}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      €{(item.priceCents / 100).toFixed(2)} each
                    </p>
                  </div>

                  {/* Quantity controls */}
                  <div className="flex items-center gap-2">
                    <Button
                      aria-label="Decrease quantity"
                      disabled={placeOrderMutation.isPending}
                      onClick={() =>
                        updateQuantity(
                          item.inventoryItemId,
                          item.quantity - 1,
                        )
                      }
                      size="icon-xs"
                      variant="outline"
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center font-medium text-sm">
                      {item.quantity}
                    </span>
                    <Button
                      aria-label="Increase quantity"
                      disabled={placeOrderMutation.isPending}
                      onClick={() =>
                        updateQuantity(
                          item.inventoryItemId,
                          item.quantity + 1,
                        )
                      }
                      size="icon-xs"
                      variant="outline"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>

                  {/* Line total */}
                  <p className="w-20 text-right font-semibold text-sm">
                    €
                    {((item.priceCents * item.quantity) / 100).toFixed(
                      2,
                    )}
                  </p>

                  {/* Remove */}
                  <Button
                    aria-label="Remove item"
                    disabled={placeOrderMutation.isPending}
                    onClick={() => removeItem(item.inventoryItemId)}
                    size="icon-xs"
                    variant="ghost"
                  >
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Order total */}
          <Card>
            <CardContent className="flex items-center justify-between py-4">
              <span className="font-medium">Total</span>
              <span
                className="font-bold text-xl"
                style={{ color: brandColor }}
              >
                €{(totalCents / 100).toFixed(2)}
              </span>
            </CardContent>
          </Card>

          {/* Checkout form */}
          <Card>
            <CardHeader>
              <CardTitle>Delivery Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="delivery-address">
                  Delivery Address
                </Label>
                <Input
                  disabled={placeOrderMutation.isPending}
                  id="delivery-address"
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="123 Rue de Rivoli, 75001 Paris"
                  value={deliveryAddress}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="order-notes">Notes (optional)</Label>
                <Textarea
                  disabled={placeOrderMutation.isPending}
                  id="order-notes"
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ring the bell, leave at the door…"
                  rows={2}
                  value={notes}
                />
              </div>

              {placeOrderMutation.isError && (
                <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-4 py-3">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" />
                  <p className="text-destructive text-sm">
                    {placeOrderMutation.error?.message ??
                      "Failed to place order. Please try again."}
                  </p>
                </div>
              )}

              <Button
                className="w-full"
                disabled={
                  !deliveryAddress.trim() ||
                  placeOrderMutation.isPending
                }
                onClick={handlePlaceOrder}
                size="lg"
              >
                {placeOrderMutation.isPending
                  ? "Placing Order…"
                  : "Place Order"}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
