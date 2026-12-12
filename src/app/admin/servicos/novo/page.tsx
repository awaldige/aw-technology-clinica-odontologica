
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowLeft,
  Plus,
  ShieldCheck,
  ClipboardList,
} from "lucide-react";

import { requireAdmin } from "@/lib/session";
import { createServiceAction } from "./actions";

type NewServicePageProps = {
  searchParams: Promise<{ error?: string }>;
};

async function NewServiceContent({
  searchParams,
}: NewServicePageProps) {
  await requireAdmin();

  const params = await searchParams;
  const hasError = params.error === "1";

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
            <h1>Novo serviço</h1>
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
              <span>CADASTRO</span>
              <h2>Adicionar serviço</h2>
              <p>
                Cadastre um serviço odontológico demonstrativo.
              </p>
            </div>

            <ClipboardList size={42} />
          </section>

          {hasError && (
            <div className="login-error" role="alert">
              Verifique os campos. Informe uma duração entre
              5 e 480 minutos e um preço válido.
            </div>
          )}

          <form
            action={createServiceAction}
            className="professional-form"
          >
            <div className="professional-form-grid">
              <div className="professional-field professional-field-full">
                <label htmlFor="name">Nome do serviço *</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  minLength={2}
                  maxLength={120}
                  placeholder="Ex.: Limpeza e profilaxia"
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
                  placeholder="Descreva o serviço oferecido..."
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
                  placeholder="Ex.: 45"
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
                  placeholder="Ex.: 150.00"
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
                <Plus size={18} />
                Salvar serviço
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

export default function NewServicePage(
  props: NewServicePageProps
) {
  return (
    <Suspense
      fallback={
        <main className="admin-page">
          <div className="admin-main">
            <div className="admin-content">
              <p>Carregando formulário...</p>
            </div>
          </div>
        </main>
      }
    >
      <NewServiceContent {...props} />
    </Suspense>
  );
}
