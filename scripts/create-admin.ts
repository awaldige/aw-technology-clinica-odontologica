
import "dotenv/config";

import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

async function main() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error(
      "Informe ADMIN_NAME, ADMIN_EMAIL e ADMIN_PASSWORD."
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

  await prisma.$transaction(async (tx) => {
    // Impede duas inicializações simultâneas do administrador.
  await tx.$executeRaw`
  DO $$
  BEGIN
    PERFORM pg_advisory_xact_lock(721903145);
  END
  $$;
`;

    const existingAdmin = await tx.user.findFirst({
      where: {
        role: "ADMIN",
      },
      select: {
        id: true,
      },
    });

    if (existingAdmin) {
      throw new Error(
        "Já existe um administrador. Nenhuma conta foi criada."
      );
    }

    const existingUser = await tx.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      throw new Error(
        "Este e-mail já está cadastrado. Nenhuma conta foi criada."
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await tx.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "ADMIN",
        isActive: true,
      },
    });
  });

  console.log("Administrador criado com sucesso!");
  console.log("E-mail:", email);
}

main()
  .catch((error) => {
    console.error("Falha ao criar administrador:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
