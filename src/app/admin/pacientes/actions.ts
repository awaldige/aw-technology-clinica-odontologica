
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

function isValidCpf(cpf: string) {
  if (!/^\d{11}$/.test(cpf)) return false;

  if (/^(\d)\1{10}$/.test(cpf)) return false;

  const digits = cpf.split("").map(Number);

  let sum = 0;

  for (let i = 0; i < 9; i++) {
    sum += digits[i] * (10 - i);
  }

  let remainder = (sum * 10) % 11;
  const firstDigit = remainder === 10 ? 0 : remainder;

  if (firstDigit !== digits[9]) return false;

  sum = 0;

  for (let i = 0; i < 10; i++) {
    sum += digits[i] * (11 - i);
  }

  remainder = (sum * 10) % 11;
  const secondDigit = remainder === 10 ? 0 : remainder;

  return secondDigit === digits[10];
}

function parseBirthDate(value: string) {
  if (!value) return null;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return undefined;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return undefined;
  }

  const today = new Date();

  const todayString = [
    today.getUTCFullYear(),
    String(today.getUTCMonth() + 1).padStart(2, "0"),
    String(today.getUTCDate()).padStart(2, "0"),
  ].join("-");

  if (value > todayString) return undefined;

  return date;
}

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

function getPatientFormData(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();

  const cpf = String(formData.get("cpf") ?? "")
    .replace(/\D/g, "");

  const birthDateValue = String(
    formData.get("birthDate") ?? ""
  ).trim();

  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  const phone = String(formData.get("phone") ?? "").trim();

  const address = String(
    formData.get("address") ?? ""
  ).trim();

  const notes = String(formData.get("notes") ?? "").trim();

  const birthDate = parseBirthDate(birthDateValue);

  const isValid =
    name.length >= 2 &&
    name.length <= 120 &&
    (cpf === "" || cpf.length === 11) &&
    birthDate !== undefined &&
    email.length <= 254 &&
    (email === "" ||
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) &&
    phone.length <= 30 &&
    address.length <= 250 &&
    notes.length <= 1000;

  return {
    isValid,
    data: {
      name,
      cpf: cpf || null,
      birthDate,
      email: email || null,
      phone: phone || null,
      address: address || null,
      notes: notes || null,
    },
  };
}

export async function createPatientAction(formData: FormData) {
  await requireAdmin();

  const { isValid, data } = getPatientFormData(formData);

  if (!isValid) {
    redirect("/admin/pacientes/novo?error=1");
  }

  try {
    await prisma.patient.create({
      data: {
        ...data,
        isActive: true,
      },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      redirect("/admin/pacientes/novo?error=cpf");
    }

    throw error;
  }

  revalidatePath("/admin");
  revalidatePath("/admin/pacientes");

  redirect("/admin/pacientes");
}

export async function updatePatientAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    redirect("/admin/pacientes");
  }

  const patient = await prisma.patient.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!patient) {
    redirect("/admin/pacientes");
  }

  const { isValid, data } = getPatientFormData(formData);

  if (!isValid) {
    redirect(`/admin/pacientes/${id}/editar?error=1`);
  }

  try {
    await prisma.patient.update({
      where: { id },
      data,
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      redirect(`/admin/pacientes/${id}/editar?error=cpf`);
    }

    throw error;
  }

  revalidatePath("/admin");
  revalidatePath("/admin/pacientes");
  revalidatePath(`/admin/pacientes/${id}`);
  revalidatePath(`/admin/pacientes/${id}/editar`);

  redirect("/admin/pacientes");
}

export async function togglePatientStatusAction(
  formData: FormData
) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();

  if (!id) return;

  const patient = await prisma.patient.findUnique({
    where: { id },
    select: {
      id: true,
      isActive: true,
    },
  });

  if (!patient) return;

  await prisma.patient.update({
    where: { id },
    data: {
      isActive: !patient.isActive,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/pacientes");
  revalidatePath("/admin/agendamentos");
}
