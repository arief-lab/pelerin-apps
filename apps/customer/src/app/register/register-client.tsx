"use client";

import { authClient } from "@pèlerin-apps/auth/auth-client";
import { ErrorDisplay } from "@pèlerin-apps/ui/components/error-display";
import { useMutation, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

/** Extra fields that Better Auth allows on sign-up, typed for safety. */
interface SignUpExtraFields {
  customerId: string;
  role: string;
}

import { orpc } from "@/utils/orpc";

import RegisterDriverForm from "./register-driver-form";
import RegisterForm from "./register-form";

const STRIP_SUBDOMAIN_RE = /^[^.]+\./;

interface RegisterClientProps {
  inviteToken: string | null;
  subdomainSlug: string | null;
}

function slugToName(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function RegisterClient({
  inviteToken,
  subdomainSlug,
}: RegisterClientProps) {
  const router = useRouter();

  // Lookup invite if token present
  const inviteQuery = useQuery(
    orpc.drivers.lookupInvite.queryOptions({
      input: { token: inviteToken ?? "" },
      enabled: !!inviteToken,
    })
  );

  const registerMutation = useMutation(
    orpc.customers.register.mutationOptions()
  );

  const invite = inviteQuery.data;

  // --- Driver registration flow ---
  if (inviteToken) {
    if (inviteQuery.isPending) {
      return (
        <div className="mx-auto mt-10 w-full max-w-md p-6 text-center">
          <p className="text-muted-foreground">Verifying your invite…</p>
        </div>
      );
    }

    if (invite?.status !== "valid") {
      return (
        <div className="mx-auto mt-10 w-full max-w-md p-6 text-center">
          <h1 className="mb-4 font-bold text-2xl">
            {!invite || invite.status === "not_found"
              ? "Invalid Invite"
              : "Invite Expired"}
          </h1>
          <p className="mb-4 text-muted-foreground">
            {!invite || invite.status === "not_found"
              ? "This invite link is not valid."
              : "This invite has expired. Please ask your admin to send a new one."}
          </p>
          <Link
            className="font-medium text-indigo-600 hover:text-indigo-800"
            href="/login"
          >
            Go to login
          </Link>
        </div>
      );
    }

    // invite is narrowed to { status: "valid", ... } here
    const {
      customerId: inviteCustomerId,
      customerName: inviteCustomerName,
      email: inviteEmail,
    } = invite;

    const handleDriverSubmit = async (values: {
      name: string;
      email: string;
      password: string;
    }) => {
      try {
        await authClient.signUp.email(
          {
            email: values.email,
            password: values.password,
            name: values.name,
            ...({
              customerId: inviteCustomerId,
              role: "driver",
            } as SignUpExtraFields),
          },
          {
            onSuccess: () => {
              toast.success(`Welcome to ${inviteCustomerName}!`);
              router.push("/dashboard");
            },
            onError: (error) => {
              toast.error(
                error.error.message ??
                  "Failed to create account. Please try again."
              );
            },
          }
        );
      } catch {
        // error reflected via toast
      }
    };

    return (
      <div className="mx-auto mt-10 w-full max-w-md p-6">
        <h1 className="mb-2 text-center font-bold text-3xl">
          Join {inviteCustomerName}
        </h1>
        <p className="mb-6 text-center text-muted-foreground text-sm">
          You&apos;ve been invited as a driver. Create your account to get
          started.
        </p>

        <RegisterDriverForm
          defaultEmail={inviteEmail}
          onSubmit={handleDriverSubmit}
        />
      </div>
    );
  }

  // --- Customer admin registration flow (existing) ---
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
          ...({
            customerId: result.customerId,
            role: "customer_admin",
          } as SignUpExtraFields),
        },
        {
          onSuccess: () => {
            toast.success("Store created! Welcome aboard.");
            router.push("/dashboard");
          },
          onError: (error) => {
            toast.error(
              error.error.message ??
                "Failed to create account. Please try again."
            );
          },
        }
      );
    } catch {
      // error is reflected via registerMutation.isError in the JSX below
    }
  };

  const defaultStoreName = subdomainSlug
    ? slugToName(subdomainSlug)
    : undefined;

  return (
    <div className="mx-auto mt-10 w-full max-w-md p-6">
      <h1 className="mb-2 text-center font-bold text-3xl">Open Your Store</h1>

      {subdomainSlug ? (
        <div className="mb-4 rounded-md border bg-muted/50 px-4 py-3 text-center">
          <p className="text-muted-foreground text-sm">
            Registering store at{" "}
            <strong>
              {subdomainSlug}.
              {typeof window === "undefined"
                ? "localhost:3001"
                : window.location.host.replace(STRIP_SUBDOMAIN_RE, "")}
            </strong>
          </p>
        </div>
      ) : (
        <p className="mb-6 text-center text-muted-foreground text-sm">
          Create your storefront and owner account in one step.
        </p>
      )}

      <RegisterForm
        defaultStoreName={defaultStoreName}
        isPending={registerMutation.isPending}
        onSubmit={handleSubmit}
      />

      {registerMutation.isError && (
        <ErrorDisplay
          className="mt-4 text-center"
          error={registerMutation.error}
          variant="inline"
        />
      )}

      <p className="mt-6 text-center text-muted-foreground text-sm">
        Already have a store?{" "}
        <Link
          className="font-medium text-indigo-600 hover:text-indigo-800"
          href="/login"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
