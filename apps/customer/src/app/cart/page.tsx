import { headers } from "next/headers";

import CartClient from "./cart-client";

export default async function CartPage() {
  const headersList = await headers();
  const slug = headersList.get("x-customer-slug");

  return <CartClient subdomainSlug={slug} />;
}
