import { toggleProfessionalStatusAction } from "./actions";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowLeft,
  UserRound,
  UserPlus,
  Mail,
  Phone,
  Stethoscope,
  ShieldCheck,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireUserSession } from "@/lib/session";

export const metadata = {
  title: "Profissionais | ODONTO PRIME",
};

async function ProfessionalsContent() {
  const user = await requireUserSession();
  const isAdmin = user.role === "ADMIN";

  const professionals = await prisma.professional.findMany({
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
            href="/admin/profissionais"
            className="admin-nav-link active"
          >
            <UserRound size={18} />
            Profissionais
          </Link>
        </nav>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">
              {isAdmin ? "GERENCIAMENTO" : "CONSULTA"}
            </span>
            <h1>Profissionais</h1>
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
                {isAdmin ? "EQUIPE" : "MODO SOMENTE LEITURA"}
              </span>

              <h2>Profissionais da clínica</h2>

              <p>
                {isAdmin
                  ? "Gerencie os profissionais cadastrados na ODONTO PRIME."
                  : "Consulte os profissionais cadastrados na demonstração. Este perfil não permite alterações."}
              </p>
            </div>

            <Stethoscope size={42} />
          </section>

          <div className="professionals-toolbar">
            <div>
              <h2>Profissionais cadastrados</h2>
              <p>
                {professionals.length} registro(s) encontrado(s).
              </p>
            </div>

            {isAdmin && (
              <Link
                href="/admin/profissionais/novo"
                className="professional-add-button"
              >
                <UserPlus size={18} />
                Novo profissional
              </Link>
            )}
          </div>

          {professionals.length === 0 ? (
            <section className="professionals-empty">
              <div>
                <UserRound size={34} />
              </div>

              <h3>Nenhum profissional cadastrado</h3>

              <p>
                Ainda não existem profissionais cadastrados
                na clínica demonstrativa.
              </p>

              {isAdmin && (
                <Link
                  href="/admin/profissionais/novo"
                  className="professional-add-button"
                >
                  <UserPlus size={18} />
                  Cadastrar profissional
                </Link>
              )}
            </section>
          ) : (
            <section className="professionals-grid">
              {professionals.map((professional) => (
                <article
                  className="professional-card"
                  key={professional.id}
                >
                  <div className="professional-card-header">
                    <div className="professional-avatar">
                      {professional.photoUrl ? (
                        <img
                          src={professional.photoUrl}
                          alt={`Foto de ${professional.name}`}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            borderRadius: "inherit",
                            display: "block",
                          }}
                        />
                      ) : (
                        <UserRound size={25} />
                      )}
                    </div>

                    <span
                      className={
                        professional.isActive
                          ? "professional-status active"
                          : "professional-status inactive"
                      }
                    >
                      {professional.isActive
                        ? "Ativo"
                        : "Inativo"}
                    </span>
                  </div>

                  <h3>{professional.name}</h3>

                  <span className="professional-specialty">
                    CRO: {professional.cro}
                  </span>

                  {professional.description && (
                    <p className="professional-description">
                      {professional.description}
                    </p>
                  )}

                  <div className="professional-contact">
                    {professional.email && (
                      <span>
                        <Mail size={15} />
                        {professional.email}
                      </span>
                    )}

                    {professional.phone && (
                      <span>
                        <Phone size={15} />
                        {professional.phone}
                      </span>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="professional-card-actions">
                      <Link
                        href={`/admin/profissionais/${professional.id}/editar`}
                        className="professional-edit-link"
                      >
                        Editar profissional
                      </Link>

                      <form action={toggleProfessionalStatusAction}>
                        <input
                          type="hidden"
                          name="id"
                          value={professional.id}
                        />

                        <button
                          type="submit"
                          className={
                            professional.isActive
                              ? "professional-toggle-button deactivate"
                              : "professional-toggle-button activate"
                          }
                        >
                          {professional.isActive
                            ? "Desativar profissional"
                            : "Ativar profissional"}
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

export default function ProfessionalsPage() {
  return (
    <Suspense
      fallback={
        <main className="admin-page">
          <div className="admin-main">
            <div className="admin-content">
              <p>Carregando profissionais...</p>
            </div>
          </div>
        </main>
      }
    >
      <ProfessionalsContent />
    </Suspense>
  );
}