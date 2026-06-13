import { auth } from "@pèlerin-apps/auth";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

import Dashboard from "./dashboard";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="space-y-8 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bold text-2xl tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            Welcome, {session.user.name}
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            className="inline-flex items-center rounded-md bg-secondary px-4 py-2 font-medium text-secondary-foreground text-sm transition-colors hover:bg-secondary/80"
            href={"/dashboard/media" as never}
          >
            Media
          </Link>
          <Link
            className="inline-flex items-center rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground text-sm transition-colors hover:bg-primary/90"
            href={"/dashboard/customers" as never}
          >
            Stores
          </Link>
        </div>
      </div>

      <Dashboard session={session} />
    </div>
  );
}
