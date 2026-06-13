import { auth } from "@pèlerin-apps/auth";
import { customer, db, user } from "@pèlerin-apps/db";
import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import type { PaymentProvider } from "./payments";
import { FakePaymentProvider } from "./payments";

export async function createContext(req: NextRequest) {
  const session = await auth.api.getSession({
    headers: req.headers,
  });

  const userId = session?.user?.id;
  const userRow = userId
    ? await db.query.user.findFirst({
        where: eq(user.id, userId),
        with: { customer: true },
      })
    : null;

  const subdomainSlug = req.headers.get("x-customer-slug");
  const subdomainCustomer = subdomainSlug
    ? await db.query.customer.findFirst({
        where: eq(customer.slug, subdomainSlug),
      })
    : null;

  return {
    session,
    customer: userRow?.customer ?? null,
    role: (userRow?.role ?? null) as string | null,
    subdomainCustomer,
    subdomainSlug: subdomainSlug ?? null,
    payments: new FakePaymentProvider() as PaymentProvider,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
