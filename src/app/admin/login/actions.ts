"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createAdminSession } from "@/lib/session";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  const password = String(formData.get("password") ?? "");

  if (!email || !password || password.length > 200) {
    redirect("/admin/login?error=1");
  }

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !user.isActive) {
    redirect("/admin/login?error=1");
  }

  if (user.role !== "ADMIN" && user.role !== "VIEWER") {
    redirect("/admin/login?error=1");
  }

  const passwordIsValid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!passwordIsValid) {
    redirect("/admin/login?error=1");
  }

  await createAdminSession(user.id);

  redirect("/admin");
}