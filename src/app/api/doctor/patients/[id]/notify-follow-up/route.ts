import { NextResponse } from "next/server";
import { DOCTOR_FOLLOW_UP_CONTACT_PHONE } from "@/lib/config/contacts";
import { prisma } from "@/lib/server/db";
import { badRequest, conflict, handleRouteError, notFound } from "@/lib/server/errors";
import { sendWhatsappTemplateMessage } from "@/lib/server/whatsapp";
import { idSchema } from "@/lib/server/validation/common";
import { doctorFollowUpNotificationSchema } from "@/lib/server/validation/doctor-notifications";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const patientId = idSchema.parse(id);

    let payload: unknown;

    try {
      payload = await request.json();
    } catch {
      throw badRequest("El body JSON del aviso de seguimiento es invalido.");
    }

    const { doctorId } = doctorFollowUpNotificationSchema.parse(payload);

    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
      include: { user: true },
    });

    if (!patient) {
      throw notFound("El paciente seleccionado no existe.");
    }

    const assignment = await prisma.patientAssignment.findFirst({
      where: {
        patientId,
        doctorId,
        status: "active",
      },
      orderBy: { responsibleSince: "desc" },
    });

    if (!assignment) {
      throw conflict(
        "El medico seleccionado no tiene una asignacion activa sobre este paciente.",
      );
    }

    const doctor = await prisma.doctorProfile.findUnique({
      where: { id: doctorId },
      include: { user: true },
    });

    if (!doctor) {
      throw notFound("El medico remitente no existe.");
    }

    const result = await sendWhatsappTemplateMessage(
      {
        templateKey: "post_follow_up",
        recipientRole: "patient",
        recipientId: patientId,
        patientId,
        caregiverId: undefined,
        requestedByUserId: doctor.userId,
      },
      {
        triggerSource: "doctor_patient_profile",
      },
    );

    return NextResponse.json({
      ok: true,
      result,
      contactPhone: DOCTOR_FOLLOW_UP_CONTACT_PHONE,
      patientName: patient.user.fullName,
      doctorName: doctor.user.fullName,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
