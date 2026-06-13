import { customer, db } from "@pèlerin-apps/db";
import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

import "../index.css";
import Header from "@pèlerin-apps/ui/components/header";
import Providers from "@/components/providers";
import {
  type CustomerContextValue,
  CustomerProvider,
} from "@/lib/customer-context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "pèlerin-apps",
  description: "pèlerin-apps",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const slug = headersList.get("x-customer-slug");

  let resolvedCustomer: CustomerContextValue | null = null;

  if (slug) {
    const customerRow = await db.query.customer.findFirst({
      where: eq(customer.slug, slug),
    });

    if (customerRow) {
      resolvedCustomer = {
        id: customerRow.id,
        slug: customerRow.slug,
        name: customerRow.name,
      };
    } else {
      // Allow /register to render for unregistered subdomains
      // so users can claim their store
      const pathname = headersList.get("x-pathname");
      if (pathname !== "/register") {
        notFound();
      }
    }
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          <CustomerProvider customer={resolvedCustomer}>
            <div className="grid h-svh grid-rows-[auto_1fr]">
              <Header />
              {children}
            </div>
          </CustomerProvider>
        </Providers>
      </body>
    </html>
  );
}
