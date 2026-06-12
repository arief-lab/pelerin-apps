import { customerProcedure } from "../index";

export const notificationRouter = {
  subscribe: customerProcedure.handler(async () => ({ ok: true })),
};
