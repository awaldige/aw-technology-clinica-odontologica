
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

const validStatuses = [
  "NEW",
  "READ",
  "ANSWERED",
  "ARCHIVED",
] as const;

export async function updateContactMessageStatusAction(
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
    redirect("/admin/contatos");
  }

  const message = await prisma.contactMessage.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!message) {
    redirect("/admin/contatos");
  }

  await prisma.contactMessage.update({
    where: { id: message.id },
    data: {
      status: status as (typeof validStatuses)[number],
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/contatos");

  redirect("/admin/contatos");
}
