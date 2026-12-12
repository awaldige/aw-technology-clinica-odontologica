
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  UserRoundPen,
  ShieldCheck,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { updatePatientAction } from "../../actions";

type EditPatientPageProps = {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    error?: string;
  }>;
};

function formatDateForInput(date: Date | null) {
  if (!date) return "";

  return new Date(date).toISOString().slice(0, 10);
}

function formatCpfForInput(cpf: string | null) {
  if (!cpf) return "";

  const digits = cpf.replace(/\D/g, "");

  if (digits.length !== 11) return cpf;

  return digits.replace(
    /^(\d{3})(\d{3})(\d{3})(\d{2})$/,
    "$1.$2.$3-$4"
  );
}

async function EditPatientContent({
  params,
  searchParams,
}: EditPatientPageProps) {
  await requireAdmin();

  const { id } = await params;
  const query = await searchParams;

  const patient = await prisma.patient.findUnique({
    where: { id },
  });

  if (!patient) {
    notFound();
  }

  const hasError = query.error === "1";
  const hasCpfError = query.error === "cpf";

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
            <UserRoundPen size={18} />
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
            <h1>Editar paciente</h1>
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
              <span>EDIÇÃO CADASTRAL</span>
              <h2>{patient.name}</h2>
              <p>
                Atualize os dados cadastrais do paciente.
              </p>
            </div>

            <UserRoundPen size={42} />
          </section>

          {hasError && (
            <div className="login-error" role="alert">
              Verifique os campos informados. Não foi possível
              atualizar o cadastro.
            </div>
          )}

          {hasCpfError && (
            <div className="login-error" role="alert">
              Este CPF já está cadastrado para outro paciente.
            </div>
          )}

          <form
            action={updatePatientAction}
            className="professional-form"
          >
            <input
              type="hidden"
              name="id"
              value={patient.id}
            />

            <div className="professional-form-grid">
              <div className="professional-field professional-field-full">
                <label htmlFor="name">Nome completo *</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  minLength={2}
                  maxLength={120}
                  defaultValue={patient.name}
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
                  defaultValue={formatCpfForInput(patient.cpf)}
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
                  defaultValue={formatDateForInput(patient.birthDate)}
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
                  defaultValue={patient.email ?? ""}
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
                  defaultValue={patient.phone ?? ""}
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
                  defaultValue={patient.address ?? ""}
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
                  defaultValue={patient.notes ?? ""}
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
                <UserRoundPen size={18} />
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

export default function EditPatientPage(
  props: EditPatientPageProps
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
      <EditPatientContent {...props} />
    </Suspense>
  );
}
