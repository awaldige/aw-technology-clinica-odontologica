
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { uploadProfessionalPhoto } from "@/lib/cloudinary";

export async function updateProfessionalAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    redirect("/admin/profissionais");
  }

  const errorUrl = `/admin/profissionais/${encodeURIComponent(id)}/editar?error=1`;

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
    redirect(errorUrl);
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect(errorUrl);
  }

  if (!(photo instanceof File)) {
    redirect(errorUrl);
  }

  if (photo.size > 0) {
    if (
      photo.size > 5 * 1024 * 1024 ||
      !["image/jpeg", "image/png"].includes(photo.type)
    ) {
      redirect(errorUrl);
    }
  }

  const professional = await prisma.professional.findUnique({
    where: { id },
    select: {
      id: true,
      photoUrl: true,
      services: {
        select: { id: true },
      },
    },
  });

  if (!professional) {
    redirect("/admin/profissionais");
  }

  const previouslyLinkedIds = new Set(
    professional.services.map((service) => service.id)
  );

  const validServices = await prisma.service.findMany({
    where: {
      id: { in: serviceIds },
      OR: [
        { isActive: true },
        {
          professionals: {
            some: { id },
          },
        },
      ],
    },
    select: { id: true },
  });

  if (validServices.length !== serviceIds.length) {
    redirect(errorUrl);
  }

  // Preserva associações com serviços inativos já existentes.
  const inactivePreviouslyLinkedIds = professional.services
    .map((service) => service.id)
    .filter((serviceId) => !serviceIds.includes(serviceId));

  const finalServiceIds = [
    ...serviceIds,
    ...inactivePreviouslyLinkedIds.filter((serviceId) => {
      return previouslyLinkedIds.has(serviceId);
    }),
  ];

  // Mantém a foto atual quando nenhum novo arquivo é selecionado.
  let photoUrl = professional.photoUrl;

  if (photo.size > 0) {
    try {
      photoUrl = await uploadProfessionalPhoto(photo);
    } catch {
      redirect(
        `/admin/profissionais/${encodeURIComponent(id)}/editar?error=upload`
      );
    }
  }

  await prisma.professional.update({
    where: { id },
    data: {
      name,
      cro,
      description: description || null,
      email: email || null,
      phone: phone || null,
      photoUrl,
      services: {
        set: finalServiceIds.map((serviceId) => ({ id: serviceId })),
      },
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/profissionais");
  revalidatePath(`/admin/profissionais/${id}/editar`);
  revalidatePath("/admin/agendamentos");
  revalidatePath("/");

  redirect("/admin/profissionais");
}
