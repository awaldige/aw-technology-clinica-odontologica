import "dotenv/config";

import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

async function main() {
  const name = process.env.VIEWER_NAME?.trim();
  const email = process.env.VIEWER_EMAIL?.trim().toLowerCase();
  const password = process.env.VIEWER_PASSWORD;

  if (!name || !email || !password) {
    throw new Error(
      "Informe VIEWER_NAME, VIEWER_EMAIL e VIEWER_PASSWORD."
    );
  }

  if (name.length < 2) {
    throw new Error("O nome deve ter pelo menos 2 caracteres.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Informe um e-mail válido.");
  }

  if (password.length < 12) {
    throw new Error("A senha deve ter pelo menos 12 caracteres.");
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    throw new Error(
      "Este e-mail já está cadastrado. Nenhuma conta foi criada."
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "VIEWER",
      isActive: true,
    },
  });

  console.log("Usuário VIEWER criado com sucesso!");
  console.log("E-mail:", email);
  console.log("Perfil: VIEWER");
}

main()
  .catch((error) => {
    console.error(
      "Falha ao criar usuário VIEWER:",
      error instanceof Error ? error.message : error
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });