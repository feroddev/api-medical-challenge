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

### Opção 1: Desenvolvimento Local
- Node.js >= 18.x
- PostgreSQL >= 14.x
- npm ou yarn

### Opção 2: Docker (Recomendado)
- Docker >= 20.x
- Docker Compose >= 2.x

## 🔧 Instalação

### Opção 1: Usando Docker (Recomendado)

1. Clone o repositório:
```bash
git clone <repository-url>
cd api-medical-apoiment
```

2. Configure as variáveis de ambiente:
```bash
cp env.example .env
```

Edite o arquivo `.env` se necessário (os valores padrão já funcionam).

3. Inicie os containers:
```bash
# Modo desenvolvimento (com hot-reload)
npm run docker:dev

# Ou modo produção
npm run docker:build
npm run docker:up
```

Os containers serão criados automaticamente com:
- PostgreSQL na porta 5432
- API na porta 3000
- Migrações do Prisma executadas automaticamente

### Opção 2: Desenvolvimento Local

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

### Desenvolvimento Local
- `npm run dev` - Inicia o servidor em modo desenvolvimento
- `npm run build` - Compila o projeto TypeScript
- `npm start` - Inicia o servidor em modo produção
- `npm run prisma:generate` - Gera o cliente Prisma
- `npm run prisma:migrate` - Executa as migrações do banco
- `npm run prisma:studio` - Abre o Prisma Studio
- `npm run lint` - Executa o linter
- `npm run format` - Formata o código com Prettier

### Docker
- `npm run docker:build` - Constrói as imagens Docker
- `npm run docker:up` - Inicia os containers em modo produção
- `npm run docker:down` - Para e remove os containers
- `npm run docker:logs` - Visualiza os logs dos containers
- `npm run docker:dev` - Inicia em modo desenvolvimento (hot-reload)
- `npm run docker:dev:build` - Constrói as imagens para desenvolvimento
- `npm run docker:dev:down` - Para os containers de desenvolvimento

## 📝 Padrão de Commits

- `feat:` - Nova funcionalidade
- `fix:` - Correção de bug
- `refactor:` - Refatoração de código
- `docs:` - Documentação
- `chore:` - Tarefas de manutenção

## 📄 Licença

ISC

