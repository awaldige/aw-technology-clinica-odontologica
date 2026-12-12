
import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  CalendarDays,
  ClipboardList,
  Users,
  UserRound,
  MessageSquare,
  Settings,
  LogOut,
  ArrowRight,
  ShieldCheck,
  Activity,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireUserSession } from "@/lib/session";

async function logoutAction() {
  "use server";

  const cookieStore = await cookies();

  cookieStore.getAll().forEach(({ name }) => {
    cookieStore.delete(name);
  });

  redirect("/admin/login");
}

export const metadata = {
  title: "Painel Administrativo | ODONTO PRIME",
};

export default function AdminDashboard() {
  return (
    <Suspense
      fallback={
        <main className="admin-page">
          <div className="admin-main">
            <div className="admin-content">
              <p>Carregando painel administrativo...</p>
            </div>
          </div>
        </main>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  const user = await requireUserSession();
  const isAdmin = user.role === "ADMIN";

  const [
    professionals,
    services,
    appointments,
    pendingAppointments,
    messages,
    patients,
    activePatients,
  ] = await Promise.all([
    prisma.professional.count({ where: { isActive: true } }),
    prisma.service.count({ where: { isActive: true } }),
    prisma.appointment.count(),
    prisma.appointment.count({ where: { status: "PENDING" } }),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
    prisma.patient.count(),
    prisma.patient.count({ where: { isActive: true } }),
  ]);

  const stats = [
    {
      label: "Profissionais ativos",
      value: professionals,
      icon: Users,
    },
    {
      label: "Pacientes cadastrados",
      value: patients,
      icon: UserRound,
    },
    {
      label: "Pacientes ativos",
      value: activePatients,
      icon: Activity,
    },
    {
      label: "Serviços disponíveis",
      value: services,
      icon: ClipboardList,
    },
    {
      label: "Agendamentos",
      value: appointments,
      icon: CalendarDays,
    },
    {
      label: "Agendamentos pendentes",
      value: pendingAppointments,
      icon: Activity,
    },
    {
      label: "Mensagens novas",
      value: messages,
      icon: MessageSquare,
    },
  ];

  const shortcuts = [
    {
      title: "Agendamentos",
      description: isAdmin
        ? "Consulte e gerencie solicitações."
        : "Consulte os agendamentos cadastrados.",
      href: "/admin/agendamentos",
      icon: CalendarDays,
    },
    {
      title: "Pacientes",
      description: isAdmin
        ? "Cadastre, consulte e gerencie pacientes."
        : "Consulte os pacientes cadastrados.",
      href: "/admin/pacientes",
      icon: UserRound,
    },
    {
      title: "Profissionais",
      description: isAdmin
        ? "Gerencie a equipe demonstrativa."
        : "Consulte a equipe demonstrativa.",
      href: "/admin/profissionais",
      icon: Users,
    },
    {
      title: "Serviços",
      description: isAdmin
        ? "Atualize os serviços disponíveis."
        : "Consulte os serviços disponíveis.",
      href: "/admin/servicos",
      icon: ClipboardList,
    },
    {
      title: "Mensagens",
      description: "Consulte mensagens recebidas.",
      href: "/admin/contatos",
      icon: MessageSquare,
    },
  ];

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

          <Link href="/admin" className="admin-nav-link active">
            <Activity size={18} />
            Painel geral
          </Link>

          <Link href="/admin/agendamentos" className="admin-nav-link">
            <CalendarDays size={18} />
            Agendamentos
          </Link>

          <Link href="/admin/pacientes" className="admin-nav-link">
            <UserRound size={18} />
            Pacientes
          </Link>

          <Link href="/admin/profissionais" className="admin-nav-link">
            <Users size={18} />
            Profissionais
          </Link>

          <Link href="/admin/servicos" className="admin-nav-link">
            <ClipboardList size={18} />
            Serviços
          </Link>

          <Link href="/admin/contatos" className="admin-nav-link">
            <MessageSquare size={18} />
            Mensagens
          </Link>

          {isAdmin && (
            <>
              <span className="admin-nav-label">SISTEMA</span>

              <Link
                href="/admin/configuracoes"
                className="admin-nav-link"
              >
                <Settings size={18} />
                Configurações
              </Link>
            </>
          )}
        </nav>

        <form action={logoutAction} className="admin-logout-form">
          <button type="submit" className="admin-logout">
            <LogOut size={18} />
            Encerrar sessão
          </button>
        </form>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">
              ÁREA ADMINISTRATIVA
            </span>
            <h1>Painel geral</h1>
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
          <section className="admin-welcome">
            <div>
              <span>
                {isAdmin ? "VISÃO GERAL" : "MODO DE CONSULTA"}
              </span>

              <h2>Olá, {user.name.split(" ")[0]}!</h2>

              <p>
                {isAdmin
                  ? "Acompanhe os principais indicadores da ODONTO PRIME."
                  : "Você está acessando a plataforma em modo somente leitura."}
              </p>
            </div>

            <ShieldCheck size={42} />
          </section>

          <div className="admin-section-heading">
            <div>
              <h2>Indicadores</h2>
              <p>Resumo atualizado das informações cadastradas.</p>
            </div>
          </div>

          <section className="admin-stats">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article className="admin-stat-card" key={stat.label}>
                  <div className="admin-stat-icon">
                    <Icon size={22} />
                  </div>
                  <span>{stat.label}</span>
                  <strong>{stat.value}</strong>
                </article>
              );
            })}
          </section>

          <section className="admin-shortcuts">
            <div className="admin-section-heading">
              <div>
                <h2>Acesso rápido</h2>
                <p>
                  {isAdmin
                    ? "Gerencie as áreas da plataforma."
                    : "Consulte as informações disponíveis na plataforma."}
                </p>
              </div>
            </div>

            <div className="admin-shortcut-grid">
              {shortcuts.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    href={item.href}
                    className="admin-shortcut-card"
                    key={item.title}
                  >
                    <Icon size={23} />
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <ArrowRight size={18} />
                  </Link>
                );
              })}
            </div>
          </section>

          <footer className="admin-footer">
            ODONTO PRIME · Projeto demonstrativo desenvolvido por AW TECHNOLOGY.
          </footer>
        </div>
      </section>
    </main>
  );
}
