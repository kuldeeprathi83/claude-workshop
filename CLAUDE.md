# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Project: Claude-Workshop — Building Permit Portal (SaaS)

A multi-tenant, state-government-grade SaaS portal for Building Permit applications. Applicants submit permits; reviewers process them. Designed to be reusable across any Indian state government deployment.

---

## Architecture Overview

### Monorepo Structure (NX Workspace)

```
claude-workshop/
├── CLAUDE.md
├── nx.json
├── package.json
│
├── apps/
│   ├── portal-web/          # React (NX) — Applicant & Reviewer web portal
│   └── portal-mobile/       # React Native (NX) — Mobile-compatible PWA
│
├── services/
│   ├── api-gateway/         # .NET Core API Gateway — auth, routing, load balancing
│   ├── permit-service/      # .NET Core — permit CRUD, workflow state machine
│   ├── user-service/        # .NET Core — applicant/reviewer identity & roles
│   ├── notification-service/# .NET Core — email/SMS notifications (gov templates)
│   └── document-service/    # .NET Core — document upload/verification
│
├── mcp/
│   └── mcp-server/          # All MCP tools in one service/folder
│       ├── tools/           # Individual MCP tool definitions
│       ├── index.ts         # MCP server entry point
│       └── README.md
│
├── data/
│   ├── schema/              # Supabase SQL schema migrations
│   ├── seed/                # Seed data for dev/test
│   └── rls/                 # Row Level Security policies per tenant (state)
│
├── docs/
│   ├── use-cases/           # All documented use cases
│   ├── run-guide.md         # How to run each service
│   └── test-report/         # Auto-generated test reports
│
└── infra/
    ├── docker-compose.yml   # Local full-stack orchestration
    ├── nginx/               # Load balancer config
    └── supabase/            # Supabase local config
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (NX monorepo), TypeScript, Tailwind CSS |
| Mobile | PWA / React Native Web (NX) |
| Backend | .NET Core 8 Web API (per microservice) |
| Database | Supabase (PostgreSQL + RLS + Auth + Storage) |
| MCP Server | Node.js / TypeScript (FastMCP or MCP SDK) |
| Load Balancer | NGINX (local), Azure Load Balancer (prod) |
| Auth | Supabase Auth (JWT) + role-based (applicant/reviewer/admin) |
| Testing | xUnit (.NET), Vitest (React), k6 (load testing) |
| CI | GitHub Actions |

---

## Service Responsibilities

### `api-gateway`
- Central entry point for all frontend requests
- JWT validation, rate limiting, request routing to downstream services
- NGINX sits in front for load balancing across instances

### `permit-service`
- Core business logic: submit, update, approve, reject, escalate permits
- Workflow state machine: `DRAFT → SUBMITTED → UNDER_REVIEW → APPROVED | REJECTED`
- Multi-tenant scoped by `state_code` column

### `user-service`
- Roles: `APPLICANT`, `REVIEWER`, `SUPERVISOR`, `ADMIN`
- Syncs with Supabase Auth; manages profile and department assignment

### `notification-service`
- Triggers on permit state changes
- Templates follow Indian government communication guidelines (formal, bilingual-ready)

### `document-service`
- Upload to Supabase Storage
- Document type validation (site plan, NOC, ownership proof, etc.)

### `mcp/mcp-server`
- All MCP tools live here as a single service
- Tools expose: permit lookup, user lookup, document fetch, workflow trigger
- Used by Claude to assist reviewers and automate checks

---

## Data Schema (Supabase)

Key tables in `data/schema/`:

- `tenants` — one row per state deployment (`state_code`, `state_name`, config)
- `users` — linked to Supabase Auth, scoped by `tenant_id`
- `permits` — core permit record with `status`, `applicant_id`, `reviewer_id`, `tenant_id`
- `documents` — linked to permits, Supabase Storage URLs
- `audit_logs` — immutable log of all state transitions (governance requirement)
- `notifications` — outbound notification queue

RLS policies in `data/rls/` ensure row-level tenant isolation.

---

## Style & Governance Rules

- UI follows **Indian Government portal conventions**: formal language, structured forms, high-contrast accessibility (WCAG 2.1 AA)
- All user-facing text must support localization (i18n keys, not hardcoded strings)
- Every permit action is audit-logged — no silent mutations
- Multi-tenant by design: `tenant_id` / `state_code` on every query
- No PII logged in application logs

---

## Commands

### Run Everything Locally
```bash
docker-compose up          # Starts all services + Supabase + NGINX
```

### Frontend (NX)
```bash
npx nx serve portal-web           # Dev server on :4200
npx nx build portal-web           # Production build
npx nx test portal-web            # Vitest unit tests
npx nx test portal-web --watch    # Watch mode
```

### Backend (.NET per service)
```bash
cd services/permit-service
dotnet run                        # Dev server
dotnet test                       # xUnit tests
dotnet test --filter "Category=Unit"
dotnet test --filter "Category=Integration"
```

### MCP Server
```bash
cd mcp/mcp-server
npm install
npm run dev                       # Development mode
npm run build && npm start        # Production
```

### Database (Supabase)
```bash
supabase start                    # Local Supabase stack
supabase db reset                 # Apply schema + seed
supabase db diff                  # Preview migration diff
supabase migration new <name>     # New migration file
```

### Load Testing
```bash
k6 run docs/test-report/load-test.js
```

---

## Testing Strategy

| Layer | Tool | Location |
|---|---|---|
| .NET unit tests | xUnit | `services/*/Tests/Unit/` |
| .NET integration | xUnit + Testcontainers | `services/*/Tests/Integration/` |
| React unit | Vitest + Testing Library | `apps/*/src/**/*.test.tsx` |
| E2E | Playwright | `apps/portal-web/e2e/` |
| Load | k6 | `docs/test-report/` |

Run all tests:
```bash
npx nx run-many --target=test --all     # All NX projects
dotnet test claude-workshop.sln         # All .NET services
```

Test reports auto-generated to `docs/test-report/`.

---

## Load Balancing

NGINX config in `infra/nginx/` distributes across multiple instances of each .NET service. Each service is stateless — session state held in Supabase or distributed cache (Redis, optional).

Scale a service:
```bash
docker-compose up --scale permit-service=3
```

---

## Multi-Tenant SaaS Notes

- New state onboarded by inserting a row in `tenants` + configuring RLS
- All API requests carry `X-Tenant-ID` header (set by gateway from JWT claims)
- Frontend theme/logo configurable per tenant via `tenants.config` JSONB column
- Supabase Storage buckets namespaced by `tenant_id`

---

## Skills & MCP Integration

- MCP tools defined in `mcp/mcp-server/tools/` — one file per tool
- Claude uses MCP to: fetch permit status, trigger review actions, validate documents
- Skills map: `permit-review`, `applicant-lookup`, `document-verify`, `audit-trail`

---

## Recommended Run Order (First Time)

1. `supabase start` — local DB
2. `supabase db reset` — schema + seed
3. `docker-compose up` — all backend services + NGINX
4. `npx nx serve portal-web` — frontend dev server
5. `cd mcp/mcp-server && npm run dev` — MCP server

See `docs/run-guide.md` for detailed per-service run documentation.
