import { headers } from "next/headers";

import StorefrontClient from "./storefront-client";

export default async function HomePage() {
  const headersList = await headers();
  const slug = headersList.get("x-customer-slug");

  return <StorefrontClient subdomainSlug={slug} />;
}
