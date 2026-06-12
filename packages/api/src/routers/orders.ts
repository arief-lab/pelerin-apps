import { customerProcedure } from "../index";

export const orderRouter = {
  list: customerProcedure.handler(async () => []),
};
