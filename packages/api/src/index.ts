import { ORPCError, os } from "@orpc/server";

import type { Context } from "./context";

export const o = os.$context<Context>();

export const publicProcedure = o;

const requireAuth = o.middleware(async ({ context, next }) => {
  if (!context.session?.user) {
    throw new ORPCError("UNAUTHORIZED");
  }
  return next({
    context: {
      session: context.session,
    },
  });
});

export const protectedProcedure = publicProcedure.use(requireAuth);

const requireCustomer = o.middleware(async ({ context, next }) => {
  if (!context.customer) {
    throw new ORPCError("UNAUTHORIZED", {
      message: "This procedure requires a Customer context",
    });
  }
  return next({
    context: {
      customer: context.customer,
    },
  });
});

export const customerProcedure = protectedProcedure.use(requireCustomer);

const requireRole = (...roles: string[]) =>
  o.middleware(async ({ context, next }) => {
    if (!context.role) {
      throw new ORPCError("FORBIDDEN");
    }
    if (!roles.includes(context.role)) {
      throw new ORPCError("FORBIDDEN", {
        message: `Role '${context.role}' is not allowed. Required: ${roles.join(", ")}.`,
      });
    }
    return next();
  });

export const platformProcedure = protectedProcedure.use(
  requireRole("platform_admin")
);

export const driverProcedure = protectedProcedure.use(requireRole("driver"));

export { requireRole };
