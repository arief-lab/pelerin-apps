import { headers } from "next/headers";

import ProductDetail from "./product-detail";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const headersList = await headers();
  const slug = headersList.get("x-customer-slug");
  const { id } = await params;

  return <ProductDetail productId={id} subdomainSlug={slug} />;
}
