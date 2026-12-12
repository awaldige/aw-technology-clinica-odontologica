
import "dotenv/config";
import { prisma } from "../src/lib/prisma";

async function main() {
  await prisma.$connect();

  const profissionais = await prisma.professional.count();
  const servicos = await prisma.service.count();
  const agendamentos = await prisma.appointment.count();

  console.log("Conexão com PostgreSQL: OK");
  console.log("Profissionais:", profissionais);
  console.log("Serviços:", servicos);
  console.log("Agendamentos:", agendamentos);
}

main()
  .catch((error) => {
    console.error("Erro ao testar o banco:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
