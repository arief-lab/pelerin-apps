import { os } from "@orpc/server";

import type { Context } from "./context";

export const o = os.$context<Context>().errors({
  UNAUTHORIZED: {},
  FORBIDDEN: {},
  NOT_FOUND: {},
  CONFLICT: {},
  BAD_REQUEST: {},
});

export const publicProcedure = o;

const requireAuth = o.middleware(({ context, next, errors }) => {
  if (!context.session?.user) {
    throw errors.UNAUTHORIZED();
  }
  return next({
    context: {
      session: context.session,
    },
  });
});

export const protectedProcedure = publicProcedure.use(requireAuth);

const requireCustomer = o.middleware(({ context, next, errors }) => {
  if (!context.customer) {
    throw errors.UNAUTHORIZED({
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
  o.middleware(({ context, next, errors }) => {
    if (!context.role) {
      throw errors.FORBIDDEN();
    }
    if (!roles.includes(context.role)) {
      throw errors.FORBIDDEN({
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
