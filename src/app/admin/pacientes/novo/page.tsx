
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowLeft,
  UserRoundPlus,
  ShieldCheck,
} from "lucide-react";

import { requireAdmin } from "@/lib/session";
import { createPatientAction } from "../actions";

type NewPatientPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

async function NewPatientContent({
  searchParams,
}: NewPatientPageProps) {
  await requireAdmin();

  const params = await searchParams;

  const hasError = params.error === "1";
  const hasCpfError = params.error === "cpf";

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
            <UserRoundPlus size={18} />
            Pacientes
          </Link>
        </nav>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">
              GERENCIAMENTO DE PACIENTES
            </span>
            <h1>Novo paciente</h1>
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
              <span>CADASTRO</span>
              <h2>Adicionar paciente</h2>
              <p>
                Preencha os dados cadastrais do paciente
                demonstrativo.
              </p>
            </div>

            <UserRoundPlus size={42} />
          </section>

          {hasError && (
            <div className="login-error" role="alert">
              Verifique os campos informados. Não foi possível
              cadastrar o paciente.
            </div>
          )}

          {hasCpfError && (
            <div className="login-error" role="alert">
              Este CPF já está cadastrado no sistema.
            </div>
          )}

          <form
            action={createPatientAction}
            className="professional-form"
          >
            <div className="professional-form-grid">
              <div className="professional-field professional-field-full">
                <label htmlFor="name">Nome completo *</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  minLength={2}
                  maxLength={120}
                  placeholder="Ex.: Maria Oliveira"
                  required
                />
              </div>

              <div className="professional-field">
                <label htmlFor="cpf">CPF</label>
                <input
                  id="cpf"
                  name="cpf"
                  type="text"
                  inputMode="numeric"
                  maxLength={14}
                  placeholder="000.000.000-00"
                />
                <small>
                  Opcional. Se informado, será validado.
                </small>
              </div>

              <div className="professional-field">
                <label htmlFor="birthDate">
                  Data de nascimento
                </label>
                <input
                  id="birthDate"
                  name="birthDate"
                  type="date"
                />
              </div>

              <div className="professional-field">
                <label htmlFor="email">E-mail</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  maxLength={254}
                  placeholder="paciente@exemplo.com"
                />
              </div>

              <div className="professional-field">
                <label htmlFor="phone">Telefone</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  maxLength={30}
                  placeholder="(11) 99999-9999"
                />
              </div>

              <div className="professional-field professional-field-full">
                <label htmlFor="address">Endereço</label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  maxLength={250}
                  placeholder="Rua, número, bairro e cidade"
                />
              </div>

              <div className="professional-field professional-field-full">
                <label htmlFor="notes">
                  Observações cadastrais
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={5}
                  maxLength={1000}
                  placeholder="Observações gerais do cadastro..."
                />
                <small>
                  Não inclua informações clínicas ou dados
                  sensíveis nesta demonstração.
                </small>
              </div>
            </div>

            <div className="professional-form-actions">
              <Link
                href="/admin/pacientes"
                className="professional-cancel-button"
              >
                Cancelar
              </Link>

              <button
                type="submit"
                className="professional-add-button"
              >
                <UserRoundPlus size={18} />
                Salvar paciente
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

export default function NewPatientPage(
  props: NewPatientPageProps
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
      <NewPatientContent {...props} />
    </Suspense>
  );
}
