import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowLeft,
  Inbox,
  Mail,
  MessageSquare,
  ShieldCheck,
  Phone,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireUserSession } from "@/lib/session";
import { updateContactMessageStatusAction } from "./actions";

export const metadata = {
  title: "Mensagens | ODONTO PRIME",
};

const statusLabels = {
  NEW: "Nova",
  READ: "Lida",
  ANSWERED: "Respondida",
  ARCHIVED: "Arquivada",
};

async function ContactsContent() {
  const user = await requireUserSession();
  const isAdmin = user.role === "ADMIN";

  const messages = await prisma.contactMessage.findMany({
    orderBy: [{ createdAt: "desc" }],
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
            href="/admin/contatos"
            className="admin-nav-link active"
          >
            <MessageSquare size={18} />
            Mensagens
          </Link>
        </nav>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">
              {isAdmin ? "GERENCIAMENTO" : "CONSULTA"}
            </span>
            <h1>Mensagens de contato</h1>
          </div>

          <Link href="/admin" className="admin-back-button">
            <ArrowLeft size={17} />
            Painel geral
          </Link>
        </header>

        <div className="admin-content">
          <section className="admin-welcome">
            <div>
              <span>CAIXA DE ENTRADA</span>
              <h2>Mensagens recebidas</h2>
              <p>
                {isAdmin
                  ? "Consulte e gerencie as mensagens enviadas pelo formulário da ODONTO PRIME."
                  : "Consulte as mensagens recebidas pelo formulário da ODONTO PRIME. Seu perfil possui acesso somente para leitura."}
              </p>
            </div>

            <MessageSquare size={42} />
          </section>

          <div className="professionals-toolbar">
            <div>
              <h2>Mensagens cadastradas</h2>
              <p>
                {messages.length} registro(s) encontrado(s).
              </p>
            </div>
          </div>

          {messages.length === 0 ? (
            <section className="professionals-empty">
              <div>
                <Inbox size={34} />
              </div>

              <h3>Nenhuma mensagem recebida</h3>

              <p>
                Quando alguém enviar uma mensagem pelo
                formulário do site, ela aparecerá aqui.
              </p>
            </section>
          ) : (
            <section className="contact-messages-list">
              {messages.map((message) => (
                <article
                  className="contact-message-card"
                  key={message.id}
                >
                  <div className="contact-message-header">
                    <div className="contact-message-icon">
                      <MessageSquare size={20} />
                    </div>

                    <div className="contact-message-main">
                      <h3>{message.name}</h3>
                      <span>
                        {message.createdAt.toLocaleString("pt-BR")}
                      </span>
                    </div>

                    <span
                      className={`contact-message-status status-${message.status.toLowerCase()}`}
                    >
                      {statusLabels[message.status]}
                    </span>
                  </div>

                  <div className="contact-message-details">
                    <p>
                      <Mail size={15} />
                      {message.email}
                    </p>

                    {message.phone && (
                      <p>
                        <Phone size={15} />
                        {message.phone}
                      </p>
                    )}

                    {message.subject && (
                      <strong>{message.subject}</strong>
                    )}

                    <p className="contact-message-text">
                      {message.message}
                    </p>
                  </div>

                  {isAdmin && (
                    <form
                      action={updateContactMessageStatusAction}
                      className="contact-message-actions"
                    >
                      <input
                        type="hidden"
                        name="id"
                        value={message.id}
                      />

                      <label htmlFor={`status-${message.id}`}>
                        Alterar status
                      </label>

                      <select
                        id={`status-${message.id}`}
                        name="status"
                        defaultValue={message.status}
                      >
                        <option value="NEW">Nova</option>
                        <option value="READ">Lida</option>
                        <option value="ANSWERED">Respondida</option>
                        <option value="ARCHIVED">Arquivada</option>
                      </select>

                      <button type="submit">
                        Salvar status
                      </button>
                    </form>
                  )}

                  {!isAdmin && (
                    <p className="contact-message-text">
                      Modo de consulta: alteração de status
                      disponível somente para administradores.
                    </p>
                  )}
                </article>
              ))}
            </section>
          )}
        </div>
      </section>
    </main>
  );
}

export default function ContactsPage() {
  return (
    <Suspense
      fallback={
        <main className="admin-page">
          <div className="admin-main">
            <div className="admin-content">
              <p>Carregando mensagens...</p>
            </div>
          </div>
        </main>
      }
    >
      <ContactsContent />
    </Suspense>
  );
}