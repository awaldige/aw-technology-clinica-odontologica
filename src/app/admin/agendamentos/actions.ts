
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

const validStatuses = [
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED",
] as const;

export async function updateAppointmentStatusAction(
  formData: FormData
) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();

  if (
    !id ||
    !validStatuses.includes(
      status as (typeof validStatuses)[number]
    )
  ) {
    redirect("/admin/agendamentos");
  }

  const appointment = await prisma.appointment.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!appointment) {
    redirect("/admin/agendamentos");
  }

  await prisma.appointment.update({
    where: { id: appointment.id },
    data: {
      status: status as (typeof validStatuses)[number],
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/agendamentos");

  redirect("/admin/agendamentos");
}
