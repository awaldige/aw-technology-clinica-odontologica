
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
import { updateProfessionalAction } from "./actions";
import PhotoUploadField from "../../photo-upload-field";

type EditProfessionalPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
};

async function EditProfessionalContent({
  params,
  searchParams,
}: EditProfessionalPageProps) {
  await requireAdmin();

  const { id } = await params;
  const query = await searchParams;

  const professional = await prisma.professional.findUnique({
    where: { id },
    include: {
      services: {
        select: { id: true },
      },
    },
  });

  if (!professional) {
    notFound();
  }

  const services = await prisma.service.findMany({
    where: {
      OR: [
        { isActive: true },
        { professionals: { some: { id: professional.id } } },
      ],
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      durationMinutes: true,
      isActive: true,
    },
  });

  const selectedServiceIds = new Set(
    professional.services.map((service) => service.id)
  );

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
            <UserRoundPen size={18} />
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
            <h1>Editar profissional</h1>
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
              <span>EDIÇÃO</span>
              <h2>{professional.name}</h2>
              <p>Atualize as informações do profissional.</p>
            </div>

            <UserRoundPen size={42} />
          </section>

          {query.error === "1" && (
            <div className="login-error" role="alert">
              Verifique os campos informados. Não foi possível
              atualizar o profissional.
            </div>
          )}

          {query.error === "upload" && (
            <div className="login-error" role="alert">
              Não foi possível enviar a nova foto ao Cloudinary.
              A foto anterior foi preservada. Tente novamente.
            </div>
          )}

          <form
            action={updateProfessionalAction}
            className="professional-form"
          >
            <input type="hidden" name="id" value={professional.id} />

            <div className="professional-form-grid">
              <div className="professional-field">
                <label htmlFor="name">Nome completo *</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  minLength={2}
                  maxLength={120}
                  defaultValue={professional.name}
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
                  defaultValue={professional.cro}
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
                  defaultValue={professional.email ?? ""}
                />
              </div>

              <div className="professional-field">
                <label htmlFor="phone">Telefone</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  maxLength={30}
                  defaultValue={professional.phone ?? ""}
                />
              </div>

              <PhotoUploadField
                currentPhotoUrl={professional.photoUrl}
              />

              <div className="professional-field professional-field-full">
                <label htmlFor="description">Descrição</label>
                <textarea
                  id="description"
                  name="description"
                  rows={5}
                  maxLength={1000}
                  defaultValue={professional.description ?? ""}
                />
              </div>

              <fieldset className="professional-services-field professional-field-full">
                <legend>Serviços atendidos *</legend>

                <p className="professional-services-help">
                  Selecione todos os serviços que este profissional
                  está habilitado a atender.
                </p>

                {services.length === 0 ? (
                  <p>
                    Nenhum serviço disponível. Cadastre um serviço primeiro.
                  </p>
                ) : (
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
                          defaultChecked={selectedServiceIds.has(service.id)}
                        />

                        <span>
                          <strong>{service.name}</strong>
                          <small>
                            {service.durationMinutes} minutos
                            {!service.isActive ? " · Inativo" : ""}
                          </small>
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </fieldset>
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

export default function EditProfessionalPage(
  props: EditProfessionalPageProps
) {
  return (
    <Suspense
      fallback={
        <main className="admin-page">
          <div className="admin-main">
            <div className="admin-content">
              <p>Carregando profissional...</p>
            </div>
          </div>
        </main>
      }
    >
      <EditProfessionalContent {...props} />
    </Suspense>
  );
}
