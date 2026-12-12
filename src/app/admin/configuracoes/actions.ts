
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

const allowedDays = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
] as const;

function isValidTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export async function saveClinicSettingsAction(formData: FormData) {
  await requireAdmin();

  const clinicName = String(formData.get("clinicName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const whatsapp = String(formData.get("whatsapp") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();

  const workingDays = formData
    .getAll("workingDays")
    .map((value) => String(value))
    .filter((day): day is (typeof allowedDays)[number] =>
      allowedDays.includes(day as (typeof allowedDays)[number])
    );

  const openingTime = String(formData.get("openingTime") ?? "");
  const closingTime = String(formData.get("closingTime") ?? "");
  const lunchStart = String(formData.get("lunchStart") ?? "");
  const lunchEnd = String(formData.get("lunchEnd") ?? "");

  const appointmentDuration = Number(
    formData.get("appointmentDuration")
  );
  const minimumAdvanceHours = Number(
    formData.get("minimumAdvanceHours")
  );
  const appointmentInterval = Number(
    formData.get("appointmentInterval")
  );

  if (
    !clinicName ||
    clinicName.length > 120 ||
    !isValidTime(openingTime) ||
    !isValidTime(closingTime) ||
    !isValidTime(lunchStart) ||
    !isValidTime(lunchEnd) ||
    closingTime <= openingTime ||
    lunchStart < openingTime ||
    lunchEnd > closingTime ||
    lunchStart >= lunchEnd ||
    !Number.isInteger(appointmentDuration) ||
    appointmentDuration < 5 ||
    appointmentDuration > 240 ||
    !Number.isInteger(minimumAdvanceHours) ||
    minimumAdvanceHours < 0 ||
    minimumAdvanceHours > 720 ||
    !Number.isInteger(appointmentInterval) ||
    appointmentInterval < 0 ||
    appointmentInterval > 120 ||
    (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  ) {
    redirect("/admin/configuracoes");
  }

  await prisma.clinicSetting.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      clinicName,
      phone: phone || null,
      whatsapp: whatsapp || null,
      email: email || null,
      address: address || null,
      workingDays: workingDays.join(","),
      openingTime,
      closingTime,
      lunchStart,
      lunchEnd,
      appointmentDuration,
      minimumAdvanceHours,
      appointmentInterval,
    },
    update: {
      clinicName,
      phone: phone || null,
      whatsapp: whatsapp || null,
      email: email || null,
      address: address || null,
      workingDays: workingDays.join(","),
      openingTime,
      closingTime,
      lunchStart,
      lunchEnd,
      appointmentDuration,
      minimumAdvanceHours,
      appointmentInterval,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/configuracoes");

  redirect("/admin/configuracoes");
}
