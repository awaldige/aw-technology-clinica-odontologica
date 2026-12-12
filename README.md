# 🦷 Sistema de Gestão para Clínica Odontológica

**Projeto desenvolvido por AW TECHNOLOGY**

Uma plataforma web demonstrativa para gerenciamento de clínica odontológica, desenvolvida com foco em organização administrativa, controle de pacientes e praticidade na gestão das atividades da clínica.

O projeto apresenta uma solução moderna, responsiva e intuitiva, reunindo funcionalidades administrativas em uma única plataforma.

> **Importante:** Este é um projeto demonstrativo de portfólio. Os dados, pacientes, profissionais, agendamentos e demais informações apresentados são fictícios. A plataforma não realiza atendimento odontológico real.

---

## 🌐 Demonstração

- **Aplicação:** https://aw-technology-clinica-odontologica.vercel.app/
- **Painel administrativo:** `/admin/login`
- **Repositório:** https://github.com/awaldige/aw-technology-clinica-odontologica

---

## ✨ Funcionalidades

- Painel administrativo.
- Gerenciamento de pacientes.
- Organização de informações cadastrais.
- Controle de agendamentos.
- Gestão de mensagens de contato.
- Atualização de status de registros.
- Interface responsiva.
- Autenticação e proteção de áreas administrativas.

*As funcionalidades disponíveis podem variar conforme a versão publicada da aplicação.*

---

## 🛠️ Tecnologias utilizadas

- **Next.js** — framework para desenvolvimento web.
- **React** — construção da interface.
- **TypeScript** — tipagem estática.
- **Prisma ORM** — comunicação com o banco de dados.
- **PostgreSQL** — banco de dados relacional.
- **Cloudinary** — gerenciamento de imagens.
- **Tailwind CSS** — estilização da interface.
- **Vercel** — hospedagem e publicação.

---

## 📸 Telas do sistema

As imagens abaixo podem ser adicionadas ao repositório para apresentar visualmente as principais áreas da plataforma.

Sugestão de organização:

```text
public/
└── images/
    ├── tela-inicial.png
    ├── login-admin.png
    ├── painel-admin.png
    ├── pacientes.png
    └── agendamentos.png
```

Exemplo para inserir uma captura de tela:

```md
### Painel administrativo

![Painel administrativo](public/images/painel-admin.png)
```

---

## 🚀 Executando o projeto localmente

### 1. Clonar o repositório

```bash
git clone https://github.com/awaldige/aw-technology-clinica-odontologica.git
```

### 2. Acessar a pasta

```bash
cd aw-technology-clinica-odontologica
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Configurar as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto e configure as variáveis necessárias, conforme a configuração do ambiente:

```env
DATABASE_URL="sua_url_do_postgresql"
```

Configure também os demais segredos e serviços exigidos pela aplicação. Não publique credenciais reais no repositório.

### 5. Preparar o banco de dados

Execute os comandos de migração e geração do Prisma conforme os scripts e a configuração do projeto.

```bash
npx prisma generate
npx prisma migrate deploy
```

### 6. Iniciar o ambiente de desenvolvimento

```bash
npm run dev
```

Acesse:

```text
http://localhost:3000
```

---

## 🔐 Acesso demonstrativo

O projeto disponibiliza uma conta de demonstração para visualização do painel administrativo.

As credenciais devem ser utilizadas exclusivamente no ambiente demonstrativo publicado, conforme as permissões configuradas para essa conta.

---

## 🎯 Objetivo do projeto

Este projeto foi desenvolvido para demonstrar conhecimentos em desenvolvimento Full Stack, incluindo:

- Construção de aplicações web modernas.
- Desenvolvimento de interfaces responsivas.
- Integração com banco de dados.
- Modelagem e gerenciamento de dados.
- Implementação de autenticação.
- Organização de funcionalidades administrativas.
- Publicação e disponibilização de aplicações web.

---

## 👨‍💻 Desenvolvido por

**AW TECHNOLOGY**

Desenvolvimento de soluções digitais, sistemas web personalizados, plataformas de gestão e automação de processos.

- **Portfólio:** https://andre-waldige.vercel.app/
- **Instagram:** https://www.instagram.com/awtechnologybr/
- **GitHub:** https://github.com/awaldige

---

© 2026 AW TECHNOLOGY. Todos os direitos reservados.
