import { headers } from "next/headers";

import RegisterClient from "./register-client";

interface RegisterPageProps {
  searchParams: Promise<{ invite?: string }>;
}

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const headersList = await headers();
  const subdomainSlug = headersList.get("x-customer-slug");
  const { invite: inviteToken } = await searchParams;

  return (
    <RegisterClient
      inviteToken={inviteToken ?? null}
      subdomainSlug={subdomainSlug}
    />
  );
}
