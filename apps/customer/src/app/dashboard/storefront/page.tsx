import { auth } from "@pèlerin-apps/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import StorefrontConfigClient from "./storefront-config-client";

export default async function StorefrontPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  return <StorefrontConfigClient />;
}
