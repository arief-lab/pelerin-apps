import type { RouterClient } from "@orpc/server";

import { protectedProcedure, publicProcedure } from "../index";
import { billingRouter } from "./billing";
import { customerRouter } from "./customers";
import { deliveryRouter } from "./deliveries";
import { driverRouter } from "./drivers";
import { inventoryRouter } from "./inventory";
import { notificationRouter } from "./notifications";
import { orderRouter } from "./orders";
import { storefrontRouter } from "./storefront";

export const appRouter = {
  healthCheck: publicProcedure.handler(() => "OK"),
  privateData: protectedProcedure.handler(({ context }) => ({
    message: "This is private",
    user: context.session?.user,
  })),
  billing: billingRouter,
  customers: customerRouter,
  deliveries: deliveryRouter,
  drivers: driverRouter,
  inventory: inventoryRouter,
  notifications: notificationRouter,
  orders: orderRouter,
  storefront: storefrontRouter,
};

export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
