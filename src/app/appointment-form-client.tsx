
"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { createAppointmentAction } from "./appointment-actions";

type AppointmentFormProps = {
  services: {
    id: string;
    name: string;
    durationMinutes: number;
    professionals: {
      id: string;
      name: string;
    }[];
  }[];
};

function getLocalDateTimeMinimum() {
  const date = new Date(Date.now() + 60000);
  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}

export default function AppointmentFormClient({
  services,
}: AppointmentFormProps) {
  const [serviceId, setServiceId] = useState("");
  const [professionalId, setProfessionalId] = useState("");
  const [minimumDate, setMinimumDate] = useState("");

  const selectedService = services.find(
    (service) => service.id === serviceId
  );

  const professionals = selectedService?.professionals ?? [];

  useEffect(() => {
    setMinimumDate(getLocalDateTimeMinimum());
  }, []);

  function handleServiceChange(value: string) {
    setServiceId(value);
    setProfessionalId("");
  }

  return (
    <form action={createAppointmentAction} className="appointment-form">
      <div className="form-group">
        <label htmlFor="patientName">Nome completo</label>
        <input
          id="patientName"
          name="patientName"
          type="text"
          placeholder="Digite seu nome completo"
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="patientEmail">E-mail</label>
          <input
            id="patientEmail"
            name="patientEmail"
            type="email"
            placeholder="seu@email.com"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="patientPhone">Telefone</label>
          <input
            id="patientPhone"
            name="patientPhone"
            type="tel"
            placeholder="(00) 00000-0000"
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="serviceId">Serviço desejado</label>
        <select
          id="serviceId"
          name="serviceId"
          value={serviceId}
          onChange={(event) => handleServiceChange(event.target.value)}
          required
        >
          <option value="">Selecione um serviço</option>

          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="professionalId">Profissional</label>
        <select
          id="professionalId"
          name="professionalId"
          value={professionalId}
          onChange={(event) => setProfessionalId(event.target.value)}
          disabled={!serviceId || professionals.length === 0}
          required
        >
          <option value="">
            {!serviceId
              ? "Selecione primeiro um serviço"
              : professionals.length === 0
                ? "Nenhum profissional disponível para este serviço"
                : "Selecione um profissional"}
          </option>

          {professionals.map((professional) => (
            <option key={professional.id} value={professional.id}>
              {professional.name}
            </option>
          ))}
        </select>

        {serviceId && professionals.length === 0 && (
          <p className="form-help">
            No momento, não há profissionais ativos vinculados a este serviço.
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="scheduledAt">Data e horário desejados</label>
        <input
          id="scheduledAt"
          name="scheduledAt"
          type="datetime-local"
          min={minimumDate}
          required
        />
      </div>

      <button
        type="submit"
        className="appointment-submit"
        disabled={
          services.length === 0 ||
          !serviceId ||
          professionals.length === 0 ||
          !professionalId
        }
      >
        Solicitar agendamento
        <ArrowRight size={18} />
      </button>
    </form>
  );
}
