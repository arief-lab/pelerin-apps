import { auth } from "@pèlerin-apps/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import OrderDetailClient from "./order-detail-client";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const { id } = await params;

  return <OrderDetailClient orderId={id} />;
}
