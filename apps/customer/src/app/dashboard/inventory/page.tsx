import { auth } from "@pèlerin-apps/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import InventoryClient from "./inventory-client";

export default async function InventoryPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  return <InventoryClient />;
}
