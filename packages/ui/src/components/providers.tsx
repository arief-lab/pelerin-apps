"use client";

import { Toaster } from "@pèlerin-apps/ui/components/sonner";
import type { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { NuqsAdapter } from "nuqs/adapters/next/app";

import { ThemeProvider } from "./theme-provider";

interface ProvidersProps {
  children: React.ReactNode;
  enableNuqs?: boolean;
  queryClient: QueryClient;
}

export default function Providers({
  children,
  queryClient,
  enableNuqs = true,
}: ProvidersProps) {
  const wrapped = (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      disableTransitionOnChange
      enableSystem
    >
      <QueryClientProvider client={queryClient}>
        {children}
        <ReactQueryDevtools />
      </QueryClientProvider>
      <Toaster richColors />
    </ThemeProvider>
  );

  if (enableNuqs) {
    return <NuqsAdapter>{wrapped}</NuqsAdapter>;
  }

  return wrapped;
}
