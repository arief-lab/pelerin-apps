"use client";

import type { authClient } from "@pèlerin-apps/auth/auth-client";
import { useQuery } from "@tanstack/react-query";
import { orpc } from "@/utils/orpc";

export default function Dashboard(_props: {
  session: typeof authClient.$Infer.Session;
}) {
  const privateData = useQuery(orpc.privateData.queryOptions());

  return <p>API: {privateData.data?.message}</p>;
}
