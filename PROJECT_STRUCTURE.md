# Project Structure

```
tableau-replica/
│
├── apps/                           # Applications
│   ├── web/                        # Next.js Frontend (Port 3000)
│   │   ├── app/                    # App Router
│   │   │   ├── (auth)/            # Auth routes
│   │   │   ├── (dashboard)/       # Dashboard routes
│   │   │   ├── api/               # API routes (Next.js API)
│   │   │   ├── layout.tsx         # Root layout
│   │   │   └── page.tsx           # Home page
│   │   ├── components/            # React components
│   │   │   ├── ui/                # shadcn/ui components
│   │   │   ├── viz/               # Visualization components
│   │   │   ├── dashboard/         # Dashboard components
│   │   │   └── common/            # Shared components
│   │   ├── lib/                   # Client utilities
│   │   │   ├── api.ts             # API client
│   │   │   ├── auth.ts            # Auth helpers
│   │   │   └── utils.ts           # Utility functions
│   │   ├── hooks/                 # Custom React hooks
│   │   ├── stores/                # Zustand stores
│   │   ├── styles/                # Global styles
│   │   ├── public/                # Static assets
│   │   ├── next.config.js         # Next.js config
│   │   ├── tailwind.config.js     # Tailwind config
│   │   ├── tsconfig.json          # TypeScript config
│   │   ├── package.json           # Dependencies
│   │   └── .env.example           # Environment template
│   │
│   └── api/                        # NestJS Backend (Port 3002)
│       ├── src/
│       │   ├── modules/           # Feature modules
│       │   │   ├── auth/          # Authentication
│       │   │   ├── users/         # User management
│       │   │   ├── tenants/       # Multi-tenancy
│       │   │   ├── projects/      # Projects
│       │   │   ├── workbooks/     # Workbooks
│       │   │   ├── datasources/   # Data sources
│       │   │   ├── query/         # Query execution
│       │   │   ├── extracts/      # Extract engine
│       │   │   ├── jobs/          # Job queue
│       │   │   ├── permissions/   # RBAC & RLS
│       │   │   └── exports/       # Export service
│       │   ├── common/            # Shared code
│       │   │   ├── decorators/    # Custom decorators
│       │   │   ├── filters/       # Exception filters
│       │   │   ├── guards/        # Auth guards
│       │   │   ├── interceptors/  # Interceptors
│       │   │   ├── pipes/         # Validation pipes
│       │   │   └── utils/         # Utilities
│       │   ├── config/            # Configuration
│       │   ├── database/          # Database module
│       │   ├── cache/             # Redis cache
│       │   ├── storage/           # S3/MinIO storage
│       │   ├── queue/             # BullMQ queue
│       │   ├── main.ts            # Application entry
│       │   └── app.module.ts      # Root module
│       ├── prisma/                # Prisma ORM
│       │   ├── schema.prisma      # Database schema
│       │   ├── migrations/        # Migrations
│       │   └── seed.ts            # Seed data
│       ├── test/                  # E2E tests
│       ├── nest-cli.json          # NestJS CLI config
│       ├── tsconfig.json          # TypeScript config
│       ├── package.json           # Dependencies
│       └── .env.example           # Environment template
│
├── packages/                       # Shared Packages
│   ├── types/                     # Shared TypeScript types
│   │   ├── src/
│   │   │   ├── index.ts           # Core types (VizSpec, QueryPlan, ResultFrame)
│   │   │   ├── auth.ts            # Auth types
│   │   │   ├── permissions.ts     # Permission types
│   │   │   ├── content.ts         # Content types
│   │   │   └── jobs.ts            # Job types
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   ├── query-engine/              # Query Engine
│   │   ├── src/
│   │   │   ├── parser/            # VizSpec parser
│   │   │   ├── planner/           # Query planner
│   │   │   ├── executor/          # Query executor
│   │   │   ├── builders/          # SQL builders
│   │   │   └── index.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   ├── calc-engine/               # Calculation Engine
│   │   ├── src/
│   │   │   ├── parser/            # Formula parser
│   │   │   ├── compiler/          # Expression compiler
│   │   │   ├── functions/         # Built-in functions
│   │   │   ├── lod/               # LOD resolver
│   │   │   ├── table-calc/        # Table calculations
│   │   │   └── index.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   ├── extract-engine/            # Extract Engine (DuckDB)
│   │   ├── src/
│   │   │   ├── duckdb/            # DuckDB wrapper
│   │   │   ├── parquet/           # Parquet I/O
│   │   │   ├── partitioning/      # Partition management
│   │   │   ├── refresh/           # Refresh logic
│   │   │   └── index.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── ui/                        # Shared UI Components
│       ├── src/
│       │   ├── components/        # shadcn/ui components
│       │   ├── hooks/             # Shared hooks
│       │   ├── utils/             # UI utilities
│       │   └── index.ts
│       ├── tsconfig.json
│       └── package.json
│
├── docker/                         # Docker Configuration
│   ├── docker-compose.yml         # Development services
│   ├── Dockerfile.web             # Frontend Dockerfile
│   ├── Dockerfile.api             # Backend Dockerfile
│   └── Dockerfile.worker          # Worker Dockerfile
│
├── docs/                           # Documentation
│   ├── architecture/              # Architecture docs
│   │   ├── README.md              # Architecture overview
│   │   ├── query-engine.md        # Query engine design
│   │   ├── extract-engine.md      # Extract engine design
│   │   ├── security.md            # Security architecture
│   │   └── deployment.md          # Deployment guide
│   ├── api/                       # API documentation
│   │   ├── README.md              # API overview
│   │   ├── authentication.md      # Auth endpoints
│   │   ├── workbooks.md           # Workbook endpoints
│   │   └── query.md               # Query endpoints
│   └── user-guide/                # User documentation
│       ├── README.md              # User guide overview
│       ├── getting-started.md     # Getting started
│       ├── authoring.md           # Authoring guide
│       └── dashboards.md          # Dashboard guide
│
├── .github/                        # GitHub Configuration
│   └── workflows/                 # CI/CD workflows
│       ├── ci.yml                 # Continuous integration
│       ├── deploy-staging.yml     # Staging deployment
│       └── deploy-production.yml  # Production deployment
│
├── .gitignore                      # Git ignore rules
├── package.json                    # Root package.json (workspaces)
├── tsconfig.json                   # Root TypeScript config
├── README.md                       # Project README
├── IMPLEMENTATION_PLAN.md          # Implementation plan
├── QUICKSTART.md                   # Quick start guide
├── PROJECT_SUMMARY.md              # Project summary
├── CONTRIBUTING.md                 # Contribution guidelines
└── LICENSE                         # License file

```

## Key Directories Explained

### `/apps/web` - Next.js Frontend
The user-facing application built with Next.js 14, React, TypeScript, and Tailwind CSS.

**Key Features:**
- Server-side rendering (SSR) for initial page loads
- Client-side navigation for smooth UX
- Drag-drop visualization authoring
- Dashboard builder with actions
- Real-time collaboration features

**Tech Stack:**
- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS + shadcn/ui
- Zustand (state management)
- Vega-Lite (charts)
- MapLibre GL (maps)
- Monaco Editor (code editor)

### `/apps/api` - NestJS Backend
The backend API built with NestJS, providing RESTful endpoints and business logic.

**Key Features:**
- Modular architecture with feature modules
- JWT-based authentication
- RBAC and RLS enforcement
- Query execution and caching
- Extract refresh scheduling
- Job queue management

**Tech Stack:**
- NestJS
- Prisma ORM
- PostgreSQL
- Redis
- BullMQ
- Passport.js (auth)
- Class-validator (validation)

### `/packages/types` - Shared Types
TypeScript type definitions shared across frontend and backend.

**Contains:**
- VizSpec, QueryPlan, ResultFrame
- Auth and permission types
- Content management types
- Job and scheduling types

### `/packages/query-engine` - Query Engine
The core query execution engine that translates VizSpecs into queries.

**Responsibilities:**
- Parse VizSpec
- Generate QueryPlan
- Build SQL queries
- Execute queries
- Return ResultFrame

### `/packages/calc-engine` - Calculation Engine
Formula parser and evaluator for calculated fields.

**Responsibilities:**
- Parse formulas into AST
- Type checking
- Compile to SQL expressions
- LOD calculation resolution
- Table calculation execution

### `/packages/extract-engine` - Extract Engine
DuckDB-based columnar engine for extracts.

**Responsibilities:**
- Create extracts from live sources
- Store data in Parquet format
- Execute queries against extracts
- Incremental refresh logic
- Partition management

### `/packages/ui` - Shared UI Components
Reusable UI components based on shadcn/ui.

**Contains:**
- Button, Input, Select, etc.
- Data table components
- Chart components
- Dashboard components

### `/docker` - Docker Configuration
Docker Compose and Dockerfiles for containerization.

**Services:**
- PostgreSQL (metadata)
- Redis (cache & queue)
- MinIO (object storage)
- Web (frontend)
- API (backend)
- Workers (background jobs)

### `/docs` - Documentation
Comprehensive documentation for developers and users.

**Sections:**
- Architecture and design
- API reference
- User guides
- Deployment guides

## File Naming Conventions

### Frontend (Next.js)
- **Pages**: `page.tsx` (App Router)
- **Layouts**: `layout.tsx`
- **Components**: `PascalCase.tsx` (e.g., `DataTable.tsx`)
- **Hooks**: `use-*.ts` (e.g., `use-auth.ts`)
- **Utilities**: `camelCase.ts` (e.g., `formatDate.ts`)

### Backend (NestJS)
- **Controllers**: `*.controller.ts`
- **Services**: `*.service.ts`
- **Modules**: `*.module.ts`
- **DTOs**: `*.dto.ts`
- **Entities**: `*.entity.ts`
- **Guards**: `*.guard.ts`
- **Interceptors**: `*.interceptor.ts`

### Shared Packages
- **Types**: `*.ts` (e.g., `auth.ts`)
- **Classes**: `PascalCase.ts`
- **Functions**: `camelCase.ts`
- **Constants**: `UPPER_SNAKE_CASE.ts`

## Import Aliases

### Frontend (`apps/web`)
```typescript
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'
import { api } from '@/lib/api'
```

### Backend (`apps/api`)
```typescript
import { User } from '@/modules/users/entities/user.entity'
import { AuthGuard } from '@/common/guards/auth.guard'
import { PrismaService } from '@/database/prisma.service'
```

### Packages
```typescript
import { VizSpec, QueryPlan } from '@tableau-replica/types'
import { QueryEngine } from '@tableau-replica/query-engine'
import { CalcEngine } from '@tableau-replica/calc-engine'
```

## Development Workflow

1. **Feature Development**: Work in `/apps/web` or `/apps/api`
2. **Shared Logic**: Extract to `/packages` when needed
3. **Types First**: Define types in `/packages/types`
4. **Test**: Write tests alongside code
5. **Document**: Update docs in `/docs`

## Build Order

When building the project, follow this order:

1. **Packages**: Build shared packages first
   ```bash
   npm run build:packages
   ```

2. **Backend**: Build API
   ```bash
   npm run build:api
   ```

3. **Frontend**: Build web app
   ```bash
   npm run build:web
   ```

Or build everything:
```bash
npm run build
```

## Environment Variables

Each app has its own `.env` file:
- `/apps/web/.env` - Frontend config
- `/apps/api/.env` - Backend config

Templates are provided as `.env.example` files.

---

This structure provides:
- ✅ Clear separation of concerns
- ✅ Shared code reusability
- ✅ Independent scaling
- ✅ Easy testing
- ✅ Maintainable codebase
