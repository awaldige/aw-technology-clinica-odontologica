
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  Activity,
  CalendarDays,
  Clock3,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Phone,
  Settings,
  Stethoscope,
  Users,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireUserSession } from "@/lib/session";
import { updateAppointmentStatusAction } from "./actions";

export const metadata: Metadata = {
  title: "Agendamentos | ODONTO PRIME",
  description: "Consulta de agendamentos da clínica.",
};

async function logoutAction() {
  "use server";

  const cookieStore = await cookies();

  cookieStore.getAll().forEach((cookie) => {
    cookieStore.delete(cookie.name);
  });

  redirect("/admin/login");
}

const statusLabels: Record<string, string> = {
  PENDING: "Pendente",
  CONFIRMED: "Confirmado",
  CANCELLED: "Cancelado",
  COMPLETED: "Concluído",
};

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

async function AppointmentsContent() {
  const user = await requireUserSession();
  const isAdmin = user.role === "ADMIN";

  const appointments = await prisma.appointment.findMany({
    include: {
      professional: true,
      service: true,
    },
    orderBy: {
      scheduledAt: "asc",
    },
  });

  const total = appointments.length;

  const pending = appointments.filter(
    (item) => item.status === "PENDING"
  ).length;

  const confirmed = appointments.filter(
    (item) => item.status === "CONFIRMED"
  ).length;

  const completed = appointments.filter(
    (item) => item.status === "COMPLETED"
  ).length;

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand">
          <Activity size={30} />
          <span>
            ODONTO <strong>PRIME</strong>
            <small>PAINEL ADMINISTRATIVO</small>
          </span>
        </Link>

        <nav className="admin-nav">
          <span className="admin-nav-label">PRINCIPAL</span>

          <Link href="/admin" className="admin-nav-link">
            <LayoutDashboard size={18} />
            Dashboard
          </Link>

          <Link
            href="/admin/agendamentos"
            className="admin-nav-link active"
          >
            <CalendarDays size={18} />
            Agendamentos
          </Link>

          <span className="admin-nav-label">GERENCIAMENTO</span>

          <Link
            href="/admin/profissionais"
            className="admin-nav-link"
          >
            <Users size={18} />
            Profissionais
          </Link>

          <Link href="/admin/servicos" className="admin-nav-link">
            <Stethoscope size={18} />
            Serviços
          </Link>

          <Link href="/admin/contatos" className="admin-nav-link">
            <Mail size={18} />
            Contatos
          </Link>

          {isAdmin && (
            <Link
              href="/admin/configuracoes"
              className="admin-nav-link"
            >
              <Settings size={18} />
              Configurações
            </Link>
          )}
        </nav>

        <form action={logoutAction} className="admin-logout-form">
          <button type="submit" className="admin-logout">
            <LogOut size={18} />
            Sair do sistema
          </button>
        </form>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">
              {isAdmin ? "GERENCIAMENTO" : "MODO DE CONSULTA"}
            </span>
            <h1>Agendamentos</h1>
          </div>

          <div className="admin-user">
            <div className="admin-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user.name}</strong>
              <span>{isAdmin ? "Administrador" : "Visualizador"}</span>
            </div>
          </div>
        </header>

        <div className="admin-content">
          <section className="appointments-intro">
            <div>
              <span>CONTROLE DE CONSULTAS</span>
              <h2>
                {isAdmin
                  ? "Gerenciar agendamentos"
                  : "Consultar agendamentos"}
              </h2>
              <p>
                {isAdmin
                  ? "Consulte os horários e acompanhe as solicitações de atendimento da clínica."
                  : "Visualize os horários e acompanhe as solicitações de atendimento da clínica. Seu acesso é somente para consulta."}
              </p>
            </div>

            <div className="appointments-intro-icon">
              <CalendarDays size={34} />
            </div>
          </section>

          <section className="appointments-stats">
            <article className="appointments-stat">
              <span className="appointments-stat-icon">
                <CalendarDays size={20} />
              </span>
              <div>
                <small>Total de agendamentos</small>
                <strong>{total}</strong>
              </div>
            </article>

            <article className="appointments-stat">
              <span className="appointments-stat-icon pending">
                <Clock3 size={20} />
              </span>
              <div>
                <small>Pendentes</small>
                <strong>{pending}</strong>
              </div>
            </article>

            <article className="appointments-stat">
              <span className="appointments-stat-icon confirmed">
                <Activity size={20} />
              </span>
              <div>
                <small>Confirmados</small>
                <strong>{confirmed}</strong>
              </div>
            </article>

            <article className="appointments-stat">
              <span className="appointments-stat-icon completed">
                <FileText size={20} />
              </span>
              <div>
                <small>Concluídos</small>
                <strong>{completed}</strong>
              </div>
            </article>
          </section>

          <section className="appointments-list-section">
            <div className="appointments-list-heading">
              <div>
                <h2>Todos os agendamentos</h2>
                <p>
                  {total === 1
                    ? "1 registro encontrado"
                    : `${total} registros encontrados`}
                </p>
              </div>
            </div>

            {appointments.length === 0 ? (
              <div className="appointments-empty">
                <CalendarDays size={38} />
                <h3>Nenhum agendamento cadastrado</h3>
                <p>
                  Quando houver solicitações de consulta, elas
                  aparecerão nesta área.
                </p>
              </div>
            ) : (
              <div className="appointments-list">
                {appointments.map((appointment) => (
                  <article
                    className="appointment-card"
                    key={appointment.id}
                  >
                    <div className="appointment-card-header">
                      <div>
                        <span className="appointment-reference">
                          AGENDAMENTO
                        </span>
                        <h3>{appointment.patientName}</h3>
                      </div>

                      <span
                        className={`appointment-status appointment-status--${appointment.status.toLowerCase()}`}
                      >
                        {statusLabels[appointment.status]}
                      </span>
                    </div>

                    <div className="appointment-details">
                      <div>
                        <Mail size={16} />
                        <span>{appointment.patientEmail}</span>
                      </div>

                      <div>
                        <Phone size={16} />
                        <span>{appointment.patientPhone}</span>
                      </div>

                      <div>
                        <CalendarDays size={16} />
                        <span>
                          {dateFormatter.format(
                            appointment.scheduledAt
                          )}
                        </span>
                      </div>

                      <div>
                        <Stethoscope size={16} />
                        <span>{appointment.service.name}</span>
                      </div>

                      <div>
                        <Users size={16} />
                        <span>{appointment.professional.name}</span>
                      </div>
                    </div>

                    {appointment.notes && (
                      <div className="appointment-notes">
                        <FileText size={16} />
                        <p>{appointment.notes}</p>
                      </div>
                    )}

                    {isAdmin && (
                      <form
                        action={updateAppointmentStatusAction}
                        className="appointment-status-form"
                      >
                        <input
                          type="hidden"
                          name="id"
                          value={appointment.id}
                        />

                        <label htmlFor={`status-${appointment.id}`}>
                          Atualizar situação
                        </label>

                        <div>
                          <select
                            id={`status-${appointment.id}`}
                            name="status"
                            defaultValue={appointment.status}
                          >
                            <option value="PENDING">Pendente</option>
                            <option value="CONFIRMED">Confirmado</option>
                            <option value="COMPLETED">Concluído</option>
                            <option value="CANCELLED">Cancelado</option>
                          </select>

                          <button type="submit">
                            Salvar alteração
                          </button>
                        </div>
                      </form>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          <footer className="admin-footer">
            ODONTO PRIME · Painel administrativo
          </footer>
        </div>
      </main>
    </div>
  );
}

export default function AppointmentsPage() {
  return (
    <Suspense
      fallback={
        <div className="appointments-loading">
          Carregando agendamentos...
        </div>
      }
    >
      <AppointmentsContent />
    </Suspense>
  );
}
