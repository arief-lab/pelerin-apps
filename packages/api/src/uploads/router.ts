import { auth } from "@pèlerin-apps/auth";
import { createUploadthing, type FileRouter } from "uploadthing/next";

const f = createUploadthing();

export const uploadRouter = {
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
        throw new Error("Unauthorized: You must be logged in to upload files.");
      }

      return {
        userId: session.user.id,
        userName: session.user.name ?? session.user.email ?? "Unknown",
      };
    })
    .onUploadComplete(({ metadata, file }) => {
      console.log(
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
        throw new Error("Unauthorized: You must be logged in to upload files.");
      }

      return {
        userId: session.user.id,
        userName: session.user.name ?? session.user.email ?? "Unknown",
      };
    })
    .onUploadComplete(({ metadata, file }) => {
      console.log(
        `Storefront image uploaded by ${metadata.userName} (${metadata.userId}): ${file.url}`
      );
    }),
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;
