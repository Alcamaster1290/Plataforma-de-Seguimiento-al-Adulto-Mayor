import { z } from "zod";
import { idSchema } from "@/lib/server/validation/common";

export const doctorFollowUpNotificationSchema = z.object({
  doctorId: idSchema,
});

export type DoctorFollowUpNotificationPayload = z.infer<
  typeof doctorFollowUpNotificationSchema
>;
