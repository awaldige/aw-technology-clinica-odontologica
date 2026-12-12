
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getAdminSession } from "@/lib/session";
import { loginAction } from "./actions";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

async function AdminLoginContent({
  searchParams,
}: LoginPageProps) {
  const session = await getAdminSession();

  if (session) {
    redirect("/admin");
  }

  const params = await searchParams;
  const hasError = params.error === "1";

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-icon">
          <ShieldCheck size={30} />
        </div>

        <span className="login-eyebrow">ÁREA RESTRITA</span>

        <h1>Bem-vindo de volta</h1>

        <p className="login-description">
          Entre com suas credenciais administrativas para
          acessar o painel da ODONTO PRIME.
        </p>

        {hasError && (
          <div className="login-error" role="alert">
            E-mail ou senha inválidos. Verifique seus dados
            e tente novamente.
          </div>
        )}

        <form action={loginAction} className="login-form">
          <label htmlFor="email">E-mail</label>

          <input
            id="email"
            name="email"
            type="email"
            placeholder="admin@exemplo.com"
            autoComplete="username"
            maxLength={254}
            required
          />

          <label htmlFor="password">Senha</label>

          <input
            id="password"
            name="password"
            type="password"
            placeholder="Digite sua senha"
            autoComplete="current-password"
            maxLength={200}
            required
          />

          <button type="submit">
            Entrar no painel
          </button>
        </form>

        <a href="/" className="login-back">
          Voltar ao site
        </a>

        <p className="login-footer">
          ODONTO PRIME · Administração demonstrativa
        </p>
      </section>
    </main>
  );
}

export default function AdminLoginPage({
  searchParams,
}: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <main className="login-page">
          <section className="login-card">
            <p>Carregando acesso administrativo...</p>
          </section>
        </main>
      }
    >
      <AdminLoginContent searchParams={searchParams} />
    </Suspense>
  );
}
