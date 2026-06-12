import { customerProcedure } from "../index";

export const driverRouter = {
  list: customerProcedure.handler(async () => []),
};
