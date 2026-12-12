
"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const appointmentSchema = z.object({
  patientName: z.string().trim().min(2).max(120),
  patientEmail: z.string().trim().email().max(254),
  patientPhone: z.string().trim().min(8).max(30),
  professionalId: z.string().min(1),
  serviceId: z.string().min(1),
  scheduledAt: z.string().min(1),
});

export async function createAppointmentAction(formData: FormData) {
  const result = appointmentSchema.safeParse({
    patientName: formData.get("patientName"),
    patientEmail: formData.get("patientEmail"),
    patientPhone: formData.get("patientPhone"),
    professionalId: formData.get("professionalId"),
    serviceId: formData.get("serviceId"),
    scheduledAt: formData.get("scheduledAt"),
  });

  if (!result.success) {
    redirect("/?agendamento=erro#agendamento");
  }

  const scheduledAt = new Date(result.data.scheduledAt);

  if (
    Number.isNaN(scheduledAt.getTime()) ||
    scheduledAt.getTime() <= Date.now()
  ) {
    redirect("/?agendamento=erro#agendamento");
  }

  const [professional, service] = await Promise.all([
    prisma.professional.findFirst({
      where: {
        id: result.data.professionalId,
        isActive: true,
      },
      select: { id: true },
    }),
    prisma.service.findFirst({
      where: {
        id: result.data.serviceId,
        isActive: true,
      },
      select: { id: true },
    }),
  ]);

  if (!professional || !service) {
    redirect("/?agendamento=erro#agendamento");
  }

  try {
    await prisma.appointment.create({
      data: {
        patientName: result.data.patientName,
        patientEmail: result.data.patientEmail,
        patientPhone: result.data.patientPhone,
        professionalId: professional.id,
        serviceId: service.id,
        scheduledAt,
        status: "PENDING",
      },
    });
  } catch {
    redirect("/?agendamento=erro#agendamento");
  }

  redirect("/?agendamento=sucesso#agendamento");
}
