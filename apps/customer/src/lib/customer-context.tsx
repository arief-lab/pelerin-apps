"use client";

import { createContext, type ReactNode, useContext } from "react";

export interface CustomerContextValue {
  id: string;
  name: string;
  slug: string;
}

const CustomerContext = createContext<CustomerContextValue | null>(null);

export function CustomerProvider({
  customer,
  children,
}: {
  customer: CustomerContextValue | null;
  children: ReactNode;
}) {
  return (
    <CustomerContext.Provider value={customer}>
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer(): CustomerContextValue | null {
  return useContext(CustomerContext);
}
