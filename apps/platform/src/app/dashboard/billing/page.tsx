"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@pèlerin-apps/ui/components/card";
import { Skeleton } from "@pèlerin-apps/ui/components/skeleton";
import { useQuery } from "@tanstack/react-query";
import { CreditCard } from "lucide-react";
import Link from "next/link";

import { orpc } from "@/utils/orpc";

function PlansTable() {
  const query = useQuery(orpc.billing.getCustomerPlans.queryOptions());

  if (query.isPending) {
    return <Skeleton className="h-48 w-full" />;
  }

  if (query.isError) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          Failed to load billing data.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <CreditCard className="h-5 w-5 text-muted-foreground" />
          Current Plans
        </CardTitle>
        <CardDescription>
          All customers are on the Free Trial plan for MVP.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-muted-foreground text-xs uppercase">
              <th className="pb-2 font-medium">Customer</th>
              <th className="pb-2 font-medium">Plan</th>
              <th className="pb-2 font-medium">Status</th>
              <th className="pb-2 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {query.data.map((plan) => (
              <tr className="border-b last:border-0" key={plan.customerId}>
                <td className="py-3">
                  {plan.customerId === "all"
                    ? "All customers"
                    : plan.customerId}
                </td>
                <td className="py-3">{plan.plan}</td>
                <td className="py-3">
                  <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 font-medium text-green-800 text-xs">
                    {plan.status}
                  </span>
                </td>
                <td className="py-3">
                  <span className="text-muted-foreground text-xs">
                    Upgrade (coming soon)
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

export default function BillingPage() {
  return (
    <div className="space-y-6">
      <Link
        className="inline-flex items-center gap-1 text-muted-foreground text-sm transition-colors hover:text-foreground"
        href={"/dashboard" as never}
      >
        &larr; Back to Dashboard
      </Link>

      <div>
        <h1 className="font-bold text-2xl tracking-tight">Billing</h1>
        <p className="text-muted-foreground text-sm">
          Customer plans and subscription status
        </p>
      </div>

      <PlansTable />
    </div>
  );
}
