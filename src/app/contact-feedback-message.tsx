
"use client";

import { useEffect, useState } from "react";

type Props = {
  status?: string;
};

export default function ContactFeedbackMessage({ status }: Props) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    window.history.replaceState(null, "", "/#contato");

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 5000);

    return () => window.clearTimeout(timer);
  }, []);

  if (!visible || (status !== "sucesso" && status !== "erro")) {
    return null;
  }

  return (
    <p
      className={`contact-feedback ${
        status === "sucesso" ? "contact-success" : "contact-error"
      }`}
      role="status"
      aria-live="polite"
    >
      {status === "sucesso"
        ? "Mensagem enviada com sucesso!"
        : "Não foi possível enviar sua mensagem. Confira os campos e tente novamente."}
    </p>
  );
}
