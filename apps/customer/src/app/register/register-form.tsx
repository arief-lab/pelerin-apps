"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import { Input } from "@pèlerin-apps/ui/components/input";
import { Label } from "@pèlerin-apps/ui/components/label";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";

interface RegisterFormValues {
  ownerEmail: string;
  ownerName: string;
  ownerPassword: string;
  storeName: string;
}

interface RegisterFormProps {
  isPending: boolean;
  onSubmit: (values: RegisterFormValues) => void | Promise<void>;
}

// Keep in sync with generateSlug in packages/api/src/routers/customers.ts
function previewSlug(name: string): string {
  if (!name) {
    return "my-store";
  }
  return (
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 63) || "my-store"
  );
}

export default function RegisterForm({
  onSubmit,
  isPending,
}: RegisterFormProps) {
  const form = useForm({
    defaultValues: {
      storeName: "",
      ownerName: "",
      ownerEmail: "",
      ownerPassword: "",
    },
    onSubmit: async ({ value }) => {
      await onSubmit(value);
    },
    validators: {
      onSubmit: z.object({
        storeName: z
          .string()
          .min(2, "Store name must be at least 2 characters"),
        ownerName: z.string().min(2, "Your name must be at least 2 characters"),
        ownerEmail: z.string().email("Invalid email address"),
        ownerPassword: z
          .string()
          .min(8, "Password must be at least 8 characters"),
      }),
    },
  });

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
    >
      <form.Field name="storeName">
        {(field) => (
          <div className="space-y-2">
            <Label htmlFor={field.name}>Store name</Label>
            <Input
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="My Bakery"
              value={field.state.value}
            />
            {field.state.meta.errors.map((error) => (
              <p className="text-red-500 text-sm" key={error?.message}>
                {error?.message}
              </p>
            ))}
            {field.state.meta.isTouched && !field.state.meta.errors.length && (
              <p className="text-muted-foreground text-xs">
                Your store will be available at{" "}
                <strong>{previewSlug(field.state.value)}.example.com</strong>
              </p>
            )}
          </div>
        )}
      </form.Field>

      <form.Field name="ownerName">
        {(field) => (
          <div className="space-y-2">
            <Label htmlFor={field.name}>Your name</Label>
            <Input
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Jean Dupont"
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

      <form.Field name="ownerEmail">
        {(field) => (
          <div className="space-y-2">
            <Label htmlFor={field.name}>Email</Label>
            <Input
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="jean@example.com"
              type="email"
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

      <form.Field name="ownerPassword">
        {(field) => (
          <div className="space-y-2">
            <Label htmlFor={field.name}>Password</Label>
            <Input
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Min. 8 characters"
              type="password"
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
            {isSubmitting || isPending
              ? "Creating your store…"
              : "Create Store"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
