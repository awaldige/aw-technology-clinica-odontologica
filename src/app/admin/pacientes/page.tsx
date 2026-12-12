import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowLeft,
  UserRound,
  UserPlus,
  Mail,
  Phone,
  CalendarDays,
  ClipboardList,
  Search,
  ShieldCheck,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireUserSession } from "@/lib/session";
import { togglePatientStatusAction } from "./actions";

export const metadata = {
  title: "Pacientes | ODONTO PRIME",
};

type PatientsPageProps = {
  searchParams: Promise<{
    q?: string;
  }>;
};

function formatCpf(cpf: string | null) {
  if (!cpf) return "Não informado";

  const digits = cpf.replace(/\D/g, "");

  if (digits.length !== 11) return cpf;

  return digits.replace(
    /^(\d{3})(\d{3})(\d{3})(\d{2})$/,
    "$1.$2.$3-$4"
  );
}

function formatBirthDate(date: Date | null) {
  if (!date) return "Não informada";

  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
  }).format(date);
}

async function PatientsContent({
  searchParams,
}: PatientsPageProps) {
  const user = await requireUserSession();
  const isAdmin = user.role === "ADMIN";

  const params = await searchParams;
  const query = params.q?.trim() ?? "";

  const where = query
    ? {
        OR: [
          {
            name: {
              contains: query,
              mode: "insensitive" as const,
            },
          },
          {
            cpf: {
              contains: query.replace(/\D/g, ""),
            },
          },
          {
            email: {
              contains: query,
              mode: "insensitive" as const,
            },
          },
          {
            phone: {
              contains: query,
            },
          },
        ],
      }
    : {};

  const [patients, totalPatients, activePatients] =
    await Promise.all([
      prisma.patient.findMany({
        where,
        orderBy: [
          { isActive: "desc" },
          { name: "asc" },
        ],
      }),
      prisma.patient.count(),
      prisma.patient.count({
        where: { isActive: true },
      }),
    ]);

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
          <span className="admin-nav-label">
            PRINCIPAL
          </span>

          <Link href="/admin" className="admin-nav-link">
            <ArrowLeft size={18} />
            Voltar ao painel
          </Link>

          <Link
            href="/admin/pacientes"
            className="admin-nav-link active"
          >
            <UserRound size={18} />
            Pacientes
          </Link>
        </nav>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">
              {isAdmin ? "GERENCIAMENTO" : "CONSULTA"}
            </span>
            <h1>Pacientes</h1>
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
                {isAdmin
                  ? "CADASTRO E CONTROLE"
                  : "MODO SOMENTE LEITURA"}
              </span>

              <h2>
                {isAdmin
                  ? "Gestão de pacientes"
                  : "Consulta de pacientes"}
              </h2>

              <p>
                {isAdmin
                  ? "Consulte e gerencie os pacientes cadastrados na ODONTO PRIME."
                  : "Consulte os pacientes cadastrados na demonstração. Este perfil não permite alterações."}
              </p>
            </div>

            <UserRound size={42} />
          </section>

          <section className="appointments-stats">
            <article className="appointments-stat">
              <div className="appointments-stat-icon">
                <UserRound size={21} />
              </div>
              <div>
                <small>Total de pacientes</small>
                <strong>{totalPatients}</strong>
              </div>
            </article>

            <article className="appointments-stat">
              <div className="appointments-stat-icon completed">
                <ShieldCheck size={21} />
              </div>
              <div>
                <small>Pacientes ativos</small>
                <strong>{activePatients}</strong>
              </div>
            </article>
          </section>

          <div className="professionals-toolbar">
            <div>
              <h2>Pacientes cadastrados</h2>
              <p>
                {patients.length} registro(s) encontrado(s).
              </p>
            </div>

            {isAdmin && (
              <Link
                href="/admin/pacientes/novo"
                className="professional-add-button"
              >
                <UserPlus size={18} />
                Novo paciente
              </Link>
            )}
          </div>

          <form
            method="GET"
            action="/admin/pacientes"
            className="professionals-toolbar"
          >
            <div className="clinic-field" style={{ flex: 1 }}>
              <label htmlFor="patient-search">
                Buscar paciente
              </label>
              <input
                id="patient-search"
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Nome, CPF, e-mail ou telefone"
              />
            </div>

            <button
              type="submit"
              className="professional-add-button"
            >
              <Search size={17} />
              Buscar
            </button>

            {query && (
              <Link
                href="/admin/pacientes"
                className="professional-edit-link"
              >
                Limpar
              </Link>
            )}
          </form>

          {patients.length === 0 ? (
            <section className="professionals-empty">
              <div>
                <UserRound size={34} />
              </div>

              <h3>
                {query
                  ? "Nenhum paciente encontrado"
                  : "Nenhum paciente cadastrado"}
              </h3>

              <p>
                {query
                  ? "Tente pesquisar utilizando outros dados."
                  : "Ainda não existem pacientes cadastrados na demonstração."}
              </p>

              {isAdmin && !query && (
                <Link
                  href="/admin/pacientes/novo"
                  className="professional-add-button"
                >
                  <UserPlus size={18} />
                  Cadastrar paciente
                </Link>
              )}
            </section>
          ) : (
            <section className="professionals-grid">
              {patients.map((patient) => (
                <article
                  className="professional-card"
                  key={patient.id}
                >
                  <div className="professional-card-header">
                    <div className="professional-avatar">
                      <UserRound size={25} />
                    </div>

                    <span
                      className={
                        patient.isActive
                          ? "professional-status active"
                          : "professional-status inactive"
                      }
                    >
                      {patient.isActive ? "Ativo" : "Inativo"}
                    </span>
                  </div>

                  <h3>{patient.name}</h3>

                  <span className="professional-specialty">
                    CPF: {formatCpf(patient.cpf)}
                  </span>

                  <div className="professional-contact">
                    <span>
                      <CalendarDays size={15} />
                      Nascimento: {formatBirthDate(patient.birthDate)}
                    </span>

                    {patient.email && (
                      <span>
                        <Mail size={15} />
                        {patient.email}
                      </span>
                    )}

                    {patient.phone && (
                      <span>
                        <Phone size={15} />
                        {patient.phone}
                      </span>
                    )}
                  </div>

                  <div className="professional-card-actions">
                    <Link
                      href={`/admin/pacientes/${patient.id}`}
                      className="professional-edit-link"
                    >
                      <ClipboardList size={15} />
                      Histórico
                    </Link>

                    {isAdmin && (
                      <>
                        <Link
                          href={`/admin/pacientes/${patient.id}/editar`}
                          className="professional-edit-link"
                        >
                          Editar
                        </Link>

                        <form action={togglePatientStatusAction}>
                          <input
                            type="hidden"
                            name="id"
                            value={patient.id}
                          />

                          <button
                            type="submit"
                            className={
                              patient.isActive
                                ? "professional-toggle-button deactivate"
                                : "professional-toggle-button activate"
                            }
                          >
                            {patient.isActive
                              ? "Desativar"
                              : "Ativar"}
                          </button>
                        </form>
                      </>
                    )}
                  </div>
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

export default function PatientsPage(
  props: PatientsPageProps
) {
  return (
    <Suspense
      fallback={
        <main className="appointments-loading">
          Carregando pacientes...
        </main>
      }
    >
      <PatientsContent searchParams={props.searchParams} />
    </Suspense>
  );
}