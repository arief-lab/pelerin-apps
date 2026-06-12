import { publicProcedure } from "../index";

export const storefrontRouter = {
  getCatalog: publicProcedure.handler(async () => []),
};
