
"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(30),
  subject: z.string().trim().max(120),
  message: z.string().trim().min(10).max(2000),
});

export async function sendContactMessageAction(formData: FormData) {
  // Campo oculto para ajudar a bloquear envios automáticos.
  const website = String(formData.get("website") ?? "").trim();

  if (website) {
    redirect("/?contato=sucesso#contato");
  }

  const result = contactSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    message: String(formData.get("message") ?? ""),
  });

  if (!result.success) {
    redirect("/?contato=erro#contato");
  }

  try {
    await prisma.contactMessage.create({
      data: {
        name: result.data.name,
        email: result.data.email,
        phone: result.data.phone || null,
        subject: result.data.subject || null,
        message: result.data.message,
        status: "NEW",
      },
    });
  } catch {
    redirect("/?contato=erro#contato");
  }

  redirect("/?contato=sucesso#contato");
}
