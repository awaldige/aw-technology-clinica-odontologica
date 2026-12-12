
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Heart,
  HeartPulse,
  Menu,
  ShieldCheck,
  Smile,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";
import { sendContactMessageAction } from "./actions";
import { Suspense } from "react";
import ContactFeedbackMessage from "./contact-feedback-message";
import AppointmentForm from "./appointment-form";
import { prisma } from "@/lib/prisma";

const weekdayLabels: Record<string, string> = {
  MONDAY: "Segunda-feira",
  TUESDAY: "Terça-feira",
  WEDNESDAY: "Quarta-feira",
  THURSDAY: "Quinta-feira",
  FRIDAY: "Sexta-feira",
  SATURDAY: "Sábado",
  SUNDAY: "Domingo",
};

const services = [
  {
    icon: Smile,
    title: "Clínica geral",
    description:
      "Cuidados essenciais para manter sua saúde bucal em dia.",
  },
  {
    icon: Sparkles,
    title: "Estética dental",
    description:
      "Soluções estéticas para valorizar a beleza do seu sorriso.",
  },
  {
    icon: ShieldCheck,
    title: "Prevenção",
    description:
      "Acompanhamento e orientações para cuidar do sorriso.",
  },
  {
    icon: Stethoscope,
    title: "Ortodontia",
    description:
      "Cuidados voltados ao alinhamento e à saúde da sua mordida.",
  },
];

const benefits = [
  "Atendimento humanizado",
  "Ambiente acolhedor",
  "Planejamento individualizado",
  "Compromisso com a prevenção",
];

const team = [
  {
    initials: "DR",
    name: "Dr(a). Profissional 01",
    cro: "CRO-SP 000009",
  },
  {
    initials: "DR",
    name: "Dr(a). Profissional 02",
    cro: "CRO-SP 000010",
  },
  {
    initials: "DR",
    name: "Dr(a). Profissional 03",
    cro: "CRO-SP 000011",
  },
];

async function ContactFeedback({
  searchParams,
}: {
  searchParams: Promise<{ contato?: string }>;
}) {
  const params = await searchParams;

  return <ContactFeedbackMessage status={params.contato} />;
}

async function HomeContent({
  searchParams,
}: {
  searchParams: Promise<{ contato?: string }>;
}) {
  const settings = await prisma.clinicSetting.findUnique({
    where: { id: "default" },
  });

  const clinicName = settings?.clinicName?.trim() || "ODONTO PRIME";

  const workingDays = (
    settings?.workingDays ??
    "MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY,SATURDAY"
  )
    .split(",")
    .map((day) => day.trim())
    .filter(Boolean);

  const workingDaysText =
    workingDays
      .map((day) => weekdayLabels[day])
      .filter(Boolean)
      .join(", ") || "Atendimento sob consulta";

  const openingTime = settings?.openingTime ?? "08:00";
  const closingTime = settings?.closingTime ?? "18:00";
  const phone = settings?.phone?.trim() ?? "";
  const whatsapp = settings?.whatsapp?.trim() ?? "";
  const email = settings?.email?.trim() ?? "";
  const address = settings?.address?.trim() ?? "";

  const phoneDigits = phone.replace(/\D/g, "");
  const whatsappDigits = whatsapp.replace(/\D/g, "");

  return (
    <main className="overflow-hidden">
      <div className="topbar">
        <div className="container topbar-content">
          <span>
            <Clock3 size={14} />
            {workingDaysText} · {openingTime} às {closingTime}
          </span>
          <span>Um novo motivo para sorrir começa aqui.</span>
        </div>
      </div>

      <header className="site-header">
        <div className="container nav-content">
          <a
            href="#inicio"
            className="brand"
            aria-label={`${clinicName} - início`}
          >
            <span className="brand-icon">
              <HeartPulse size={25} />
            </span>
            <span>
              <strong>{clinicName}</strong>
              <small>SAÚDE E ESTÉTICA BUCAL</small>
            </span>
          </a>

          <nav className="desktop-nav" aria-label="Navegação principal">
            <a href="#inicio">Início</a>
            <a href="#sobre">A clínica</a>
            <a href="#servicos">Especialidades</a>
            <a href="#equipe">Profissionais</a>
            <a href="#contato">Contato</a>
          </nav>

          <a href="#agendamento" className="button button-primary nav-cta">
            Agendar consulta <ArrowRight size={17} />
          </a>

          <a
            href="#servicos"
            className="mobile-menu"
            aria-label="Ver especialidades"
          >
            <Menu size={25} />
          </a>
        </div>
      </header>

      <section className="hero" id="inicio">
        <div className="container hero-grid">
          <div className="hero-content">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              CUIDADO QUE TRANSFORMA SORRISOS
            </span>

            <h1>
              Seu sorriso merece
              <span> um cuidado especial.</span>
            </h1>

            <p className="hero-description">
              Mais do que cuidar dos dentes, queremos proporcionar uma
              experiência acolhedora, com atenção e cuidado em cada detalhe.
            </p>

            <div className="hero-actions">
              <a href="#agendamento" className="button button-primary">
                Agende seu atendimento <ArrowRight size={18} />
              </a>
              <a href="#sobre" className="button button-outline">
                Conheça a clínica
              </a>
            </div>

            <div className="hero-trust">
              <span>
                <CheckCircle2 size={17} /> Cuidado humanizado
              </span>
              <span>
                <CheckCircle2 size={17} /> Atenção individualizada
              </span>
            </div>
          </div>

          <div
            className="hero-visual"
            aria-label="Ilustração de cuidado odontológico"
          >
            <div className="hero-circle hero-circle-one" />
            <div className="hero-circle hero-circle-two" />

            <div className="hero-illustration">
              <div className="illustration-glow" />
              <div className="tooth-card">
                <HeartPulse size={104} strokeWidth={1.15} />
                <span>Seu sorriso em boas mãos</span>
              </div>
              <div className="floating-card floating-card-top">
                <span className="floating-icon">
                  <Heart size={18} />
                </span>
                <span>
                  <strong>Cuidado</strong>
                  <small>em cada detalhe</small>
                </span>
              </div>
              <div className="floating-card floating-card-bottom">
                <span className="floating-icon">
                  <ShieldCheck size={19} />
                </span>
                <span>
                  <strong>Bem-estar</strong>
                  <small>sempre em primeiro lugar</small>
                </span>
              </div>
            </div>
            <div className="hero-caption">
              <span className="caption-line" />
              <span>{clinicName} · SORRIR FAZ BEM</span>
            </div>
          </div>
        </div>
      </section>

      <section className="intro-strip">
        <div className="container intro-grid">
          <div>
            <span className="intro-number">01</span>
            <strong>Você em primeiro lugar</strong>
            <small>Atendimento com atenção e respeito.</small>
          </div>
          <div>
            <span className="intro-number">02</span>
            <strong>Cuidado completo</strong>
            <small>Prevenção e saúde bucal.</small>
          </div>
          <div>
            <span className="intro-number">03</span>
            <strong>Experiência acolhedora</strong>
            <small>Um ambiente pensado para você.</small>
          </div>
        </div>
      </section>

      <section className="section about-section" id="sobre">
        <div className="container about-grid">
          <div className="about-visual">
            <div className="about-panel">
              <div className="about-symbol">
                <HeartPulse size={66} strokeWidth={1.2} />
              </div>
              <span>SAÚDE BUCAL COM ATENÇÃO</span>
              <strong>
                Um sorriso saudável faz parte do seu bem-estar.
              </strong>
            </div>
            <div className="about-decoration" />
            <div className="about-stamp">
              <Heart size={19} />
              <span>
                Cuidado
                <br />
                com carinho
              </span>
            </div>
          </div>

          <div className="about-content">
            <span className="eyebrow">SOBRE {clinicName.toUpperCase()}</span>
            <h2>
              Cuidar do sorriso é também cuidar de <span>você.</span>
            </h2>
            <p>
              {clinicName} é uma proposta de clínica odontológica que
              valoriza o acolhimento, a prevenção e a atenção individualizada.
              Cada pessoa merece ser recebida com respeito e ter suas
              necessidades consideradas.
            </p>
            <p>
              Nosso conceito é unir cuidado, informação e uma experiência
              tranquila em todas as etapas do atendimento.
            </p>

            <ul className="benefit-list">
              {benefits.map((benefit) => (
                <li key={benefit}>
                  <CheckCircle2 size={18} />
                  {benefit}
                </li>
              ))}
            </ul>

            <a href="#servicos" className="text-link">
              Conheça nossas especialidades <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </section>

      <section className="section services-section" id="servicos">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">NOSSAS ESPECIALIDADES</span>
              <h2>
                Cuidado completo para o seu <span>sorriso.</span>
              </h2>
            </div>
            <p>
              Diferentes áreas de cuidado reunidas em uma experiência
              acolhedora e atenciosa.
            </p>
          </div>

          <div className="services-grid">
            {services.map((service, index) => {
              const Icon = service.icon;

              return (
                <article className="service-card" key={service.title}>
                  <div className="service-top">
                    <span className="service-icon">
                      <Icon size={27} />
                    </span>
                    <span className="service-index">
                      0{index + 1}
                    </span>
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <a
                    href="#agendamento"
                    aria-label={`Consultar sobre ${service.title}`}
                  >
                    Saiba mais <ArrowRight size={16} />
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section difference-section">
        <div className="container difference-grid">
          <div>
            <span className="eyebrow">NOSSO COMPROMISSO</span>
            <h2>
              Mais atenção. Mais cuidado. <span>Mais confiança.</span>
            </h2>
            <p>
              Acreditamos que uma boa experiência começa antes mesmo da
              consulta: no acolhimento, na escuta e na clareza das informações.
            </p>
            <a href="#contato" className="button button-light">
              Fale conosco <ArrowRight size={17} />
            </a>
          </div>

          <div className="difference-points">
            <div>
              <Users size={25} />
              <span>
                <strong>Atendimento próximo</strong>
                <small>Atenção às necessidades de cada pessoa.</small>
              </span>
            </div>
            <div>
              <ShieldCheck size={25} />
              <span>
                <strong>Responsabilidade</strong>
                <small>Informação clara e cuidado consciente.</small>
              </span>
            </div>
            <div>
              <Heart size={25} />
              <span>
                <strong>Bem-estar</strong>
                <small>Uma experiência acolhedora e respeitosa.</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section team-section" id="equipe">
        <div className="container">
          <div className="section-heading team-heading">
            <div>
              <span className="eyebrow">NOSSA EQUIPE</span>
              <h2>
                Pessoas que cuidam de <span>pessoas.</span>
              </h2>
            </div>
            <p>
              Conheça a equipe apresentada nesta demonstração de experiência
              odontológica.
            </p>
          </div>

          <div className="team-grid">
            {team.map((professional) => (
              <article className="team-card" key={professional.name}>
                <div className="team-avatar">
                  <Users size={47} strokeWidth={1.2} />
                  <span>{professional.initials}</span>
                </div>
                <div className="team-info">
                  <span>PROFISSIONAL DEMONSTRATIVO</span>
                  <h3>{professional.name}</h3>
                  <p>{professional.cro}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="appointment-section" id="agendamento">
        <div className="container appointment-grid">
          <div className="appointment-content">
            <span className="appointment-kicker">
              <CalendarDays size={16} />
              AGENDAMENTO
            </span>

            <span className="eyebrow">UM CUIDADO ESPECIAL COM VOCÊ</span>

            <h2>
              Seu próximo sorriso começa com um <span>agendamento.</span>
            </h2>

            <p className="appointment-description">
              Escolha o profissional e o serviço desejado. Envie sua
              solicitação e dê o primeiro passo para cuidar da sua saúde bucal.
            </p>

            <div className="appointment-benefits">
              <div className="appointment-benefit">
                <span className="appointment-benefit-icon">
                  <Clock3 size={21} />
                </span>
                <span>
                  <strong>Escolha seu horário</strong>
                  <small>Indique a data e o horário de sua preferência.</small>
                </span>
              </div>

              <div className="appointment-benefit">
                <span className="appointment-benefit-icon">
                  <Users size={21} />
                </span>
                <span>
                  <strong>Selecione o profissional</strong>
                  <small>Consulte as opções disponíveis na demonstração.</small>
                </span>
              </div>

              <div className="appointment-benefit">
                <span className="appointment-benefit-icon">
                  <HeartPulse size={21} />
                </span>
                <span>
                  <strong>Atendimento com atenção</strong>
                  <small>Uma experiência pensada para o seu bem-estar.</small>
                </span>
              </div>
            </div>

            <p className="appointment-note">
              <ShieldCheck size={17} />
              Ambiente demonstrativo. Os dados enviados são utilizados
              exclusivamente para demonstrar o funcionamento do sistema.
            </p>
          </div>

          <div className="appointment-form-card">
            <div className="appointment-form-heading">
              <span className="appointment-form-icon">
                <CalendarDays size={22} />
              </span>
              <div>
                <span>COMECE POR AQUI</span>
                <h3>Solicite seu agendamento</h3>
                <p>Preencha os dados para enviar sua solicitação.</p>
              </div>
            </div>

            <Suspense
              fallback={
                <p className="appointment-loading">
                  Carregando formulário de agendamento...
                </p>
              }
            >
              <AppointmentForm />
            </Suspense>
          </div>
        </div>
      </section>

      <section className="contact-section" id="contato">
        <div className="container contact-grid">
          <div>
            <span className="eyebrow">FALE CONOSCO</span>

            <h2>
              Estamos aqui para <span>conversar.</span>
            </h2>

            <p>
              Envie sua mensagem pelo formulário. Nossa equipe
              demonstrativa receberá suas informações para contato.
            </p>

            <div className="contact-card">
              <div className="contact-card-icon">
                <HeartPulse size={27} />
              </div>

              <h3>{clinicName}</h3>
              <p>Saúde e estética bucal</p>

              <div className="clinic-public-details">
                {phone && (
                  <p>
                    <strong>Telefone:</strong>{" "}
                    {phoneDigits ? (
                      <a href={`tel:${phoneDigits}`}>{phone}</a>
                    ) : (
                      phone
                    )}
                  </p>
                )}

                {whatsapp && (
                  <p>
                    <strong>WhatsApp:</strong>{" "}
                    {whatsappDigits ? (
                      <a
                        href={`https://wa.me/${whatsappDigits}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {whatsapp}
                      </a>
                    ) : (
                      whatsapp
                    )}
                  </p>
                )}

                {email && (
                  <p>
                    <strong>E-mail:</strong>{" "}
                    <a href={`mailto:${email}`}>{email}</a>
                  </p>
                )}

                {address && (
                  <p>
                    <strong>Endereço:</strong> {address}
                  </p>
                )}

                <p>
                  <strong>Funcionamento:</strong> {workingDaysText}
                </p>

                <p>
                  <strong>Horário:</strong> {openingTime} às {closingTime}
                </p>
              </div>

              <span className="demo-label">
                Informações demonstrativas
              </span>
            </div>
          </div>

          <div className="contact-form-card">
            <h3>Envie sua mensagem</h3>

            <p className="contact-form-description">
              Preencha os campos abaixo.
            </p>

            <Suspense fallback={null}>
              <ContactFeedback searchParams={searchParams} />
            </Suspense>

            <form action={sendContactMessageAction} className="contact-form">
              <div className="contact-field">
                <label htmlFor="contact-name">Nome completo</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  minLength={2}
                  maxLength={120}
                  placeholder="Digite seu nome"
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">E-mail</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  maxLength={254}
                  placeholder="seu@email.com"
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-phone">Telefone</label>
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  maxLength={30}
                  placeholder="(00) 00000-0000"
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-subject">Assunto</label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  maxLength={120}
                  placeholder="Assunto da mensagem"
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-message">Mensagem</label>
                <textarea
                  id="contact-message"
                  name="message"
                  minLength={10}
                  maxLength={2000}
                  rows={5}
                  placeholder="Escreva sua mensagem..."
                  required
                />
              </div>

              <div className="contact-honeypot" aria-hidden="true">
                <label htmlFor="contact-website">
                  Não preencha este campo
                </label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <button type="submit" className="button button-primary">
                Enviar mensagem
                <ArrowRight size={17} />
              </button>
            </form>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-main">
          <a href="#inicio" className="brand footer-brand">
            <span className="brand-icon">
              <HeartPulse size={24} />
            </span>
            <span>
              <strong>{clinicName}</strong>
              <small>SAÚDE E ESTÉTICA BUCAL</small>
            </span>
          </a>
          <p>Cuidado, acolhimento e atenção em cada sorriso.</p>
          <a href="#inicio" className="back-top">
            Voltar ao topo ↑
          </a>
        </div>
        <div className="container footer-bottom">
          © 2026 {clinicName}. Projeto demonstrativo.
          <span>
            Desenvolvido por <strong>AW TECHNOLOGY</strong>
          </span>
        </div>
      </footer>
    </main>
  );
}

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ contato?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="overflow-hidden">
          <div className="container">
            <p>Carregando informações da clínica...</p>
          </div>
        </main>
      }
    >
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}
