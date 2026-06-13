export interface PaymentProvider {
  cancelSubscription(params: { subscriptionId: string }): Promise<void>;
  createCustomer(params: {
    email: string;
    name: string;
  }): Promise<{ providerCustomerId: string }>;
  createSubscription(params: {
    providerCustomerId: string;
    planId: string;
  }): Promise<{ subscriptionId: string; status: string }>;
  getInvoices(params: {
    providerCustomerId: string;
  }): Promise<
    Array<{ id: string; amount: number; status: string; date: Date }>
  >;
}
