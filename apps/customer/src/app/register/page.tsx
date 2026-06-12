"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { orpc } from "@/utils/orpc";

import RegisterForm from "./register-form";

export default function RegisterPage() {
  const router = useRouter();

  const registerMutation = useMutation(
    orpc.customers.register.mutationOptions()
  );

  const handleSubmit = async (values: {
    storeName: string;
    ownerEmail: string;
    ownerPassword: string;
    ownerName: string;
  }) => {
    try {
      const result = await registerMutation.mutateAsync(values);

      await authClient.signUp.email(
        {
          email: values.ownerEmail,
          password: values.ownerPassword,
          name: values.ownerName,
          // customerId and role are accepted at runtime by Better Auth
          // (schema uses z.record(z.string(), z.any()) for extra fields)
          ...({
            customerId: result.customerId,
            role: "customer_admin",
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
          } as any),
        },
        {
          onSuccess: () => {
            toast.success("Store created! Welcome aboard.");
            router.push("/dashboard");
          },
          onError: (error) => {
            toast.error(
              error.error.message ||
                "Failed to create account. Please try again."
            );
          },
        }
      );
    } catch {
      // error is reflected via registerMutation.isError in the JSX below
    }
  };

  return (
    <div className="mx-auto mt-10 w-full max-w-md p-6">
      <h1 className="mb-2 text-center font-bold text-3xl">Open Your Store</h1>
      <p className="mb-6 text-center text-muted-foreground text-sm">
        Create your storefront and owner account in one step.
      </p>

      <RegisterForm
        isPending={registerMutation.isPending}
        onSubmit={handleSubmit}
      />

      {registerMutation.isError && (
        <p className="mt-4 text-center text-red-500 text-sm">
          {registerMutation.error?.message ??
            "Something went wrong. Please try again."}
        </p>
      )}
    </div>
  );
}
