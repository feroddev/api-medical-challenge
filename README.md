# API Medical Appointment

API para agendamento de consultas médicas desenvolvida com TypeScript, Fastify, Prisma e PostgreSQL.

## 🚀 Tecnologias

- **TypeScript** - Linguagem de programação
- **Node.js** - Runtime JavaScript
- **Fastify** - Framework web rápido e eficiente
- **Prisma** - ORM moderno para TypeScript
- **PostgreSQL** - Banco de dados relacional
- **Zod** - Validação de schemas
- **Mailtrap** - Serviço de email para desenvolvimento
- **Swagger** - Documentação da API
- **Scalar API Reference** - Interface moderna para documentação

## 📋 Pré-requisitos

- Node.js >= 18.x
- PostgreSQL >= 14.x
- npm ou yarn

## 🔧 Instalação

1. Clone o repositório:
```bash
git clone <repository-url>
cd api-medical-apoiment
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp env.example .env
```

Edite o arquivo `.env` com suas configurações:
- `DATABASE_URL`: URL de conexão com o PostgreSQL
- `PORT`: Porta do servidor (padrão: 3000)
- `HOST`: Host do servidor (padrão: 0.0.0.0)
- `MAILTRAP_API_TOKEN`: Token da API do Mailtrap
- `MAILTRAP_INBOX_ID`: ID do inbox do Mailtrap

4. Configure o banco de dados:
```bash
# Gerar o cliente Prisma
npm run prisma:generate

# Executar as migrações
npm run prisma:migrate
```

## 🏃 Executando

### Desenvolvimento
```bash
npm run dev
```

### Produção
```bash
npm run build
npm start
```

## 📚 Documentação da API

Após iniciar o servidor, acesse:

- **Swagger UI**: http://localhost:3000/docs
- **Scalar API Reference**: http://localhost:3000/api-reference
- **Health Check**: http://localhost:3000/health

## 🗂️ Estrutura do Projeto

```
src/
├── config/          # Configurações (database, etc)
├── types/           # Tipos e enums TypeScript
├── domain/          # Lógica de negócio
│   ├── entities/    # Entidades do domínio
│   └── use-cases/   # Casos de uso
├── infrastructure/  # Camada de infraestrutura
│   ├── repositories/ # Repositórios Prisma
│   └── services/     # Serviços externos (email, etc)
├── presentation/    # Camada de apresentação
│   ├── controllers/ # Controllers
│   ├── routes/      # Rotas
│   └── schemas/     # Schemas Zod para validação
└── server.ts        # Arquivo principal do servidor
```

## 📊 Modelo de Dados

### Entidades

- **Patient** (Paciente): nome completo, email (único), telefone
- **Doctor** (Médico): nome, especialidade, valor da consulta
- **Schedule** (Agenda): médico, dias da semana (inicial e final), horários (início e fim)
- **Appointment** (Agendamento): paciente, médico, data/hora, status

### Status de Agendamento

- `AGENDADO` - Consulta agendada
- `EM_CONSULTA` - Consulta em andamento
- `FINALIZADO` - Consulta finalizada
- `CANCELADO` - Consulta cancelada

## 🧪 Scripts Disponíveis

- `npm run dev` - Inicia o servidor em modo desenvolvimento
- `npm run build` - Compila o projeto TypeScript
- `npm start` - Inicia o servidor em modo produção
- `npm run prisma:generate` - Gera o cliente Prisma
- `npm run prisma:migrate` - Executa as migrações do banco
- `npm run prisma:studio` - Abre o Prisma Studio
- `npm run lint` - Executa o linter
- `npm run format` - Formata o código com Prettier

## 📝 Padrão de Commits

- `feat:` - Nova funcionalidade
- `fix:` - Correção de bug
- `refactor:` - Refatoração de código
- `docs:` - Documentação
- `chore:` - Tarefas de manutenção

## 📄 Licença

ISC

