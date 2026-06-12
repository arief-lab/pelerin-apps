"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import { Card, CardContent } from "@pèlerin-apps/ui/components/card";
import { Input } from "@pèlerin-apps/ui/components/input";
import { Label } from "@pèlerin-apps/ui/components/label";
import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { Textarea } from "@pèlerin-apps/ui/components/textarea";
import { cn } from "@pèlerin-apps/ui/lib/utils";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Pencil, Plus, Trash2, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { orpc } from "@/utils/orpc";

interface InventoryFormValues {
  description: string;
  imageUrl: string;
  name: string;
  price: string;
}

const emptyForm: InventoryFormValues = {
  name: "",
  description: "",
  price: "",
  imageUrl: "",
};

const inventoryFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string(),
  price: z.string().refine((val) => {
    const n = Number.parseFloat(val);
    return !Number.isNaN(n) && n >= 0;
  }, "Please enter a valid price"),
  imageUrl: z.string(),
});

function getButtonLabel(editingId: string | null): string {
  if (editingId) {
    return "Save Changes";
  }
  return "Create Item";
}

interface InventoryFormProps {
  defaultValues: InventoryFormValues;
  editingId: string | null;
  isMutating: boolean;
  mutationError: string | null;
  onCancel: () => void;
  onSubmit: (values: InventoryFormValues) => Promise<void>;
}

function InventoryForm({
  defaultValues,
  editingId,
  isMutating,
  mutationError,
  onSubmit,
  onCancel,
}: InventoryFormProps) {
  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      await onSubmit(value);
    },
    validators: {
      onSubmit: inventoryFormSchema,
    },
  });

  return (
    <Card>
      <CardContent className="pt-6">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">
              {editingId ? "Edit Item" : "New Item"}
            </h2>
            <Button
              className="h-8 w-8"
              onClick={onCancel}
              size="icon"
              type="button"
              variant="ghost"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <form.Field name="name">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Name</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Croissant"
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

          <form.Field name="description">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Description</Label>
                <Textarea
                  id={field.name}
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Buttery, flaky pastry"
                  rows={2}
                  value={field.state.value}
                />
              </div>
            )}
          </form.Field>

          <form.Field name="price">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Price (€)</Label>
                <Input
                  id={field.name}
                  min="0"
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="3.50"
                  step="0.01"
                  type="number"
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

          <form.Field name="imageUrl">
            {(field) => (
              <div className="space-y-2">
                <Label htmlFor={field.name}>Image URL</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="https://example.com/croissant.jpg"
                  type="url"
                  value={field.state.value}
                />
              </div>
            )}
          </form.Field>

          <div className="flex gap-2">
            <form.Subscribe
              selector={(state) => ({
                canSubmit: state.canSubmit,
                isSubmitting: state.isSubmitting,
              })}
            >
              {({ canSubmit, isSubmitting }) => (
                <Button
                  disabled={!canSubmit || isSubmitting || isMutating}
                  type="submit"
                >
                  {isSubmitting || isMutating
                    ? "Saving…"
                    : getButtonLabel(editingId)}
                </Button>
              )}
            </form.Subscribe>
            <Button onClick={onCancel} type="button" variant="outline">
              Cancel
            </Button>
          </div>

          {mutationError && (
            <p className="text-red-500 text-sm">{mutationError}</p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}

export default function InventoryClient() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  // key forces remount when default values change (add vs edit vs cancel)
  const [formKey, setFormKey] = useState(0);
  const [editDefaultValues, setEditDefaultValues] =
    useState<InventoryFormValues>(emptyForm);

  const inventoryQuery = useQuery(orpc.inventory.list.queryOptions());

  const createMutation = useMutation(orpc.inventory.create.mutationOptions());

  const updateMutation = useMutation(orpc.inventory.update.mutationOptions());

  const deleteMutation = useMutation(orpc.inventory.delete.mutationOptions());

  const items = inventoryQuery.data ?? [];

  const resetForm = useCallback(() => {
    setEditDefaultValues(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setFormKey((k) => k + 1);
  }, []);

  const openForm = useCallback(
    (defaults: InventoryFormValues, editId: string | null) => {
      setEditDefaultValues(defaults);
      setEditingId(editId);
      setShowForm(true);
      setFormKey((k) => k + 1);
    },
    []
  );

  const startEdit = useCallback(
    (item: (typeof items)[number]) => {
      openForm(
        {
          name: item.name,
          description: item.description ?? "",
          // Convert cents to euros for display
          price: (item.price / 100).toFixed(2),
          imageUrl: item.imageUrl ?? "",
        },
        item.id
      );
    },
    [openForm]
  );

  const handleFormSubmit = useCallback(
    async (values: InventoryFormValues) => {
      const priceCents = Math.round(Number.parseFloat(values.price) * 100);

      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          name: values.name,
          description: values.description || undefined,
          price: priceCents,
          imageUrl: values.imageUrl || undefined,
        });
        toast.success("Item updated.");
      } else {
        await createMutation.mutateAsync({
          name: values.name,
          description: values.description || undefined,
          price: priceCents,
          imageUrl: values.imageUrl || undefined,
        });
        toast.success("Item created.");
      }

      resetForm();
      queryClient.invalidateQueries({
        queryKey: orpc.inventory.list.key(),
      });
    },
    [editingId, createMutation, updateMutation, resetForm, queryClient]
  );

  async function handleToggleAvailable(item: (typeof items)[number]) {
    try {
      await updateMutation.mutateAsync({
        id: item.id,
        available: !item.available,
      });
      queryClient.invalidateQueries({
        queryKey: orpc.inventory.list.key(),
      });
    } catch {
      // error reflected by mutation state
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteMutation.mutateAsync({ id });
      setDeleteConfirmId(null);
      toast.success("Item deleted.");
      queryClient.invalidateQueries({
        queryKey: orpc.inventory.list.key(),
      });
    } catch {
      // error reflected by mutation state
    }
  }

  function getMutationError(): string | null {
    if (createMutation.isError) {
      return createMutation.error?.message ?? "Something went wrong.";
    }
    if (updateMutation.isError) {
      return updateMutation.error?.message ?? "Something went wrong.";
    }
    return null;
  }

  const isMutating =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  const mutationError = getMutationError();

  if (inventoryQuery.isError && !inventoryQuery.isPending) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-bold text-2xl tracking-tight">Inventory</h1>
          </div>
        </div>
        <div className="flex flex-col items-center gap-4 py-12">
          <AlertTriangle className="h-8 w-8 text-destructive" />
          <p className="text-center text-muted-foreground text-sm">
            {inventoryQuery.error?.message ?? "Failed to load inventory."}
          </p>
          <Button onClick={() => inventoryQuery.refetch()} variant="outline">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  // Determine which view to show
  let content: React.ReactNode;
  if (inventoryQuery.isPending) {
    content = (
      <div className="space-y-3">
        {[0, 1, 2, 3].map((n) => (
          <Skeleton className="h-20 w-full" key={n} />
        ))}
      </div>
    );
  } else if (items.length === 0 && !showForm) {
    content = (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12">
          <Plus className="h-8 w-8 text-muted-foreground" />
          <p className="text-muted-foreground">
            No items in your inventory yet.
          </p>
          <Button onClick={() => openForm(emptyForm, null)} variant="outline">
            Add your first item
          </Button>
        </CardContent>
      </Card>
    );
  } else {
    content = (
      <div className="space-y-2">
        {items.map((item) => (
          <Card key={item.id}>
            <CardContent className="flex items-center gap-4 py-4">
              {/* Image */}
              {item.imageUrl && (
                <Image
                  alt={item.name}
                  className="h-12 w-12 shrink-0 rounded-md object-cover"
                  height={48}
                  src={item.imageUrl}
                  width={48}
                />
              )}

              {/* Info */}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-sm">{item.name}</p>
                {item.description && (
                  <p className="truncate text-muted-foreground text-xs">
                    {item.description}
                  </p>
                )}
                <p className="mt-0.5 font-semibold text-sm">
                  €{(item.price / 100).toFixed(2)}
                </p>
              </div>

              {/* Available toggle */}
              <button
                className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-0.5 font-medium text-xs transition-colors",
                  item.available
                    ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                    : "bg-muted text-muted-foreground hover:bg-muted/80",
                  (deleteMutation.isPending || updateMutation.isPending) &&
                    "pointer-events-none opacity-50"
                )}
                disabled={deleteMutation.isPending || updateMutation.isPending}
                onClick={() => handleToggleAvailable(item)}
                type="button"
              >
                {item.available ? "Available" : "Unavailable"}
              </button>

              {/* Actions */}
              <div className="flex items-center gap-1">
                {deleteConfirmId === item.id ? (
                  <div className="flex items-center gap-1">
                    <Button
                      onClick={() => handleDelete(item.id)}
                      size="xs"
                      variant="destructive"
                    >
                      Confirm
                    </Button>
                    <Button
                      onClick={() => setDeleteConfirmId(null)}
                      size="xs"
                      variant="ghost"
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <>
                    <Button
                      aria-label="Edit"
                      onClick={() => startEdit(item)}
                      size="icon-xs"
                      variant="ghost"
                    >
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <Button
                      aria-label="Delete"
                      onClick={() => setDeleteConfirmId(item.id)}
                      size="icon-xs"
                      variant="ghost"
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bold text-2xl tracking-tight">Inventory</h1>
          <p className="text-muted-foreground text-sm">
            {items.length} item{items.length === 1 ? "" : "s"}
          </p>
        </div>
        {!showForm && (
          <Button onClick={() => openForm(emptyForm, null)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Item
          </Button>
        )}
      </div>

      {/* Add / Edit form */}
      {showForm && (
        <InventoryForm
          defaultValues={editDefaultValues}
          editingId={editingId}
          isMutating={isMutating}
          key={formKey}
          mutationError={mutationError}
          onCancel={resetForm}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* Items list */}
      {content}
    </div>
  );
}
