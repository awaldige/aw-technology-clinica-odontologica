
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowLeft,
  UserRoundPlus,
  ShieldCheck,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { createProfessionalAction } from "./actions";
import PhotoUploadField from "../photo-upload-field";

type NewProfessionalPageProps = {
  searchParams: Promise<{ error?: string }>;
};

async function NewProfessionalContent({
  searchParams,
}: NewProfessionalPageProps) {
  await requireAdmin();

  const [params, services] = await Promise.all([
    searchParams,
    prisma.service.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        durationMinutes: true,
      },
    }),
  ]);

  const hasError = params.error === "1";
  const hasUploadError = params.error === "upload";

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
            <UserRoundPlus size={18} />
            Profissionais
          </Link>
        </nav>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">
              GERENCIAMENTO DA EQUIPE
            </span>
            <h1>Novo profissional</h1>
          </div>

          <Link
            href="/admin/profissionais"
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
              <h2>Adicionar profissional</h2>
              <p>
                Preencha os dados do profissional demonstrativo.
              </p>
            </div>

            <UserRoundPlus size={42} />
          </section>

          {hasError && (
            <div className="login-error" role="alert">
              Verifique os campos informados. Não foi possível
              cadastrar o profissional.
            </div>
          )}

          {hasUploadError && (
            <div className="login-error" role="alert">
              Não foi possível enviar a foto ao Cloudinary.
              Verifique sua conexão e tente novamente.
            </div>
          )}

          <form
            action={createProfessionalAction}
            className="professional-form"
          >
            <div className="professional-form-grid">
              <div className="professional-field">
                <label htmlFor="name">Nome completo *</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  minLength={2}
                  maxLength={120}
                  placeholder="Ex.: Dra. Ana Martins"
                  required
                />
              </div>

              <div className="professional-field">
                <label htmlFor="cro">CRO fictício *</label>
                <input
                  id="cro"
                  name="cro"
                  type="text"
                  minLength={3}
                  maxLength={30}
                  placeholder="Ex.: CRO-SP 000009"
                  required
                />
                <small>
                  Registro fictício utilizado exclusivamente nesta demonstração.
                </small>
              </div>

              <div className="professional-field">
                <label htmlFor="email">E-mail</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  maxLength={254}
                  placeholder="profissional@exemplo.com"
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

              <PhotoUploadField />

              <div className="professional-field professional-field-full">
                <label htmlFor="description">Descrição</label>
                <textarea
                  id="description"
                  name="description"
                  rows={5}
                  maxLength={1000}
                  placeholder="Breve apresentação do profissional..."
                />
              </div>

              <div className="professional-field professional-field-full">
                <fieldset className="professional-services-field">
                  <legend>Serviços atendidos *</legend>

                  <p className="professional-services-help">
                    Selecione os serviços que este profissional
                    está habilitado a atender. Ele aparecerá no
                    formulário público somente para os serviços
                    selecionados.
                  </p>

                  {services.length > 0 ? (
                    <div className="professional-services-grid">
                      {services.map((service) => (
                        <label
                          key={service.id}
                          className="professional-service-option"
                        >
                          <input
                            type="checkbox"
                            name="serviceIds"
                            value={service.id}
                          />
                          <span>
                            <strong>{service.name}</strong>
                            <small>
                              {service.durationMinutes} minutos
                            </small>
                          </span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <p className="appointment-form-warning">
                      Não existem serviços ativos cadastrados.
                      Cadastre um serviço antes de adicionar
                      profissionais.
                    </p>
                  )}
                </fieldset>
              </div>
            </div>

            <div className="professional-form-actions">
              <Link
                href="/admin/profissionais"
                className="professional-cancel-button"
              >
                Cancelar
              </Link>

              <button
                type="submit"
                className="professional-add-button"
                disabled={services.length === 0}
              >
                <UserRoundPlus size={18} />
                Salvar profissional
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

export default function NewProfessionalPage(
  props: NewProfessionalPageProps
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
      <NewProfessionalContent {...props} />
    </Suspense>
  );
}
