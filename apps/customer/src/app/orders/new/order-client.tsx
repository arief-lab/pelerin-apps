"use client";

import { ErrorDisplay } from "@pèlerin-apps/ui/components/error-display";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { orpc } from "@/utils/orpc";

import OrderForm from "./order-form";

interface LineItem {
  inventoryItemId: string;
  name: string;
  priceCents: number;
  quantity: number;
}

export default function OrderClient() {
  const router = useRouter();

  const createOrderMutation = useMutation(orpc.orders.create.mutationOptions());

  const handleSubmit = async (values: {
    pickupAddress: string;
    deliveryAddress: string;
    notes?: string;
    lineItems?: LineItem[];
  }) => {
    try {
      await createOrderMutation.mutateAsync(values);

      toast.success("Order created successfully!");
      router.push("/dashboard");
    } catch {
      // error is reflected via createOrderMutation.isError in the JSX below
    }
  };

  return (
    <div className="mx-auto mt-10 w-full max-w-lg p-6">
      <h1 className="mb-2 text-center font-bold text-3xl">New Order</h1>
      <p className="mb-6 text-center text-muted-foreground text-sm">
        Fill in the pickup and delivery details below.
      </p>

      <OrderForm
        isPending={createOrderMutation.isPending}
        onSubmit={handleSubmit}
      />

      {createOrderMutation.isError && (
        <ErrorDisplay
          className="mt-4 text-center"
          error={createOrderMutation.error}
          variant="inline"
        />
      )}

      <p className="mt-6 text-center text-muted-foreground text-sm">
        <Link
          className="font-medium text-indigo-600 hover:text-indigo-800"
          href="/dashboard"
        >
          ← Back to dashboard
        </Link>
      </p>
    </div>
  );
}
