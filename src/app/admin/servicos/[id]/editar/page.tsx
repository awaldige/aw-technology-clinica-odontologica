
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  ClipboardList,
  ShieldCheck,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { updateServiceAction } from "./actions";

type EditServicePageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
};

async function EditServiceContent({
  params,
  searchParams,
}: EditServicePageProps) {
  await requireAdmin();

  const { id } = await params;
  const query = await searchParams;

  const service = await prisma.service.findUnique({
    where: { id },
  });

  if (!service) {
    notFound();
  }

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
              GERENCIAMENTO DO CATÁLOGO
            </span>
            <h1>Editar serviço</h1>
          </div>

          <Link
            href="/admin/servicos"
            className="admin-back-button"
          >
            <ArrowLeft size={17} />
            Voltar
          </Link>
        </header>

        <div className="admin-content">
          <section className="admin-welcome">
            <div>
              <span>EDIÇÃO</span>
              <h2>{service.name}</h2>
              <p>Atualize as informações do serviço.</p>
            </div>

            <ClipboardList size={42} />
          </section>

          {query.error === "1" && (
            <div className="login-error" role="alert">
              Verifique os campos informados. Não foi possível
              atualizar o serviço.
            </div>
          )}

          <form
            action={updateServiceAction}
            className="professional-form"
          >
            <input type="hidden" name="id" value={service.id} />

            <div className="professional-form-grid">
              <div className="professional-field professional-field-full">
                <label htmlFor="name">Nome do serviço *</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  minLength={2}
                  maxLength={120}
                  defaultValue={service.name}
                  required
                />
              </div>

              <div className="professional-field professional-field-full">
                <label htmlFor="description">Descrição *</label>
                <textarea
                  id="description"
                  name="description"
                  rows={5}
                  minLength={5}
                  maxLength={1000}
                  defaultValue={service.description}
                  required
                />
              </div>

              <div className="professional-field">
                <label htmlFor="durationMinutes">
                  Duração em minutos *
                </label>
                <input
                  id="durationMinutes"
                  name="durationMinutes"
                  type="number"
                  min="5"
                  max="480"
                  step="1"
                  defaultValue={service.durationMinutes}
                  required
                />
              </div>

              <div className="professional-field">
                <label htmlFor="price">Preço (R$) *</label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  max="99999999.99"
                  step="0.01"
                  defaultValue={Number(service.price).toFixed(2)}
                  required
                />
              </div>
            </div>

            <div className="professional-form-actions">
              <Link
                href="/admin/servicos"
                className="professional-cancel-button"
              >
                Cancelar
              </Link>

              <button
                type="submit"
                className="professional-add-button"
              >
                Salvar alterações
              </button>
            </div>
          </form>

          <footer className="admin-footer">
            ODONTO PRIME · Projeto demonstrativo desenvolvido
            por AW TECHNOLOGY.
          </footer>
        </div>
      </section>
    </main>
  );
}

export default function EditServicePage(
  props: EditServicePageProps
) {
  return (
    <Suspense
      fallback={
        <main className="admin-page">
          <div className="admin-main">
            <div className="admin-content">
              <p>Carregando serviço...</p>
            </div>
          </div>
        </main>
      }
    >
      <EditServiceContent {...props} />
    </Suspense>
  );
}
