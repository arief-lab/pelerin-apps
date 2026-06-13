"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import { Input } from "@pèlerin-apps/ui/components/input";
import { Label } from "@pèlerin-apps/ui/components/label";
import { Textarea } from "@pèlerin-apps/ui/components/textarea";
import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { z } from "zod";

import { orpc } from "@/utils/orpc";

interface OrderFormProps {
  isPending: boolean;
  onSubmit: (values: {
    deliveryAddress: string;
    lineItems: Array<{
      inventoryItemId: string;
      name: string;
      priceCents: number;
      quantity: number;
    }>;
    pickupAddress: string;
  }) => Promise<void>;
}

interface LineItem {
  inventoryItemId: string;
  name: string;
  priceCents: number;
  quantity: number;
}

interface InventoryItem {
  id: string;
  name: string;
  price: number;
}

interface InventorySelectorProps {
  inventory: InventoryItem[];
  isLoading: boolean;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  selectedItems: Map<string, number>;
}

function InventorySelector({
  isLoading,
  inventory,
  selectedItems,
  onAdd,
  onRemove,
}: InventorySelectorProps) {
  if (isLoading) {
    return <p className="text-muted-foreground text-xs">Loading inventory…</p>;
  }

  if (inventory.length === 0) {
    return (
      <p className="text-muted-foreground text-xs">
        No items in inventory.{" "}
        <Link
          className="text-primary underline"
          href={"/dashboard/inventory" as never}
        >
          Add items first
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="space-y-1">
      {inventory.map((item) => {
        const qty = selectedItems.get(item.id) ?? 0;
        return (
          <div
            className="flex items-center justify-between rounded-md border px-3 py-2"
            key={item.id}
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-sm">{item.name}</p>
              <p className="text-muted-foreground text-xs">
                €{(item.price / 100).toFixed(2)}
              </p>
            </div>
            {qty > 0 ? (
              <div className="flex items-center gap-2">
                <Button
                  aria-label="Decrease quantity"
                  onClick={() => onRemove(item.id)}
                  size="icon-xs"
                  type="button"
                  variant="outline"
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <span className="w-6 text-center font-medium text-sm">
                  {qty}
                </span>
                <Button
                  aria-label="Increase quantity"
                  onClick={() => onAdd(item.id)}
                  size="icon-xs"
                  type="button"
                  variant="outline"
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            ) : (
              <Button
                onClick={() => onAdd(item.id)}
                size="xs"
                type="button"
                variant="outline"
              >
                Add
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function OrderForm({ onSubmit, isPending }: OrderFormProps) {
  const [selectedItems, setSelectedItems] = useState<Map<string, number>>(
    new Map()
  );

  const inventoryQuery = useQuery(orpc.inventory.list.queryOptions());
  const inventory = inventoryQuery.data?.items ?? [];

  const form = useForm({
    defaultValues: {
      pickupAddress: "",
      deliveryAddress: "",
      notes: "",
    },
    onSubmit: async ({ value }) => {
      const lineItems: LineItem[] = [];
      for (const [itemId, qty] of selectedItems) {
        if (qty <= 0) {
          continue;
        }
        const item = inventory.find((i) => i.id === itemId);
        if (!item) {
          continue;
        }
        lineItems.push({
          inventoryItemId: item.id,
          name: item.name,
          quantity: qty,
          priceCents: item.price,
        });
      }
      await onSubmit({ ...value, lineItems });
    },
    validators: {
      onSubmit: z.object({
        pickupAddress: z.string().min(1, "Pickup address is required"),
        deliveryAddress: z.string().min(1, "Delivery address is required"),
        notes: z.string(),
      }),
    },
  });

  function addItem(itemId: string) {
    setSelectedItems((prev) => {
      const next = new Map(prev);
      const current = next.get(itemId) ?? 0;
      next.set(itemId, current + 1);
      return next;
    });
  }

  function removeItem(itemId: string) {
    setSelectedItems((prev) => {
      const next = new Map(prev);
      const current = next.get(itemId) ?? 0;
      if (current <= 1) {
        next.delete(itemId);
      } else {
        next.set(itemId, current - 1);
      }
      return next;
    });
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
    >
      <form.Field name="pickupAddress">
        {(field) => (
          <div className="space-y-2">
            <Label htmlFor={field.name}>Pickup address</Label>
            <Input
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="123 Rue de Rivoli, 75001 Paris"
              value={field.state.value}
            />
            {field.state.meta.errors.map((error) => (
              <p className="text-red-500 text-sm" key={error?.message}>
                {error?.message}
              </p>
            ))}
          </div>
        )}
      </form.Field>

      <form.Field name="deliveryAddress">
        {(field) => (
          <div className="space-y-2">
            <Label htmlFor={field.name}>Delivery address</Label>
            <Input
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="45 Avenue des Champs-Élysées, 75008 Paris"
              value={field.state.value}
            />
            {field.state.meta.errors.map((error) => (
              <p className="text-red-500 text-sm" key={error?.message}>
                {error?.message}
              </p>
            ))}
          </div>
        )}
      </form.Field>

      <div className="space-y-2">
        <Label>Items</Label>
        <InventorySelector
          inventory={inventory}
          isLoading={inventoryQuery.isPending}
          onAdd={addItem}
          onRemove={removeItem}
          selectedItems={selectedItems}
        />
      </div>

      <form.Field name="notes">
        {(field) => (
          <div className="space-y-2">
            <Label htmlFor={field.name}>Notes (optional)</Label>
            <Textarea
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Fragile items, ring the bell, leave at the door…"
              rows={3}
              value={field.state.value}
            />
          </div>
        )}
      </form.Field>

      <form.Subscribe
        selector={(state) => ({
          canSubmit: state.canSubmit,
          isSubmitting: state.isSubmitting,
        })}
      >
        {({ canSubmit, isSubmitting }) => (
          <Button
            className="w-full"
            disabled={!canSubmit || isSubmitting || isPending}
            type="submit"
          >
            {isSubmitting || isPending ? "Creating order…" : "Create Order"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
