
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Building2,
  Bell,
  ShieldCheck,
  Users,
  BriefcaseBusiness,
  MessageSquare,
  Settings,
  Save,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { saveClinicSettingsAction } from "./actions";

export const metadata = {
  title: "Configurações | ODONTO PRIME",
};

const days = [
  { value: "MONDAY", label: "Segunda-feira" },
  { value: "TUESDAY", label: "Terça-feira" },
  { value: "WEDNESDAY", label: "Quarta-feira" },
  { value: "THURSDAY", label: "Quinta-feira" },
  { value: "FRIDAY", label: "Sexta-feira" },
  { value: "SATURDAY", label: "Sábado" },
  { value: "SUNDAY", label: "Domingo" },
];

async function SettingsContent() {
  await requireAdmin();

  const settings = await prisma.clinicSetting.findUnique({
    where: { id: "default" },
  });

  const selectedDays = (
    settings?.workingDays ??
    "MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY,SATURDAY"
  ).split(",");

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

          <span className="admin-nav-label">GERENCIAMENTO</span>

          <Link href="/admin/agendamentos" className="admin-nav-link">
            <CalendarDays size={18} />
            Agendamentos
          </Link>

          <Link href="/admin/profissionais" className="admin-nav-link">
            <Users size={18} />
            Profissionais
          </Link>

          <Link href="/admin/servicos" className="admin-nav-link">
            <BriefcaseBusiness size={18} />
            Serviços
          </Link>

          <Link href="/admin/contatos" className="admin-nav-link">
            <MessageSquare size={18} />
            Mensagens
          </Link>

          <Link
            href="/admin/configuracoes"
            className="admin-nav-link active"
          >
            <Settings size={18} />
            Configurações
          </Link>
        </nav>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-label">
              ADMINISTRAÇÃO
            </span>
            <h1>Configurações</h1>
          </div>

          <Link href="/admin" className="admin-back-button">
            <ArrowLeft size={17} />
            Painel geral
          </Link>
        </header>

        <div className="admin-content">
          <section className="admin-welcome">
            <div>
              <span>PERSONALIZAÇÃO DA CLÍNICA</span>
              <h2>Configurações gerais</h2>
              <p>
                Gerencie os dados, horários de funcionamento e
                preferências de agendamento da ODONTO PRIME.
              </p>
            </div>
            <Settings size={42} />
          </section>

          <form
            action={saveClinicSettingsAction}
            className="clinic-settings-form"
          >
            <section className="clinic-settings-card">
              <div className="clinic-settings-heading">
                <div className="clinic-settings-icon">
                  <Building2 size={21} />
                </div>
                <div>
                  <h2>Dados da clínica</h2>
                  <p>Informações institucionais e canais de contato.</p>
                </div>
              </div>

              <div className="clinic-settings-grid">
                <div className="clinic-field clinic-field-full">
                  <label htmlFor="clinicName">Nome da clínica *</label>
                  <input
                    id="clinicName"
                    name="clinicName"
                    type="text"
                    maxLength={120}
                    required
                    defaultValue={settings?.clinicName ?? "ODONTO PRIME"}
                  />
                </div>

                <div className="clinic-field">
                  <label htmlFor="phone">Telefone</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    defaultValue={settings?.phone ?? ""}
                    placeholder="(00) 0000-0000"
                  />
                </div>

                <div className="clinic-field">
                  <label htmlFor="whatsapp">WhatsApp</label>
                  <input
                    id="whatsapp"
                    name="whatsapp"
                    type="tel"
                    defaultValue={settings?.whatsapp ?? ""}
                    placeholder="(00) 00000-0000"
                  />
                </div>

                <div className="clinic-field clinic-field-full">
                  <label htmlFor="email">E-mail</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    defaultValue={settings?.email ?? ""}
                    placeholder="contato@odontoprime.com.br"
                  />
                </div>

                <div className="clinic-field clinic-field-full">
                  <label htmlFor="address">Endereço</label>
                  <input
                    id="address"
                    name="address"
                    type="text"
                    defaultValue={settings?.address ?? ""}
                    placeholder="Rua, número, bairro, cidade - UF"
                  />
                </div>
              </div>
            </section>

            <section className="clinic-settings-card">
              <div className="clinic-settings-heading">
                <div className="clinic-settings-icon">
                  <Clock3 size={21} />
                </div>
                <div>
                  <h2>Horários de funcionamento</h2>
                  <p>Defina os dias e períodos de atendimento.</p>
                </div>
              </div>

              <div className="clinic-field clinic-days-field">
                <span className="clinic-field-label">
                  Dias de atendimento
                </span>

                <div className="clinic-days-grid">
                  {days.map((day) => (
                    <label className="clinic-day-option" key={day.value}>
                      <input
                        type="checkbox"
                        name="workingDays"
                        value={day.value}
                        defaultChecked={selectedDays.includes(day.value)}
                      />
                      <span>{day.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="clinic-settings-grid clinic-time-grid">
                <div className="clinic-field">
                  <label htmlFor="openingTime">Abertura</label>
                  <input
                    id="openingTime"
                    name="openingTime"
                    type="time"
                    required
                    defaultValue={settings?.openingTime ?? "08:00"}
                  />
                </div>

                <div className="clinic-field">
                  <label htmlFor="closingTime">Fechamento</label>
                  <input
                    id="closingTime"
                    name="closingTime"
                    type="time"
                    required
                    defaultValue={settings?.closingTime ?? "18:00"}
                  />
                </div>

                <div className="clinic-field">
                  <label htmlFor="lunchStart">Início do intervalo</label>
                  <input
                    id="lunchStart"
                    name="lunchStart"
                    type="time"
                    required
                    defaultValue={settings?.lunchStart ?? "12:00"}
                  />
                </div>

                <div className="clinic-field">
                  <label htmlFor="lunchEnd">Fim do intervalo</label>
                  <input
                    id="lunchEnd"
                    name="lunchEnd"
                    type="time"
                    required
                    defaultValue={settings?.lunchEnd ?? "13:00"}
                  />
                </div>
              </div>
            </section>

            <section className="clinic-settings-card">
              <div className="clinic-settings-heading">
                <div className="clinic-settings-icon">
                  <CalendarDays size={21} />
                </div>
                <div>
                  <h2>Preferências de agendamento</h2>
                  <p>Defina regras gerais para os horários de consulta.</p>
                </div>
              </div>

              <div className="clinic-settings-grid">
                <div className="clinic-field">
                  <label htmlFor="appointmentDuration">
                    Duração padrão (minutos)
                  </label>
                  <input
                    id="appointmentDuration"
                    name="appointmentDuration"
                    type="number"
                    min="5"
                    max="240"
                    step="5"
                    required
                    defaultValue={settings?.appointmentDuration ?? 30}
                  />
                  <small>De 5 a 240 minutos.</small>
                </div>

                <div className="clinic-field">
                  <label htmlFor="minimumAdvanceHours">
                    Antecedência mínima (horas)
                  </label>
                  <input
                    id="minimumAdvanceHours"
                    name="minimumAdvanceHours"
                    type="number"
                    min="0"
                    max="720"
                    required
                    defaultValue={settings?.minimumAdvanceHours ?? 2}
                  />
                  <small>Tempo mínimo antes da consulta.</small>
                </div>

                <div className="clinic-field">
                  <label htmlFor="appointmentInterval">
                    Intervalo entre consultas (minutos)
                  </label>
                  <input
                    id="appointmentInterval"
                    name="appointmentInterval"
                    type="number"
                    min="0"
                    max="120"
                    step="5"
                    required
                    defaultValue={settings?.appointmentInterval ?? 0}
                  />
                  <small>Use zero para não adicionar intervalo.</small>
                </div>
              </div>
            </section>

            <div className="clinic-settings-submit">
              <p>
                <ShieldCheck size={16} />
                As alterações serão salvas no banco de dados.
              </p>

              <button type="submit">
                <Save size={17} />
                Salvar configurações
              </button>
            </div>
          </form>

          <footer className="admin-footer">
            ODONTO PRIME — Painel administrativo demonstrativo
            <br />
            Desenvolvido por AW TECHNOLOGY
          </footer>
        </div>
      </section>
    </main>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <main className="admin-page">
          <div className="admin-main">
            <div className="admin-content">
              <p>Carregando configurações...</p>
            </div>
          </div>
        </main>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
