import Link from "next/link";
import { revalidatePath } from "next/cache";
import { Suspense } from "react";
import {
  ArrowLeft,
  ClipboardList,
  Plus,
  Clock,
  DollarSign,
  ShieldCheck,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireAdmin, requireUserSession } from "@/lib/session";

async function toggleServiceStatusAction(formData: FormData) {
  "use server";

  await requireAdmin();

  const id = formData.get("id")?.toString();
  if (!id) {
    return;
  }

  const service = await prisma.service.findUnique({
    where: { id },
  });

  if (!service) {
    return;
  }

  await prisma.service.update({
    where: { id },
    data: { isActive: !service.isActive },
  });

  revalidatePath("/admin/servicos");
}

export const metadata = {
  title: "Serviços | ODONTO PRIME",
};

async function ServicesContent() {
  const user = await requireUserSession();
  const isAdmin = user.role === "ADMIN";

  const services = await prisma.service.findMany({
    orderBy: [
      { isActive: "desc" },
      { name: "asc" },
    ],
  });

  return (
    <main className="admin-page">
      <aside className="admin-sidebar">
        <Link href="/" className="admin-brand">
          <ShieldCheck size={27} />
          <span>
            ODONTO <strong>PRIME</strong>
            <small>ADMINISTRAÇÃO</small>
          </span>
        </Link>

        <nav className="admin-nav">
          <span className="admin-nav-label">PRINCIPAL</span>

          <Link href="/admin" className="admin-nav-link">
            <ArrowLeft size={18} />
            Voltar ao painel
          </Link>

          <Link
            href="/admin/servicos"
            className="admin-nav-link active"
          >
            <ClipboardList size={18} />
            Serviços
          </Link>
        </nav>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">
              {isAdmin ? "GERENCIAMENTO" : "CONSULTA"}
            </span>
            <h1>Serviços</h1>
          </div>

          <Link
            href="/admin"
            className="admin-back-button"
          >
            <ArrowLeft size={17} />
            Painel geral
          </Link>
        </header>

        <div className="admin-content">
          <section className="admin-welcome">
            <div>
              <span>
                {isAdmin ? "CATÁLOGO" : "MODO SOMENTE LEITURA"}
              </span>

              <h2>Serviços odontológicos</h2>

              <p>
                {isAdmin
                  ? "Gerencie os serviços e procedimentos demonstrativos da clínica."
                  : "Consulte os serviços e procedimentos demonstrativos da clínica. Este perfil não permite alterações."}
              </p>
            </div>

            <ClipboardList size={42} />
          </section>

          <div className="professionals-toolbar">
            <div>
              <h2>Serviços cadastrados</h2>
              <p>
                {services.length} registro(s) encontrado(s).
              </p>
            </div>

            {isAdmin && (
              <Link
                href="/admin/servicos/novo"
                className="professional-add-button"
              >
                <Plus size={18} />
                Novo serviço
              </Link>
            )}
          </div>

          {services.length === 0 ? (
            <section className="professionals-empty">
              <div>
                <ClipboardList size={34} />
              </div>

              <h3>Nenhum serviço cadastrado</h3>

              <p>
                Ainda não existem serviços cadastrados
                na clínica demonstrativa.
              </p>

              {isAdmin && (
                <Link
                  href="/admin/servicos/novo"
                  className="professional-add-button"
                >
                  <Plus size={18} />
                  Cadastrar serviço
                </Link>
              )}
            </section>
          ) : (
            <section className="professionals-grid">
              {services.map((service) => (
                <article
                  className="professional-card"
                  key={service.id}
                >
                  <div className="professional-card-header">
                    <div className="professional-avatar">
                      <ClipboardList size={25} />
                    </div>

                    <span
                      className={
                        service.isActive
                          ? "professional-status active"
                          : "professional-status inactive"
                      }
                    >
                      {service.isActive ? "Ativo" : "Inativo"}
                    </span>
                  </div>

                  <h3>{service.name}</h3>

                  <p className="professional-description">
                    {service.description}
                  </p>

                  <div className="service-information">
                    <span>
                      <Clock size={16} />
                      {service.durationMinutes} minutos
                    </span>

                    <span>
                      <DollarSign size={16} />
                      {Number(service.price).toLocaleString(
                        "pt-BR",
                        {
                          style: "currency",
                          currency: "BRL",
                        }
                      )}
                    </span>
                  </div>

                  {isAdmin && (
                    <div className="professional-card-actions">
                      <Link
                        href={`/admin/servicos/${service.id}/editar`}
                        className="professional-edit-link"
                      >
                        Editar serviço
                      </Link>

                      <form action={toggleServiceStatusAction}>
                        <input
                          type="hidden"
                          name="id"
                          value={service.id}
                        />

                        <button
                          type="submit"
                          className={
                            service.isActive
                              ? "professional-toggle-button deactivate"
                              : "professional-toggle-button activate"
                          }
                        >
                          {service.isActive
                            ? "Desativar serviço"
                            : "Ativar serviço"}
                        </button>
                      </form>
                    </div>
                  )}
                </article>
              ))}
            </section>
          )}

          <footer className="admin-footer">
            ODONTO PRIME · Projeto demonstrativo desenvolvido
            por AW TECHNOLOGY.
          </footer>
        </div>
      </section>
    </main>
  );
}

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <main className="admin-page">
          <div className="admin-main">
            <div className="admin-content">
              <p>Carregando serviços...</p>
            </div>
          </div>
        </main>
      }
    >
      <ServicesContent />
    </Suspense>
  );
}