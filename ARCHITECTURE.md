# AI Builder Platform — Architecture Document

## System Overview

The AI-Driven Builder Platform is a hybrid, multi-surface software creation operating system. It combines prompt-based AI generation, cloud workspace orchestration, live preview, deployment automation, and a desktop local runtime node.

## Design Principles

1. **Prompt-first, not code-first**: Users describe intent in natural language
2. **Multi-model orchestration**: No single AI provider dependency
3. **Hybrid execution**: Cloud + local desktop runtime
4. **Cross-device continuity**: Web, mobile, and desktop share one workspace
5. **Progressive complexity**: Simple for beginners, deep control for experts

## System Layers

### Client Surfaces

#### Web App (`apps/web`)
- Next.js 14 App Router
- Primary workspace for prompt input, project management, preview, deployment
- Dark-mode-first UI with Tailwind CSS
- Zustand state management

#### Desktop Runtime Node (`apps/desktop`)
- Tauri (Rust core + Vite/React frontend)
- NOT a web wrapper — acts as a Local Execution Node
- Local filesystem access, process spawning, isolated runtime
- Bidirectional sync with cloud workspace via WebSocket
- Mobile app can monitor/control via cloud bridge

#### Mobile App (`apps/mobile`)
- React Native / Expo (scaffold ready)
- Remote controller for desktop runtime
- Quick project previews and status monitoring

### Backend Services (`services/api`)

- Fastify + TypeScript
- Stateless, horizontally scalable
- Prisma ORM with PostgreSQL
- Redis for sessions, caching, job queues
- WebSocket for real-time events

### Core Packages

#### AI Core (`packages/ai-core`)
- **Provider Bridge**: Normalizes API key, OAuth, session auth across all providers
- **Model Router**: Task-type-aware routing with fallback chains
- **AI Brain**: Unified generation interface with RAG context injection
- **Prompt Builder**: Natural language → blueprint → task graph → scaffolded files

#### Workspace (`packages/workspace`)
- Project CRUD with optimistic locking
- File versioning with checksums
- Workspace memory (prompts, decisions, logs)

#### RAG (`packages/rag`)
- Document ingestion and chunking
- Embedding abstraction
- Vector store adapters (pgvector, Qdrant, Pinecone, Weaviate)
- Context packaging for AI Brain

#### Agents (`packages/agents`)
- DAG-based task execution
- Specialized agents: Planner, Coder, UI Designer, Debugger, Reviewer, Deployer
- Retry logic and dependency handling

#### Deploy (`packages/deploy`)
- GitHub bridge
- Multi-target adapters (Vercel, Netlify, Firebase, Supabase, Docker, custom)
- Deployment runs and logs

#### Desktop Bridge (`packages/desktop-bridge`)
- Node registration and heartbeat
- Command relay (mobile → cloud → desktop)
- Sync state management

## Data Flow

### User Prompts → Project Generation

```
User Input (Web)
  → Prompt Builder
    → AI Brain (task: planning)
      → Model Router → Best Provider
        → RAG Context Packager
          → Generation
    → Blueprint Validation (Zod)
  → Agent Orchestrator
    → Task Graph Execution
      → Coder Agent → AI Brain (task: code_generation)
    → Workspace Manager
      → File Storage
  → Preview Engine
    → Live Preview URL
```

### Desktop Runtime Flow

```
Desktop App Starts
  → Register Node (API)
  → WebSocket Connection
  → Sync Project Files (delta)
  → Local Preview Server
    → localhost:PORT
  → Mobile/Web Query Status
    → Cloud API → Desktop Node
      → Command Execution
        → Status Update (WebSocket)
```

## Security

- API keys encrypted at rest
- JWT sessions with refresh tokens
- RBAC (owner/admin/editor/viewer)
- Desktop runtime isolation via OS process restrictions
- Local secrets stored in OS keychain

## Scalability

- Backend is stateless — can be deployed as multiple containers
- Redis for distributed sessions and job queues
- PostgreSQL with connection pooling
- Vector stores are external services (Qdrant, Pinecone, etc.)
- File storage abstracted for S3-compatible backends

## Technology Choices

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Web Frontend | Next.js 14 | App Router, SSR, API routes |
| Desktop | Tauri | Rust performance, small bundle, native APIs |
| Backend | Fastify | Performance, TypeScript-first, plugin ecosystem |
| ORM | Prisma | Type-safe queries, migrations, excellent DX |
| Database | PostgreSQL + pgvector | Relational + vector in one |
| Cache/Queue | Redis | Sessions, caching, BullMQ jobs |
| Vector Store | Qdrant (default) | Open source, fast, good Rust integration |
| Monorepo | pnpm + Turborepo | Fast, disk efficient, great caching |
| Styling | Tailwind CSS | Utility-first, dark mode, design system |
| State | Zustand | Lightweight, TypeScript-friendly |
