import { auth } from "@pèlerin-apps/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import DashboardOverview from "./overview";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  return <DashboardOverview userName={session.user.name} />;
}
