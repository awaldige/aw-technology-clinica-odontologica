
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export async function updateServiceAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const durationValue = String(formData.get("durationMinutes") ?? "").trim();
  const priceValue = String(formData.get("price") ?? "").trim();

  if (!id) {
    redirect("/admin/servicos");
  }

  const errorUrl = `/admin/servicos/${encodeURIComponent(id)}/editar?error=1`;

  if (
    name.length < 2 ||
    name.length > 120 ||
    description.length < 5 ||
    description.length > 1000
  ) {
    redirect(errorUrl);
  }

  const durationMinutes = Number(durationValue);
  const price = Number(priceValue);

  if (
    !Number.isInteger(durationMinutes) ||
    durationMinutes < 5 ||
    durationMinutes > 480 ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 99999999.99
  ) {
    redirect(errorUrl);
  }

  const service = await prisma.service.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!service) {
    redirect("/admin/servicos");
  }

  await prisma.service.update({
    where: { id },
    data: {
      name,
      description,
      durationMinutes,
      price: price.toFixed(2),
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/servicos");
  revalidatePath(`/admin/servicos/${id}/editar`);

  redirect("/admin/servicos");
}
