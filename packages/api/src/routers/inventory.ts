import { customerProcedure } from "../index";

export const inventoryRouter = {
  list: customerProcedure.handler(async () => []),
};
