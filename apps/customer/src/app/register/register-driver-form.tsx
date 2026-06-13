"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import { Input } from "@pèlerin-apps/ui/components/input";
import { Label } from "@pèlerin-apps/ui/components/label";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";

interface DriverFormValues {
  email: string;
  name: string;
  password: string;
}

interface RegisterDriverFormProps {
  defaultEmail: string;
  onSubmit: (values: DriverFormValues) => void | Promise<void>;
}

export default function RegisterDriverForm({
  defaultEmail,
  onSubmit,
}: RegisterDriverFormProps) {
  const form = useForm({
    defaultValues: {
      name: "",
      email: defaultEmail,
      password: "",
    },
    onSubmit: async ({ value }) => {
      await onSubmit(value);
    },
    validators: {
      onSubmit: z.object({
        name: z.string().min(2, "Your name must be at least 2 characters"),
        email: z.string().email("Invalid email address"),
        password: z.string().min(8, "Password must be at least 8 characters"),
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
      <form.Field name="name">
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

      <form.Field name="email">
        {(field) => (
          <div className="space-y-2">
            <Label htmlFor={field.name}>Email</Label>
            <Input
              disabled
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              type="email"
              value={field.state.value}
            />
            <p className="text-muted-foreground text-xs">
              This email was set by the invitation.
            </p>
          </div>
        )}
      </form.Field>

      <form.Field name="password">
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
            disabled={!canSubmit || isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Creating account…" : "Create Account"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
