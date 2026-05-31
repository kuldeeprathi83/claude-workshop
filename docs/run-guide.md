# Run Guide — Claude-Workshop Building Permit Portal

## Prerequisites

| Tool | Version | Install |
|---|---|---|
| .NET SDK | 8.0+ | https://dotnet.microsoft.com |
| Node.js | 20+ | https://nodejs.org |
| Docker Desktop | Latest | https://docker.com |
| Supabase CLI | Latest | `npm i -g supabase` |
| NX CLI | Latest | `npm i -g nx` |

---

## 1. First-Time Setup

```bash
# Clone and enter project
cd C:\Users\kuldeep\ClaudeMaster

# Copy environment variables
cp .env.example .env
# Edit .env — fill in SUPABASE_ANON_KEY, SUPABASE_SERVICE_KEY, SUPABASE_DB_URL
```

---

## 2. Start Local Supabase

```bash
supabase start
# Note the output: API URL, anon key, service key — copy to .env

supabase db reset
# Applies schema (data/schema/) and seed (data/seed/)
```

---

## 3. Start All Services (Docker)

```bash
cd infra
docker-compose up --build

# Scale permit-service for load balancing:
docker-compose up --scale permit-service=3
```

Services running after this:
| Service | URL |
|---|---|
| Portal Web | http://localhost:80 |
| API Gateway | http://localhost:8080 |
| Supabase Studio | http://localhost:54323 |
| MCP Server | http://localhost:3100 |

---

## 4. Frontend Dev Server (hot reload)

```bash
npx nx serve portal-web
# Opens http://localhost:4200
```

---

## 5. Run Individual .NET Service

```bash
cd services/permit-service
dotnet run
# Swagger: http://localhost:8081/swagger
```

---

## 6. MCP Server (standalone)

```bash
cd mcp/mcp-server
npm install
npm run dev
```

---

## 7. Running Tests

### All .NET services
```bash
dotnet test claude-workshop.sln
```

### Single service
```bash
cd services/permit-service
dotnet test --filter "Category=Unit"
dotnet test --filter "Category=Integration"
```

### Frontend
```bash
npx nx test portal-web
npx nx test portal-web --watch
```

### E2E
```bash
npx nx e2e portal-web-e2e
```

### Load Test
```bash
k6 run docs/test-report/load-test.js
```

---

## 8. Adding a New State Tenant

1. Insert row into `tenants` table with new `state_code` and `state_name`
2. Configure theme/logo in the `config` JSONB column
3. Create first ADMIN user for that state via Supabase Auth
4. RLS policies automatically scope all data — no code changes required
