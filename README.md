# API Medical Appointment

API para agendamento de consultas médicas desenvolvida com TypeScript, Fastify, Prisma e PostgreSQL.

## ⚡ Início Rápido

### Desenvolvimento Local (Recomendado)

```bash
# 1. Clone o repositório
git clone <repository-url>
cd api-medical-apoiment

# 2. Instale as dependências
npm install

# 3. Configure o PostgreSQL e verifique o arquivo .env
cat .env

# 4. Configure o banco de dados
npm run prisma:generate
npm run prisma:migrate

# 5. Execute a aplicação
npm run dev
```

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

### Desenvolvimento Local

- Node.js >= 18.x
- PostgreSQL >= 14.x
- npm ou yarn

### Docker (Produção)

- Docker >= 20.x
- Docker Compose >= 2.x

## ⚙️ Variáveis de Ambiente

O projeto utiliza um arquivo `.env` para configuração. Um arquivo `.env` de exemplo já está incluído no repositório.

**Variáveis obrigatórias:**

- `DATABASE_URL` - URL de conexão com o PostgreSQL (formato: `postgresql://user:password@host:port/database?schema=public`)

**Variáveis opcionais (com valores padrão):**

- `PORT` - Porta do servidor (padrão: `3000`)
- `HOST` - Host do servidor (padrão: `0.0.0.0`)
- `NODE_ENV` - Ambiente de execução (padrão: `development`)

**Variáveis para Docker:**

- `POSTGRES_USER` - Usuário do PostgreSQL (padrão: `medical_user`)
- `POSTGRES_PASSWORD` - Senha do PostgreSQL (padrão: `medical_password`)
- `POSTGRES_DB` - Nome do banco de dados (padrão: `medical_appointment`)
- `POSTGRES_PORT` - Porta do PostgreSQL (padrão: `5432`)
- `APP_PORT` - Porta da aplicação (padrão: `3000`)

**Variáveis opcionais para Mailtrap:**

- `MAILTRAP_API_TOKEN` - Token da API do Mailtrap (para envio de emails em desenvolvimento/produção)
- `MAILTRAP_INBOX_ID` - ID do inbox do Mailtrap (opcional, usado apenas em modo sandbox)
- `MAILTRAP_SENDER_EMAIL` - Email do remetente (obrigatório se `MAILTRAP_API_TOKEN` estiver configurado)
- `MAILTRAP_SENDER_NAME` - Nome do remetente (padrão: `Sistema de Agendamento Médico`)

> **Nota:** O arquivo `.env` já está criado com valores padrão que funcionam para desenvolvimento local e Docker. Você pode modificá-lo conforme necessário.

## 🔧 Instalação e Configuração

### Desenvolvimento Local

Esta é a forma recomendada para desenvolvimento, permitindo hot-reload e melhor experiência de desenvolvimento.

#### Passo 1: Clone o repositório

```bash
git clone <repository-url>
cd api-medical-apoiment
```

#### Passo 2: Instale as dependências

```bash
npm install
```

#### Passo 3: Configure o PostgreSQL

Certifique-se de que o PostgreSQL está instalado e rodando localmente. Crie o banco de dados:

```bash
# Conecte-se ao PostgreSQL
psql -U postgres

# Crie o banco de dados e usuário
CREATE DATABASE medical_appointment;
CREATE USER medical_user WITH PASSWORD 'medical_password';
GRANT ALL PRIVILEGES ON DATABASE medical_appointment TO medical_user;
\q
```

#### Passo 4: Configure as variáveis de ambiente

O arquivo `.env` já está criado. Verifique se a `DATABASE_URL` está correta para seu ambiente local:

```bash
# Verificar o arquivo .env
cat .env
```

**Importante:** A `DATABASE_URL` deve apontar para `localhost` quando executando localmente:

```
DATABASE_URL=postgresql://medical_user:medical_password@localhost:5432/medical_appointment?schema=public
```

#### Passo 5: Configure o banco de dados

```bash
# Gerar o cliente Prisma
npm run prisma:generate

# Executar as migrações
npm run prisma:migrate

# (Opcional) Popular o banco com dados de exemplo
npm run prisma:seed
```

#### Passo 6: Execute a aplicação

**Modo Desenvolvimento:**

```bash
npm run dev
```

O servidor iniciará em modo watch, recarregando automaticamente quando você fizer alterações no código.

**Modo Produção:**

```bash
# Compilar o projeto
npm run build

# Iniciar o servidor
npm start
```

#### Passo 7: Verificar se está funcionando

Após iniciar o servidor, acesse:

- **Health Check**: http://localhost:3000/health
- **Swagger UI**: http://localhost:3000/docs
- **Scalar API Reference**: http://localhost:3000/api-reference

### Docker (Produção)

Esta opção é recomendada apenas para ambientes de produção ou quando você não possui PostgreSQL instalado localmente.

#### Passo 1: Clone o repositório

```bash
git clone <repository-url>
cd api-medical-apoiment
```

#### Passo 2: Configure as variáveis de ambiente

O arquivo `.env` já está criado com valores padrão. Se necessário, você pode editá-lo:

```bash
# O arquivo .env já existe, mas você pode verificar/editá-lo
cat .env
```

**Variáveis de ambiente disponíveis:**

- `POSTGRES_USER`: Usuário do PostgreSQL (padrão: `medical_user`)
- `POSTGRES_PASSWORD`: Senha do PostgreSQL (padrão: `medical_password`)
- `POSTGRES_DB`: Nome do banco de dados (padrão: `medical_appointment`)
- `POSTGRES_PORT`: Porta do PostgreSQL (padrão: `5432`)
- `APP_PORT`: Porta da aplicação (padrão: `3000`)
- `PORT`: Porta do servidor (padrão: `3000`)
- `HOST`: Host do servidor (padrão: `0.0.0.0`)
- `NODE_ENV`: Ambiente de execução (padrão: `production`)
- `DATABASE_URL`: URL de conexão com o PostgreSQL (configurada automaticamente no Docker)
- `MAILTRAP_API_TOKEN`: Token da API do Mailtrap (opcional)
- `MAILTRAP_INBOX_ID`: ID do inbox do Mailtrap (opcional)

#### Passo 3: Inicie os containers

```bash
# Construir as imagens
npm run docker:build

# Iniciar os containers
npm run docker:up

# Visualizar logs
npm run docker:logs
```

#### Passo 4: Verificar se está funcionando

Após iniciar os containers, aguarde alguns segundos para o banco de dados estar pronto e as migrações serem executadas. Em seguida, acesse:

- **Health Check**: http://localhost:3000/health
- **Swagger UI**: http://localhost:3000/docs
- **Scalar API Reference**: http://localhost:3000/api-reference

**Comandos úteis:**

```bash
# Parar os containers
npm run docker:down

# Ver logs em tempo real
npm run docker:logs
```

## 🏃 Executando a Aplicação

### Desenvolvimento Local

```bash
npm run dev
```

O servidor iniciará na porta 3000 (ou na porta configurada em `PORT` no arquivo `.env`) com hot-reload habilitado.

### Produção Local

```bash
npm run build
npm start
```

### Docker (Produção)

```bash
npm run docker:build
npm run docker:up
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

- `npm run dev` - Inicia o servidor em modo desenvolvimento com hot-reload
- `npm run build` - Compila o projeto TypeScript para JavaScript
- `npm start` - Inicia o servidor em modo produção (requer build prévio)
- `npm run prisma:generate` - Gera o cliente Prisma baseado no schema
- `npm run prisma:migrate` - Executa as migrações do banco de dados
- `npm run prisma:studio` - Abre o Prisma Studio (interface gráfica para o banco)
- `npm run prisma:seed` - Popula o banco de dados com dados de exemplo
- `npm run lint` - Executa o linter para verificar problemas no código
- `npm run format` - Formata o código com Prettier
- `npm test` - Executa os testes
- `npm run test:ui` - Executa os testes com interface gráfica
- `npm run test:run` - Executa os testes uma vez (sem watch mode)

### Docker (Produção)

- `npm run docker:build` - Constrói as imagens Docker para produção
- `npm run docker:up` - Inicia os containers em modo produção
- `npm run docker:down` - Para e remove os containers
- `npm run docker:logs` - Visualiza os logs dos containers em tempo real
- `npm run docker:test` - Testa se os containers estão funcionando corretamente

## 🔍 Troubleshooting

### Problemas Comuns

**Erro ao conectar ao banco de dados:**

- Verifique se o PostgreSQL está rodando
- Confirme se as credenciais no arquivo `.env` estão corretas
- No Docker, aguarde alguns segundos para o banco estar pronto (verifique os logs)

**Porta já em uso:**

- Altere a porta no arquivo `.env` (`PORT` ou `APP_PORT`)
- Verifique se há outro processo usando a porta: `lsof -i :3000` (Linux/Mac) ou `netstat -ano | findstr :3000` (Windows)

**Erro nas migrações do Prisma:**

- Execute `npm run prisma:generate` antes de rodar as migrações
- Verifique se o banco de dados existe e está acessível
- No Docker, certifique-se de que o container do PostgreSQL está saudável

## 🚀 Melhorias Futuras

Conforme a aplicação crescer e escalar, algumas melhorias importantes estão planejadas para aumentar a robustez, segurança e manutenibilidade do sistema. Entre elas, destacam-se a implementação de um container de injeção de dependências (como TSyringe ou Awilix) para facilitar o gerenciamento de dependências e testes, logging estruturado com bibliotecas como Pino para melhor rastreabilidade de eventos e erros, expansão da cobertura de testes com testes de integração abrangentes, rate limiting para proteção contra abuso da API, autenticação e autorização baseadas em JWT com controle de acesso por roles, implementação de cache com Redis para otimizar consultas frequentes ao banco de dados, e processamento assíncrono de emails através de filas (Bull/BullMQ) para melhorar a performance e confiabilidade do sistema. Essas melhorias serão implementadas gradualmente conforme a necessidade do negócio e o crescimento da aplicação.

## 📝 Padrão de Commits

- `feat:` - Nova funcionalidade
- `fix:` - Correção de bug
- `refactor:` - Refatoração de código
- `docs:` - Documentação
- `chore:` - Tarefas de manutenção
