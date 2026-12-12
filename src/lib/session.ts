
import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  createSessionToken,
  verifySessionToken,
} from "@/lib/auth";

const COOKIE_NAME = "odonto_admin_session";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 8,
};

export async function createAdminSession(userId: string) {
  const token = await createSessionToken(userId);
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, COOKIE_OPTIONS);
}

export async function destroyAdminSession() {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, "", {
    ...COOKIE_OPTIONS,
    maxAge: 0,
  });
}

/**
 * Retorna qualquer usuário autenticado e ativo,
 * seja ADMIN ou VIEWER.
 */
export async function getUserSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const session = await verifySessionToken(token);

  if (!session) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    return null;
  }

  if (user.role !== "ADMIN" && user.role !== "VIEWER") {
    return null;
  }

  return user;
}

/**
 * Compatibilidade com verificações antigas de ADMIN.
 * Retorna somente usuários com perfil administrativo.
 */
export async function getAdminSession() {
  const user = await getUserSession();

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  return user;
}

/**
 * Exige autenticação, permitindo ADMIN e VIEWER.
 */
export async function requireUserSession() {
  const user = await getUserSession();

  if (!user) {
    redirect("/admin/login");
  }

  return user;
}

/**
 * Exige perfil ADMIN.
 * VIEWER não pode executar operações administrativas.
 */
export async function requireAdmin() {
  const user = await getUserSession();

  if (!user) {
    redirect("/admin/login");
  }

  if (user.role !== "ADMIN") {
    redirect("/admin");
  }

  return user;
}
