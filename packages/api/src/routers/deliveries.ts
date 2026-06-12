import { driverProcedure } from "../index";

export const deliveryRouter = {
  list: driverProcedure.handler(async () => []),
};
