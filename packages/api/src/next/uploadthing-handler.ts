import { createRouteHandler } from "uploadthing/next";
import { uploadRouter } from "../uploads/router";

export const { GET, POST } = createRouteHandler({
  router: uploadRouter,
});
