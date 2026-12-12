
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export async function createProfessionalAction(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const cro = String(formData.get("cro") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const photoUrl = String(formData.get("photoUrl") ?? "").trim();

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
    photoUrl.length > 500 ||
    serviceIds.length === 0
  ) {
    redirect("/admin/profissionais/novo?error=1");
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect("/admin/profissionais/novo?error=1");
  }

  if (photoUrl) {
    let validPhotoUrl = false;

    try {
      const url = new URL(photoUrl);
      validPhotoUrl =
        url.protocol === "https:" || url.protocol === "http:";
    } catch {
      validPhotoUrl = false;
    }

    if (!validPhotoUrl) {
      redirect("/admin/profissionais/novo?error=1");
    }
  }

  const activeServices = await prisma.service.findMany({
    where: {
      id: { in: serviceIds },
      isActive: true,
    },
    select: {
      id: true,
    },
  });

  if (activeServices.length !== serviceIds.length) {
    redirect("/admin/profissionais/novo?error=1");
  }

  await prisma.professional.create({
    data: {
      name,
      cro,
      description: description || null,
      email: email || null,
      phone: phone || null,
      photoUrl: photoUrl || null,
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
