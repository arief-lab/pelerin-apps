import { randomUUID } from "node:crypto";
import type { PaymentProvider } from "./types";

export class FakePaymentProvider implements PaymentProvider {
  createCustomer(_params: {
    email: string;
    name: string;
  }): Promise<{ providerCustomerId: string }> {
    return Promise.resolve({ providerCustomerId: `fake_${randomUUID()}` });
  }

  createSubscription(_params: {
    providerCustomerId: string;
    planId: string;
  }): Promise<{ subscriptionId: string; status: string }> {
    return Promise.resolve({
      subscriptionId: `sub_${randomUUID()}`,
      status: "active",
    });
  }

  cancelSubscription(_params: { subscriptionId: string }): Promise<void> {
    return Promise.resolve();
  }

  getInvoices(_params: {
    providerCustomerId: string;
  }): Promise<
    Array<{ id: string; amount: number; status: string; date: Date }>
  > {
    return Promise.resolve([]);
  }
}
