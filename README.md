# e-vent | Plataforma Cristã de Eventos 🎟️

e-vent é uma plataforma de eventos e ingressos focada na comunidade cristã brasileira, oferecendo taxas transparentes e melhor experiência do usuário comparado às plataformas existentes.

## 🎯 Objetivos do Projeto

Criar uma alternativa aos aplicativos como Sympla, Eventbrite, TicketMais e Eventim, resolvendo problemas como:
- Problemas de usabilidade (favoritos que não funcionam, perda de login, busca ruim)
- Taxas altas de parcelamento e serviço
- Falta de foco na comunidade cristã/evangélica

## 👥 Público-Alvo

- Igrejas e comunidades cristãs
- Organizadores de eventos evangélicos
- Participantes da comunidade cristã que buscam eventos alinhados com seus valores

## 🏗️ Arquitetura Técnica

### Stack Tecnológico
- **Frontend**: Next.js 14 com React 18 e TypeScript
- **Backend**: Node.js com Express e TypeScript  
- **Banco de Dados**: PostgreSQL 16
- **Cache**: Redis 7
- **Estilização**: Tailwind CSS 3
- **Containerização**: Docker
- **Orquestração**: Kubernetes

### Estrutura do Monorepo

```
/
├── apps/
│   ├── web/          # Frontend (Next.js)
│   └── api/          # Backend (Node.js/Express)
├── packages/
│   └── shared-types/ # Tipos TypeScript compartilhados
├── infrastructure/
│   └── k8s/          # Manifestos Kubernetes
├── .github/
│   └── workflows/    # CI/CD com GitHub Actions
├── docker-compose.yml # Para desenvolvimento local
└── package.json      # Raiz do monorepo
```

## 🚀 Setup e Desenvolvimento

### Pré-requisitos
- Node.js >= 20.0.0
- npm >= 10.0.0
- Docker (opcional, para banco de dados local)

### Instalação

1. **Clone o repositório**:
```bash
git clone <repository-url>
cd event
```

2. **Instale as dependências**:
```bash
npm install
```

3. **Configure variáveis de ambiente**:
```bash
# Backend
cp apps/api/.env.example apps/api/.env
# Edite o arquivo .env com suas configurações
```

4. **Inicie o banco de dados (opcional - via Docker)**:
```bash
docker-compose up postgres redis -d
```

5. **Configure o banco de dados**:
```bash
# Executar migrations para criar as tabelas
cd apps/api
npm run migrate:up

# Ou use o script de setup automatizado
npm run setup:db
```

### Comandos de Desenvolvimento

#### Comandos Globais (raiz do monorepo)
```bash
# Desenvolvimento de todas as aplicações
npm run dev

# Build de todas as aplicações
npm run build

# Testes de todas as aplicações
npm run test

# Linting de todas as aplicações
npm run lint

# Type checking de todas as aplicações  
npm run type-check

# Limpar builds
npm run clean
```

#### Comandos Específicos por Aplicação
```bash
# Frontend (Web)
npm run dev:web          # Desenvolvimento
npm run build:web        # Build
npm run dev --workspace=apps/web    # Alternativo

# Backend (API)  
npm run dev:api          # Desenvolvimento
npm run build:api        # Build
npm run dev --workspace=apps/api    # Alternativo

# Shared Types
npm run build --workspace=packages/shared-types
```

### Desenvolvimento Local

1. **Inicie o backend**:
```bash
npm run dev:api
# API disponível em http://localhost:3001
```

2. **Inicie o frontend** (em outro terminal):
```bash
npm run dev:web  
# App disponível em http://localhost:3000
```

3. **URLs de desenvolvimento**:
- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- Health Check: http://localhost:3001/api/health
- Database Health Check: http://localhost:3001/api/health/db
- Database Metrics: http://localhost:3001/api/health/db/metrics
- Database Pool Health: http://localhost:3001/api/health/db/health

## 🗄️ Banco de Dados

### Migrations e Seeds

O projeto usa o `node-pg-migrate` para gerenciar o schema do banco de dados:

```bash
# Executar todas as migrations pendentes
npm run migrate:up

# Reverter a última migration
npm run migrate:down

# Criar nova migration
npm run migrate:create -- nome-da-migration

# Ver status das migrations
npm run migrate

# Setup completo do banco (recomendado para novos desenvolvedores)
npm run setup:db

# Criar usuário admin inicial (após migrations)
npm run seed:admin
```

### Estrutura de Tabelas

#### Tabela `users`
```sql
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email varchar(255) UNIQUE NOT NULL,
  name varchar(255) NOT NULL,
  phone varchar(20),
  user_type user_type_enum DEFAULT 'USUARIO' NOT NULL,
  created_at timestamp DEFAULT current_timestamp NOT NULL,
  updated_at timestamp DEFAULT current_timestamp NOT NULL
);

-- Enum de tipos de usuário
CREATE TYPE user_type_enum AS ENUM ('ADMIN', 'ORGANIZADOR', 'USUARIO');
```

#### Tipos de Usuário
- **ADMIN**: Administradores da plataforma (acesso total)
- **ORGANIZADOR**: Organizadores de eventos (criar/gerenciar eventos)
- **USUARIO**: Usuários finais (participar de eventos)

### Comandos Administrativos

#### Gerenciamento de Usuários Admin
```bash
# Criar usuário admin inicial
npm run seed:admin

# Script personalizado com credenciais específicas
ADMIN_EMAIL="admin@meudominio.com" ADMIN_PASSWORD="MinhaSenh@Admin123" npm run seed:admin
```

#### Credenciais do Admin Padrão
- **Email**: `admin@e-vent.com.br`
- **Senha**: `AdminPassword123!`
- **Tipo**: `ADMIN`

⚠️ **IMPORTANTE**: Altere a senha padrão após o primeiro login!

### Conexão do Banco

- **URL de conexão**: `postgresql://event_user:event_password@localhost:5432/event_platform`
- **Pool de conexões**: 20 conexões máximas
- **Health Check**: Endpoint `/api/health/db` para verificar status da conexão
- **Métricas do Pool**: Endpoint `/api/health/db/metrics` para monitoramento detalhado
- **Status de Saúde**: Endpoint `/api/health/db/health` com análise inteligente e recomendações
- **Graceful Shutdown**: Fechamento limpo da pool de conexões ao parar a aplicação

### Monitoramento e Métricas

#### Métricas Disponíveis
- **Conexões ativas**: Número total de conexões no pool
- **Conexões ociosas**: Conexões disponíveis para uso
- **Conexões em espera**: Requests aguardando conexão disponível
- **Uptime do pool**: Tempo desde inicialização
- **Contador de eventos**: Conexões criadas, destruídas, erros
- **String de conexão mascarada**: Para segurança

#### Status de Saúde Inteligente
O sistema analisa automaticamente as métricas e fornece:
- **Status**: `healthy`, `warning`, `critical`
- **Issues identificados**: Lista de problemas detectados
- **Recomendações**: Sugestões de melhorias baseadas nas métricas
- **Alertas automáticos**: Detecção de alta utilização, muitas conexões em espera, etc.

#### Testes de Rollback
- **Testes de migração**: Validação que migrations podem ser revertidas
- **Testes de integridade**: Verificação que rollbacks não corrompem dados
- **Testes de estado**: Confirmação que tracking de migrations funciona corretamente

## 📦 Docker & Deployment

### Desenvolvimento com Docker

#### Ambiente Completo de Desenvolvimento
```bash
# Subir todos os serviços (frontend, backend, banco, redis)
docker-compose up

# Executar em background
docker-compose up -d

# Ver logs em tempo real
docker-compose logs -f

# Parar todos os serviços
docker-compose down
```

#### Serviços Individuais
```bash
# Subir apenas dependências (banco, redis)
docker-compose up postgres redis -d

# Subir apenas o backend
docker-compose up api -d

# Subir apenas o frontend
docker-compose up web -d
```

#### Rebuild e Limpeza
```bash
# Rebuild containers (após mudanças no Dockerfile)
docker-compose up --build

# Limpar containers e volumes
docker-compose down -v

# Rebuild específico
docker-compose build api
docker-compose build web
```

### URLs de Desenvolvimento com Docker
- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- PostgreSQL: localhost:5432
- Redis: localhost:6379

### Ambiente de Produção
```bash
# Usar arquivo de produção
docker-compose -f docker-compose.prod.yml up -d

# Build de produção
docker-compose -f docker-compose.prod.yml up --build
```

### Build Manual das Imagens
```bash
# Build do frontend (desenvolvimento)
docker build -f apps/web/Dockerfile.dev -t event-web-dev .

# Build do backend (desenvolvimento) 
docker build -f apps/api/Dockerfile.dev -t event-api-dev .

# Build do frontend (produção)
docker build -f apps/web/Dockerfile -t event-web .

# Build do backend (produção)
docker build -f apps/api/Dockerfile -t event-api .
```

### Considerações de Segurança

#### ⚠️ Credenciais de Desenvolvimento

**IMPORTANTE**: As credenciais e configurações presentes nos arquivos `docker-compose.yml` e arquivos `.env.example` são **APENAS para desenvolvimento local**. 

**Implicações de Segurança:**
- **Senhas Padrão**: PostgreSQL e Redis usam credenciais padrão conhecidas
- **Sem Autenticação**: Alguns serviços podem estar configurados sem autenticação
- **Ports Expostos**: Todos os serviços estão expostos na rede local
- **Volumes Compartilhados**: Código fonte é montado diretamente no container

**Para Produção:**
- ✅ Use credenciais fortes e únicas
- ✅ Configure autenticação adequada
- ✅ Use HTTPS/TLS para todas as comunicações
- ✅ Limite exposição de portas apenas ao necessário
- ✅ Use secrets management (Kubernetes secrets, Docker secrets, etc.)
- ✅ Configure firewalls e network policies adequadas

#### Health Checks

Os Dockerfiles incluem health checks configurados:
- **API**: Verifica endpoint `/api/health` na porta 3001
- **Web**: Verifica conexão na porta 3000
- **Configuração**: 30s intervalo, 10s timeout, 3 tentativas

### Troubleshooting Docker

#### Problemas Comuns
```bash
# Verificar status dos containers
docker-compose ps

# Ver logs de um serviço específico
docker-compose logs api
docker-compose logs web

# Reiniciar um serviço específico
docker-compose restart api

# Acessar shell de um container
docker-compose exec api sh
docker-compose exec web sh
```

#### Problemas de Volumes/Hot Reload
```bash
# Se hot reload não funcionar, verificar volumes
docker-compose config

# Rebuild completo com cache limpo
docker-compose build --no-cache
```

#### Reset Completo
```bash
# Parar tudo e limpar completamente
docker-compose down -v --remove-orphans
docker system prune -f
docker-compose up --build
```

## 📚 Documentação para Usuários

### **🚀 [Guias de Uso das Funcionalidades](docs/user-guides/)**
Instruções detalhadas para usar todas as funcionalidades implementadas:
- **[📖 Índice Completo](docs/user-guides/README.md)** - Visão geral de todos os guias
- **[⚡ Guia de Início Rápido](docs/user-guides/quick-start.md)** - Como começar a usar a plataforma

### **✅ Funcionalidades com Guias Disponíveis**
- **[📱 Scanner QR Code](docs/user-guides/epic-3/3.2-scanner-qr-code.md)** - Como fazer check-in com celular
- 🚧 *Mais guias sendo criados conforme funcionalidades são implementadas*

### **👥 Para Quem São os Guias**
- **Organizadores**: Pastores, líderes, coordenadores de eventos
- **Participantes**: Membros da igreja, usuários finais
- **Administradores**: Gestores da plataforma

---

## 🧪 Testes e Qualidade

### Executar Testes
```bash
# Todos os testes
npm run test

# Testes específicos
npm run test --workspace=apps/api
npm run test --workspace=apps/web
```

### Linting e Formatação
```bash
# Linting
npm run lint

# Type checking
npm run type-check
```

## 📁 Estrutura de Desenvolvimento

### Frontend (apps/web)
- **Framework**: Next.js 14 com App Router
- **Estilização**: Tailwind CSS 3
- **Tipos**: TypeScript + tipos compartilhados
- **Build**: Vite via Next.js

### Backend (apps/api)
- **Framework**: Express.js
- **Tipos**: TypeScript + tipos compartilhados  
- **Logging**: Winston
- **Segurança**: Helmet + CORS
- **Validação**: Joi

### Código Compartilhado (packages/shared-types)
- Tipos TypeScript compartilhados entre frontend e backend
- Interfaces da API, modelos de dados, enums

## 🔧 Configuração de IDE

### VS Code (Recomendado)
Extensões sugeridas:
- TypeScript and JavaScript Language Features
- ESLint
- Prettier
- Tailwind CSS IntelliSense

### Configurações de Workspace
O projeto inclui configurações do ESLint e TypeScript otimizadas para desenvolvimento em monorepo.

## 🚀 Status de Desenvolvimento

### ✅ Funcionalidades Implementadas

#### 1. Sistema de Perfis de Usuário (Story 4.1)
- **Tipos de Usuário**: Segregação por perfis (ADMIN, ORGANIZADOR, USUARIO)
- **Database Structure**: Enum PostgreSQL + campo user_type + índice
- **Modelo Atualizado**: Interface User com suporte a userType
- **Seeds**: Script para criação de usuário admin inicial
- **Testes**: Cobertura completa da funcionalidade de perfis
- **Migration Segura**: Compatibilidade com dados existentes

**Tipos de Perfil:**
- `ADMIN` - Administradores da plataforma (acesso total)
- `ORGANIZADOR` - Organizadores de eventos (criar/gerenciar eventos)  
- `USUARIO` - Usuários finais (participar de eventos)

**Comandos de gerenciamento:**
```bash
# Criar usuário admin padrão
npm run seed:admin

# Com credenciais personalizadas
ADMIN_EMAIL="admin@exemplo.com" ADMIN_PASSWORD="MinhaSenh@123" npm run seed:admin
```

#### 2. Sistema de Autenticação Completo (Story 1.4)
- **Registro de Usuário**: Sistema completo de criação de conta com email e senha
- **Login de Usuário**: Autenticação JWT com validação
- **Segurança de Senhas**: Hash bcrypt com requisitos de senha forte
- **Validação**: Validação client-side e server-side completa
- **Interface Frontend**: Formulários React com feedback visual e validação

**Endpoints da API:**
- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Autenticar usuário
- `GET /api/auth/profile` - Obter perfil do usuário autenticado

**Exemplo de uso:**

*Registro:*
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@exemplo.com",
    "password": "MinhaSenh@123",
    "name": "João Silva",
    "phone": "11999999999"
  }'
```

*Login:*
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@exemplo.com",
    "password": "MinhaSenh@123"
  }'
```

*Perfil (com token):*
```bash
curl -X GET http://localhost:3001/api/auth/profile \
  -H "Authorization: Bearer <jwt-token>"
```

#### 2. Infraestrutura Técnica (Stories 1.1-1.3)
- **Configuração do Monorepo**: Estrutura TypeScript com Next.js frontend e Node.js backend
- **Banco de Dados**: PostgreSQL com sistema de migrations (node-pg-migrate)
- **Conteinerização**: Setup completo Docker para desenvolvimento e produção
- **Testes**: Suite Jest com testes unitários e de integração

### 🏗️ Como Executar a Aplicação

#### Início Rápido
```bash
# 1. Clonar e configurar
git clone <repository-url>
cd event
npm install

# 2. Iniciar banco de dados
docker-compose up -d postgres

# 3. Executar migrations
cd apps/api
npm run migrate:up

# 4. Iniciar API (terminal 1)
cd apps/api
npm run dev

# 5. Iniciar Frontend (terminal 2)
cd apps/web
npm run dev
```

#### URLs de Acesso
- **Frontend**: http://localhost:3000
- **API**: http://localhost:3001
- **Banco**: localhost:5433

#### Teste a Aplicação
1. Acesse http://localhost:3000
2. Clique em "Criar conta gratuita"
3. Preencha o formulário de registro
4. Faça login com suas credenciais
5. Explore o dashboard

### 📋 Próximos Passos

1. ✅ Configuração inicial do monorepo
2. ✅ Conteinerização para desenvolvimento local  
3. ✅ Configuração do banco de dados e schema do usuário
4. ✅ Sistema de autenticação (login/registro)
5. ✅ Sistema de perfis de usuário (ADMIN/ORGANIZADOR/USUARIO)
6. 🔄 Gestão de eventos e ingressos
7. 🔄 Sistema de pagamentos
8. 🔄 Dashboard de organizadores
9. 🔄 App mobile (React Native)

## 📄 Licença

Este projeto está licenciado sob a Licença Apache 2.0 - veja o arquivo [LICENSE](LICENSE) para detalhes.

---

**Desenvolvido com ❤️ para a comunidade cristã brasileira**