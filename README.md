# Tableau Replica

A production-grade analytics platform with Tableau-like feature parity, built with modern web technologies.

## 🚀 Features

- **Full Authoring Experience**: Drag-drop interface for building visualizations
- **20+ Chart Types**: Bar, line, scatter, maps, heatmaps, and more
- **Advanced Analytics**: LOD calculations, table calculations, forecasting
- **Interactive Dashboards**: Actions, filters, parameters, device layouts
- **Extract Engine**: DuckDB-powered columnar engine for fast queries
- **Enterprise Security**: Multi-tenancy, RBAC, RLS, audit logging
- **Extensibility**: REST API, webhooks, dashboard extensions

## 📋 Tech Stack

### Frontend
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- Zustand + Immer (state management)
- Vega-Lite + Canvas/WebGL (charts)
- MapLibre GL (maps)
- Monaco Editor (code editor)

### Backend
- NestJS (Node.js framework)
- PostgreSQL (metadata, permissions)
- Redis (caching, job queue)
- DuckDB (extract engine)
- Apache Arrow (data transport)
- MinIO/S3 (object storage)

### Infrastructure
- Docker + Docker Compose
- BullMQ (job queue)
- Playwright (headless rendering)
- OpenTelemetry (observability)

## 🏗️ Project Structure

```
tableau-replica/
├── apps/
│   ├── web/          # Next.js frontend
│   └── api/          # NestJS backend
├── packages/
│   ├── query-engine/ # VizSpec → QueryPlan → ResultFrame
│   ├── calc-engine/  # Formula parser & evaluator
│   ├── extract-engine/ # DuckDB wrapper
│   ├── ui/           # Shared UI components
│   └── types/        # Shared TypeScript types
├── docker/           # Docker Compose configuration
└── docs/             # Documentation
```

## 🛠️ Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd tableau-replica
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

4. Start infrastructure services:
```bash
npm run docker:up
```

5. Run database migrations:
```bash
npm run prisma:migrate
```

6. Start development servers:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3003
- Backend API: http://localhost:3002
- Prisma Studio: http://localhost:5555 (run `npm run prisma:studio`)

## 📚 Documentation

- [Implementation Plan](./IMPLEMENTATION_PLAN.md)
- [Architecture Overview](./docs/architecture/README.md)
- [API Documentation](./docs/api/README.md)
- [User Guide](./docs/user-guide/README.md)

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests for specific workspace
npm test --workspace=@tableau-replica/query-engine
```

## 🚢 Deployment

### Docker Compose (Development)

```bash
docker-compose -f docker/docker-compose.yml up -d
```

### Kubernetes (Production)

See [deployment documentation](./docs/deployment/kubernetes.md) for details.

## 📈 Performance Targets

- Interaction p95: < 120ms
- Filter change p95: < 200ms
- Initial view load p95: < 900ms
- Max marks (default): 50,000
- Max extract size: 50GB

## 🔒 Security

- Multi-tenant isolation
- Role-based access control (RBAC)
- Row-level security (RLS)
- Encryption at rest and in transit
- Comprehensive audit logging

## 🤝 Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development guidelines.

## 📄 License

[License Type] - See [LICENSE](./LICENSE) for details.

## 🗺️ Roadmap

See [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) for the complete development roadmap.

### Phase 1: Foundation (Weeks 1-4)
- ✅ Project setup
- ⏳ Core data model (VizSpec, QueryPlan, ResultFrame)
- ⏳ Basic connectors (CSV, JSON, PostgreSQL)
- ⏳ Query engine foundation

### Phase 2: Authoring (Weeks 5-8)
- ⏳ Drag-drop interface
- ⏳ Chart library (20+ types)
- ⏳ Calculated fields
- ⏳ Filters and parameters

### Phase 3: Dashboards (Weeks 9-12)
- ⏳ Dashboard canvas
- ⏳ Actions and interactivity
- ⏳ Device layouts
- ⏳ Stories

### Phase 4: Governance (Weeks 13-16)
- ⏳ Multi-tenancy
- ⏳ RBAC and RLS
- ⏳ Data catalog
- ⏳ Publishing workflow

### Phase 5: Extract Engine (Weeks 17-20)
- ⏳ DuckDB integration
- ⏳ Extract refresh jobs
- ⏳ Subscriptions and alerts
- ⏳ Export functionality

### Phase 6: Extensibility (Weeks 21-24)
- ⏳ REST API
- ⏳ Dashboard extensions
- ⏳ Webhooks
- ⏳ Admin console

## 📞 Support

For questions and support, please open an issue on GitHub.
