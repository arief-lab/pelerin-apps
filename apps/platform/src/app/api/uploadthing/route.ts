import { uploadRouter } from "@pèlerin-apps/api/uploads/router";
import { createRouteHandler } from "uploadthing/next";

export const { GET, POST } = createRouteHandler({
  router: uploadRouter,
});
