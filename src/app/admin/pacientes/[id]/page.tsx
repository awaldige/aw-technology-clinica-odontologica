import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Mail,
  Phone,
  Pencil,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireUserSession } from "@/lib/session";

type PatientHistoryPageProps = {
  params: Promise<{
    id: string;
  }>;
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

function formatCpf(cpf: string | null) {
  if (!cpf) return "Não informado";

  const digits = cpf.replace(/\D/g, "");

  if (digits.length !== 11) return cpf;

  return digits.replace(
    /^(\d{3})(\d{3})(\d{3})(\d{2})$/,
    "$1.$2.$3-$4"
  );
}

function getStatus(status: string) {
  switch (status) {
    case "PENDING":
      return {
        label: "Pendente",
        className: "inactive",
      };

    case "CONFIRMED":
      return {
        label: "Confirmado",
        className: "active",
      };

    case "COMPLETED":
      return {
        label: "Concluído",
        className: "active",
      };

    case "CANCELLED":
      return {
        label: "Cancelado",
        className: "inactive",
      };

    default:
      return {
        label: status,
        className: "inactive",
      };
  }
}

async function PatientHistoryContent({
  params,
}: PatientHistoryPageProps) {
  const user = await requireUserSession();
  const isAdmin = user.role === "ADMIN";

  const { id } = await params;

  const patient = await prisma.patient.findUnique({
    where: { id },
    include: {
      appointments: {
        orderBy: {
          scheduledAt: "desc",
        },
        include: {
          professional: {
            select: {
              name: true,
              cro: true,
            },
          },
          service: {
            select: {
              name: true,
              price: true,
            },
          },
        },
      },
    },
  });

  if (!patient) {
    notFound();
  }

  const appointments = patient.appointments;

  const totalAppointments = appointments.length;

  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === "COMPLETED"
  ).length;

  const pendingAppointments = appointments.filter(
    (appointment) => appointment.status === "PENDING"
  ).length;

  const confirmedAppointments = appointments.filter(
    (appointment) => appointment.status === "CONFIRMED"
  ).length;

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
              {isAdmin
                ? "GERENCIAMENTO DE PACIENTES"
                : "CONSULTA DE PACIENTES"}
            </span>
            <h1>Histórico do paciente</h1>
          </div>

          <Link
            href="/admin/pacientes"
            className="admin-back-button"
          >
            <ArrowLeft size={17} />
            Voltar
          </Link>
        </header>

        <div className="admin-content">
          <section className="admin-welcome">
            <div>
              <span>
                {isAdmin
                  ? "CADASTRO DO PACIENTE"
                  : "MODO SOMENTE LEITURA"}
              </span>

              <h2>{patient.name}</h2>

              <p>
                Consulte os dados cadastrais e o histórico
                de agendamentos vinculados.
                {!isAdmin &&
                  " Este perfil não permite alterações."}
              </p>
            </div>

            <UserRound size={42} />
          </section>

          <section className="professionals-grid">
            <article className="professional-card">
              <div className="professional-card-header">
                <div className="professional-avatar">
                  <UserRound size={24} />
                </div>

                <span
                  className={`professional-status ${
                    patient.isActive ? "active" : "inactive"
                  }`}
                >
                  {patient.isActive ? "Ativo" : "Inativo"}
                </span>
              </div>

              <h3>{patient.name}</h3>

              <p className="professional-specialty">
                CPF: {formatCpf(patient.cpf)}
              </p>

              <div className="professional-contact">
                <p>
                  <CalendarDays size={16} />
                  Nascimento:{" "}
                  {patient.birthDate
                    ? new Intl.DateTimeFormat("pt-BR", {
                        dateStyle: "short",
                        timeZone: "UTC",
                      }).format(patient.birthDate)
                    : "Não informado"}
                </p>

                <p>
                  <Mail size={16} />
                  {patient.email || "E-mail não informado"}
                </p>

                <p>
                  <Phone size={16} />
                  {patient.phone || "Telefone não informado"}
                </p>
              </div>

              {isAdmin && (
                <div className="professional-card-actions">
                  <Link
                    href={`/admin/pacientes/${patient.id}/editar`}
                    className="professional-edit-link"
                  >
                    <Pencil size={16} />
                    Editar cadastro
                  </Link>
                </div>
              )}
            </article>
          </section>

          <section className="appointments-stats">
            <article className="appointments-stat">
              <div className="appointments-stat-icon">
                <ClipboardList size={21} />
              </div>
              <div>
                <strong>{totalAppointments}</strong>
                <span>Total de agendamentos</span>
              </div>
            </article>

            <article className="appointments-stat">
              <div className="appointments-stat-icon">
                <CalendarDays size={21} />
              </div>
              <div>
                <strong>{pendingAppointments}</strong>
                <span>Pendentes</span>
              </div>
            </article>

            <article className="appointments-stat">
              <div className="appointments-stat-icon">
                <CalendarDays size={21} />
              </div>
              <div>
                <strong>{confirmedAppointments}</strong>
                <span>Confirmados</span>
              </div>
            </article>

            <article className="appointments-stat">
              <div className="appointments-stat-icon">
                <ClipboardList size={21} />
              </div>
              <div>
                <strong>{completedAppointments}</strong>
                <span>Concluídos</span>
              </div>
            </article>
          </section>

          <section className="admin-welcome">
            <div>
              <span>ATENDIMENTOS</span>
              <h2>Histórico de agendamentos</h2>
              <p>
                Os registros são apresentados do mais recente
                para o mais antigo.
              </p>
            </div>

            <CalendarDays size={38} />
          </section>

          {appointments.length === 0 ? (
            <div className="professionals-empty">
              <ClipboardList size={42} />
              <h3>Nenhum agendamento vinculado</h3>
              <p>
                Este paciente ainda não possui agendamentos
                associados ao seu cadastro.
              </p>
            </div>
          ) : (
            <section className="professionals-grid">
              {appointments.map((appointment) => {
                const status = getStatus(appointment.status);

                return (
                  <article
                    key={appointment.id}
                    className="professional-card"
                  >
                    <div className="professional-card-header">
                      <div className="professional-avatar">
                        <CalendarDays size={23} />
                      </div>

                      <span
                        className={`professional-status ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <h3>{appointment.service.name}</h3>

                    <p className="professional-specialty">
                      {formatDate(appointment.scheduledAt)}
                    </p>

                    <div className="professional-contact">
                      <p>
                        <UserRound size={16} />
                        {appointment.professional.name}
                      </p>

                      <p>
                        <ShieldCheck size={16} />
                        {appointment.professional.cro}
                      </p>

                      <p>
                        Valor:{" "}
                        {new Intl.NumberFormat("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        }).format(Number(appointment.service.price))}
                      </p>
                    </div>
                  </article>
                );
              })}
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

export default function PatientHistoryPage(
  props: PatientHistoryPageProps
) {
  return (
    <Suspense
      fallback={
        <main className="admin-page">
          <div className="admin-main">
            <div className="admin-content">
              <p>Carregando histórico do paciente...</p>
            </div>
          </div>
        </main>
      }
    >
      <PatientHistoryContent {...props} />
    </Suspense>
  );
}