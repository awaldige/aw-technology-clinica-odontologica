
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export async function createServiceAction(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const durationValue = String(formData.get("durationMinutes") ?? "").trim();
  const priceValue = String(formData.get("price") ?? "").trim();

  if (
    name.length < 2 ||
    name.length > 120 ||
    description.length < 5 ||
    description.length > 1000
  ) {
    redirect("/admin/servicos/novo?error=1");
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
    redirect("/admin/servicos/novo?error=1");
  }

  await prisma.service.create({
    data: {
      name,
      description,
      durationMinutes,
      price: price.toFixed(2),
      isActive: true,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/servicos");

  redirect("/admin/servicos");
}
