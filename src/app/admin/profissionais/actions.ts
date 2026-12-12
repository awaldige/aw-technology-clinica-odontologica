
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { uploadProfessionalPhoto } from "@/lib/cloudinary";

export async function createProfessionalAction(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const cro = String(formData.get("cro") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();

  const photo = formData.get("photo");

  const serviceIds = [
    ...new Set(
      formData
        .getAll("serviceIds")
        .filter((value): value is string => typeof value === "string")
        .map((value) => value.trim())
        .filter(Boolean)
    ),
  ];

  if (
    name.length < 2 ||
    name.length > 120 ||
    cro.length < 3 ||
    cro.length > 30 ||
    description.length > 1000 ||
    email.length > 254 ||
    phone.length > 30 ||
    serviceIds.length === 0
  ) {
    redirect("/admin/profissionais/novo?error=1");
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect("/admin/profissionais/novo?error=1");
  }

  if (!(photo instanceof File)) {
    redirect("/admin/profissionais/novo?error=1");
  }

  if (photo.size > 0) {
    if (
      photo.size > 5 * 1024 * 1024 ||
      !["image/jpeg", "image/png"].includes(photo.type)
    ) {
      redirect("/admin/profissionais/novo?error=1");
    }
  }

  const activeServices = await prisma.service.findMany({
    where: {
      id: { in: serviceIds },
      isActive: true,
    },
    select: { id: true },
  });

  if (activeServices.length !== serviceIds.length) {
    redirect("/admin/profissionais/novo?error=1");
  }

  let photoUrl: string | null = null;

  if (photo.size > 0) {
    try {
      photoUrl = await uploadProfessionalPhoto(photo);
    } catch {
      redirect("/admin/profissionais/novo?error=upload");
    }
  }

  await prisma.professional.create({
    data: {
      name,
      cro,
      description: description || null,
      email: email || null,
      phone: phone || null,
      photoUrl,
      isActive: true,
      services: {
        connect: serviceIds.map((id) => ({ id })),
      },
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/profissionais");
  revalidatePath("/admin/agendamentos");
  revalidatePath("/");

  redirect("/admin/profissionais");
}

export async function toggleProfessionalStatusAction(
  formData: FormData
) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    return;
  }

  const professional = await prisma.professional.findUnique({
    where: { id },
    select: {
      id: true,
      isActive: true,
    },
  });

  if (!professional) {
    return;
  }

  await prisma.professional.update({
    where: { id },
    data: {
      isActive: !professional.isActive,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/profissionais");
  revalidatePath("/admin/agendamentos");
  revalidatePath("/");
}
