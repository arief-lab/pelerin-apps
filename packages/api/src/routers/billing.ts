import { z } from "zod";

import { platformProcedure } from "../index";

export const billingRouter = {
  getCustomerPlans: platformProcedure
    .input(z.object({}).optional())
    .handler(() => {
      // MVP: return hardcoded plan data. Real Stripe integration deferred.
      return [
        { customerId: "all", plan: "Free Trial", status: "active" as const },
      ];
    }),
};
