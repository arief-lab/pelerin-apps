"use client";

import SharedProviders from "@pèlerin-apps/ui/components/providers";
import { queryClient } from "@/utils/orpc";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SharedProviders queryClient={queryClient}>{children}</SharedProviders>
  );
}
