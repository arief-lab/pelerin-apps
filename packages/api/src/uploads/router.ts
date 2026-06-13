import { auth } from "@pèlerin-apps/auth";
import { createUploadthing, type FileRouter } from "uploadthing/next";

import { apiErrors } from "../lib/errors";
import { log } from "../lib/evlog";

const f = createUploadthing();

export const uploadRouter: FileRouter = {
  proofPhoto: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })
    .middleware(async ({ req }) => {
      const session = await auth.api.getSession({
        headers: req.headers,
      });

      if (!session?.user) {
        throw apiErrors.UPLOAD_UNAUTHORIZED();
      }

      return {
        userId: session.user.id,
        userName: session.user.name ?? session.user.email ?? "Unknown",
      };
    })
    .onUploadComplete(({ metadata, file }) => {
      log.info(
        "upload",
        `Proof photo uploaded by ${metadata.userName} (${metadata.userId}): ${file.url}`
      );
    }),

  storefrontImage: f({
    image: {
      maxFileSize: "8MB",
      maxFileCount: 1,
    },
  })
    .middleware(async ({ req }) => {
      const session = await auth.api.getSession({
        headers: req.headers,
      });

      if (!session?.user) {
        throw apiErrors.UPLOAD_UNAUTHORIZED();
      }

      return {
        userId: session.user.id,
        userName: session.user.name ?? session.user.email ?? "Unknown",
      };
    })
    .onUploadComplete(({ metadata, file }) => {
      log.info(
        "upload",
        `Storefront image uploaded by ${metadata.userName} (${metadata.userId}): ${file.url}`
      );
    }),
};

export type UploadRouter = typeof uploadRouter;
