# AI-Driven Builder Platform

A production-grade, AI-native, prompt-first software creation system. Build websites, web apps, mobile apps, SaaS dashboards, and software systems using natural language prompts.

## Architecture

- **Web App**: Next.js 14 + React + Tailwind CSS + Zustand
- **Desktop Runtime**: Tauri (Rust + Vite/React) — local execution node
- **Backend API**: Fastify + TypeScript + Prisma + PostgreSQL + Redis
- **AI Core**: Multi-provider bridge (Claude, GPT, Gemini, Groq, DeepSeek) with task-type routing
- **RAG Engine**: Vector store abstraction (pgvector, Qdrant, Pinecone, Weaviate)
- **Agents**: Multi-agent orchestrator with DAG execution
- **Monorepo**: pnpm + Turborepo

## Project Structure

```
ai-builder-platform/
├── apps/
│   ├── web/              # Next.js web application
│   ├── desktop/          # Tauri desktop runtime node
│   └── mobile/           # (React Native/Expo — scaffold ready)
├── services/
│   └── api/              # Fastify backend API
├── packages/
│   ├── shared-types/     # Universal TypeScript types
│   ├── ai-core/          # AI Brain, Router, Provider Bridge, Prompt Builder
│   ├── workspace/        # Project & File Manager
│   ├── rag/              # RAG Engine (ingestion, retrieval, embeddings)
│   ├── agents/           # Multi-Agent Orchestrator
│   ├── deploy/           # Deployment Orchestrator
│   ├── marketplace/      # Domain + Hosting Marketplace
│   ├── collaboration/    # Team Collaboration & RBAC
│   ├── auth/             # Auth & Identity
│   ├── billing/          # Billing & Quotas
│   ├── jobs/             # Background Jobs Engine
│   ├── desktop-bridge/   # Desktop Runtime API Bridge
│   ├── storage-adapters/ # External Storage (Google Drive, Dropbox, OneDrive)
│   ├── analytics/        # Analytics & Admin
│   └── ui/               # Shared UI tokens
└── tooling/
    ├── eslint-config/
    ├── typescript-config/
    └── tailwind-config/
```

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+
- Docker & Docker Compose
- Rust (for desktop app)

### 1. Clone & Install

```bash
git clone <repo>
cd ai-builder-platform
pnpm install
```

### 2. Start Infrastructure

```bash
docker-compose up -d
```

This starts PostgreSQL (with pgvector), Redis, and Qdrant.

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env with your API keys and secrets
```

### 4. Database Setup

```bash
cd services/api
pnpm db:generate
pnpm db:push
```

### 5. Run Development

```bash
# From root — starts all services
pnpm dev
```

Or individually:

```bash
# Terminal 1: Backend
cd services/api
pnpm dev

# Terminal 2: Web App
cd apps/web
pnpm dev

# Terminal 3: Desktop (optional)
cd apps/desktop
pnpm tauri:dev
```

## API Endpoints

| Route | Description |
|-------|-------------|
| `POST /auth/register` | User registration |
| `POST /auth/login` | User login |
| `GET /auth/me` | Current user |
| `GET /ai/connections` | List AI provider connections |
| `POST /ai/connections` | Connect AI provider |
| `POST /ai/generate` | Unified AI generation |
| `POST /builder/blueprint` | Generate project blueprint |
| `GET /workspace/projects` | List projects |
| `POST /workspace/projects` | Create project |
| `GET /workspace/projects/:id/files` | List project files |
| `POST /workspace/projects/:id/files` | Save file |
| `POST /preview/start` | Start preview session |
| `POST /deploy/configs` | Create deployment config |
| `POST /deploy/:id/trigger` | Trigger deployment |
| `GET /desktop/nodes` | List desktop nodes |
| `POST /desktop/nodes/:id/command` | Send command to desktop |
| `POST /jobs/enqueue` | Enqueue background job |

## AI Provider Setup

Connect providers in the web app UI or via API:

- **Anthropic/Claude**: API key from [console.anthropic.com](https://console.anthropic.com)
- **OpenAI/GPT**: API key from [platform.openai.com](https://platform.openai.com)
- **Google/Gemini**: API key from [makersuite.google.com](https://makersuite.google.com)
- **Groq**: API key from [console.groq.com](https://console.groq.com)
- **DeepSeek**: API key from [platform.deepseek.com](https://platform.deepseek.com)

## Desktop Runtime

The desktop app is a **Local Execution Node** built with Tauri. It:

- Syncs project files from cloud workspace
- Runs local preview servers
- Executes builds locally
- Hosts projects in a private local runtime
- Can be controlled remotely from the mobile/web app

### Build Desktop App

```bash
cd apps/desktop
pnpm tauri:build
```

## Deployment Targets

- Vercel
- Netlify
- Firebase
- Supabase
- Docker
- Custom VPS
- Desktop Local (via desktop runtime)

## Roadmap

### MVP (Completed)
- [x] Auth & user identity
- [x] AI Connection Hub (5 providers)
- [x] AI Brain with task-type routing
- [x] Prompt Builder Pipeline
- [x] Workspace & File Manager
- [x] Live Preview
- [x] Deployment Orchestrator scaffold
- [x] Desktop Runtime Node scaffold
- [x] RAG Engine scaffold
- [x] Multi-Agent Orchestrator scaffold

### v1
- [ ] Full provider OAuth flows
- [ ] Background jobs with BullMQ
- [ ] Domain + Hosting Marketplace APIs
- [ ] Team collaboration (invites, comments)
- [ ] Billing & subscription integration
- [ ] Analytics dashboard

### v2
- [ ] Mobile app (Expo)
- [ ] Advanced agent workflows
- [ ] Plugin ecosystem
- [ ] Template marketplace
- [ ] Real-time collaboration

## License

MIT
# aiplatform
