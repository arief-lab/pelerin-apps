import { auth } from "@pèlerin-apps/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import RevenueClient from "./revenue-client";

export default async function RevenuePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  return <RevenueClient />;
}
