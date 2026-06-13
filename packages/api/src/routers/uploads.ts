import { db, delivery } from "@pèlerin-apps/db";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { driverProcedure } from "../index";

export const uploadRouter = {
  /**
   * Save a proof-of-delivery photo URL to a delivery record.
   * The driver must be assigned to the delivery.
   */
  uploadProofPhoto: driverProcedure
    .input(
      z.object({
        deliveryId: z.string().min(1, "Delivery ID is required"),
        photoUrl: z.string().url("Must be a valid URL"),
      })
    )
    .handler(async ({ context, input }) => {
      const deliveryRecord = await db.query.delivery.findFirst({
        where: and(
          eq(delivery.id, input.deliveryId),
          eq(delivery.driverId, context.session?.user?.id ?? "")
        ),
      });

      if (!deliveryRecord) {
        return {
          status: "not_found" as const,
          message:
            "Delivery not found or you are not assigned to this delivery.",
        };
      }

      await db
        .update(delivery)
        .set({
          proofPhotoUrl: input.photoUrl,
        })
        .where(eq(delivery.id, input.deliveryId));

      return {
        status: "saved" as const,
        photoUrl: input.photoUrl,
      };
    }),
};
