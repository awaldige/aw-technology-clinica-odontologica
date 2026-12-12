
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export async function toggleServiceStatusAction(
  formData: FormData
) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    redirect("/admin/servicos");
  }

  const service = await prisma.service.findUnique({
    where: { id },
    select: {
      id: true,
      isActive: true,
    },
  });

  if (!service) {
    redirect("/admin/servicos");
  }

  await prisma.service.updateMany({
    where: {
      id: service.id,
      isActive: service.isActive,
    },
    data: {
      isActive: !service.isActive,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/servicos");

  redirect("/admin/servicos");
}
