# Tableau Replica - Implementation Plan

## Project Overview
Building a production-grade Tableau-like analytics platform with full feature parity covering authoring, server, governance, performance, and extensibility.

## Tech Stack Summary

### Frontend
- **Framework**: Next.js (React) + TypeScript
- **UI**: Tailwind CSS + shadcn/ui
- **State**: Zustand + Immer (undo/redo)
- **DnD**: dnd-kit
- **Charts**: Vega-Lite (default) + Custom Canvas/WebGL (PixiJS/regl for dense visualizations)
- **Maps**: MapLibre GL
- **Editor**: Monaco Editor
- **Data Transport**: Arrow Flight/Arrow IPC over HTTP (JSON streaming initially)

### Backend
- **API**: NestJS (Node.js) - service level architecture- **Query Engine**: 
  - Live queries: SQL pushdown to source DB
  - Extract queries: DuckDB (columnar engine)
- **In-memory**: Apache Arrow
- **Storage**: Parquet (extracts)
- **SQL Planner**: Custom planner generating SQL per connector + DuckDB SQL for extracts

### Data Stores
- **Primary DB**: PostgreSQL (metadata, permissions, versions, jobs)
- **Cache**: Redis (query cache, sessions, locks)
- **Object Store**: MinIO (dev) / S3 (prod) - extracts, thumbnails, exports

### Jobs & Scheduling
- **Queue**: BullMQ (Redis-backed)
- **Workers**: Node workers
- **Cron**: BullMQ scheduler initially, Temporal later
- **Rendering**: Playwright/Chromium (headless)

### Search & Catalog
- **Search**: PostgreSQL FTS (MVP), OpenSearch later
- **Lineage**: PostgreSQL tables, Neo4j optional later

### Auth & Security
- **Auth**: OIDC (Auth0/Keycloak) + SAML later
- **Authorization**: Casbin + ACL tables
- **RLS**: User attributes → SQL predicates

### Observability
- **Tracing/Metrics/Logs**: OpenTelemetry
- **Metrics**: Prometheus + Grafana
- **Logs**: Loki
- **Errors**: Sentry

### DevOps
- **Container**: Docker
- **Orchestration**: Docker Compose (MVP), Kubernetes later
- **CI/CD**: GitHub Actions
- **IaC**: Terraform

## Build Order (Recommended Packs)

### Phase 1: Foundation (Weeks 1-4)
**PACK-A: VizSpec + QueryPlan + ResultFrame Core**
- EP-03: Data Connectivity & Preparation
- EP-05: Semantic Layer (Fields, Calcs, LOD, Table Calcs, Dates, Geo)
- EP-06 (FT-06-01): Drag-drop Authoring Model
- EP-16: Performance (Caching, Streaming, Query Engine)

**Goals:**
- Establish core data model and query execution pipeline
- Implement VizSpec → QueryPlan → ResultFrame transformation
- Basic field metadata and calculated fields
- Query caching and streaming results

### Phase 2: Authoring Experience (Weeks 5-8)
**PACK-B: Authoring UX**
- EP-06: Complete Viz Authoring (Shelves/Marks/Show Me/Analytics)
- EP-20: UX Parity (Undo/Redo, Shortcuts, Explain, Help)
- EP-08: Filtering, Sorting, Grouping, Sets, Parameters

**Goals:**
- Full drag-drop authoring interface
- Chart type library (20+ chart types)
- Undo/redo command pattern
- Complete filtering and parameter system

### Phase 3: Dashboards & Interactivity (Weeks 9-12)
**PACK-C: Dashboards + Actions + Device Layouts**
- EP-09: Dashboards (Layout, Actions, Device Designer)
- EP-07: Interactivity (Select, Highlight, Drill, Explain, Tooltips)
- EP-10: Stories (Narrative)

**Goals:**
- Dashboard canvas with tiled/floating layouts
- Dashboard actions (filter, highlight, navigate, URL, set, parameter)
- Device-responsive layouts
- Story points and presentation mode

### Phase 4: Identity & Governance (Weeks 13-16)
**PACK-D: Publishing + Governance + Security**
- EP-01: Identity, Tenancy, Licensing, Navigation
- EP-11: Publishing, Sharing, Embedding, Subscriptions
- EP-13: Catalog, Lineage, Data Quality, Governance
- EP-14: Security (RLS, Policies, Exports, Secrets)

**Goals:**
- Multi-tenant architecture with RBAC
- Content publishing and permissions
- Row-level security (RLS)
- Data catalog and lineage tracking

### Phase 5: Extract Engine & Jobs (Weeks 17-20)
**PACK-E: Jobs (extract refresh, subscriptions, exports, alerts)**
- EP-04: Extracts, Hyper-like Engine, Refresh
- EP-15: Exporting, Printing, and Rendering
- EP-17: Jobs Platform
- EP-11-03: Subscriptions & Alerts

**Goals:**
- DuckDB-based extract engine
- Incremental refresh policies
- Job queue with retries and monitoring
- Scheduled subscriptions and data-driven alerts

### Phase 6: Extensibility & Admin (Weeks 21-24)
**PACK-F: Extensibility + Admin**
- EP-18: Admin & Site Settings
- EP-19: Extensibility (Extensions, REST API, Webhooks)
- EP-12: Collaboration (Comments, Annotations)
- EP-02: Content Model, Versioning, Packaging

**Goals:**
- REST API with OAuth/API keys
- Dashboard extensions framework
- Webhooks for events
- Content versioning and packaging

## Project Structure

```
tableau-replica/
├── apps/
│   ├── web/                    # Next.js frontend
│   │   ├── app/               # App router
│   │   ├── components/        # React components
│   │   ├── lib/              # Client utilities
│   │   └── public/           # Static assets
│   └── api/                   # NestJS backend
│       ├── src/
│       │   ├── modules/      # Feature modules
│       │   ├── common/       # Shared code
│       │   └── main.ts
│       └── prisma/           # Prisma schema
├── packages/
│   ├── query-engine/         # VizSpec → QueryPlan → ResultFrame
│   ├── calc-engine/          # Formula parser & evaluator
│   ├── extract-engine/       # DuckDB wrapper
│   ├── ui/                   # Shared UI components (shadcn/ui)
│   └── types/                # Shared TypeScript types
├── docker/
│   ├── docker-compose.yml
│   └── Dockerfile.*
├── .github/
│   └── workflows/
└── docs/
    ├── architecture/
    ├── api/
    └── user-guide/
```

## Key Technical Decisions

### 1. VizSpec Format
JSON-based specification describing:
- Data sources and connections
- Field metadata and calculations
- Shelf assignments (rows, columns, marks, filters, pages)
- Encodings (color, size, shape, label, tooltip)
- Chart type and formatting
- Dashboard layout and actions

### 2. Query Execution Pipeline
```
VizSpec → QueryPlanner → QueryPlan → Executor → ResultFrame → Renderer
```

- **QueryPlanner**: Analyzes VizSpec, resolves relationships, applies filters
- **QueryPlan**: SQL/DuckDB query + post-processing steps
- **Executor**: Runs query against live DB or extract
- **ResultFrame**: Apache Arrow format for efficient transfer
- **Renderer**: Vega-Lite spec or custom Canvas/WebGL

### 3. Caching Strategy
- **Query Cache**: Hash(VizSpec + params + user permissions) → ResultFrame
- **Metadata Cache**: Schema, distinct values, stats
- **Thumbnail Cache**: Pre-rendered view images
- **Invalidation**: On data refresh, permission change, or TTL

### 4. RLS Implementation
- User attributes stored in DB (dept, region, role, etc.)
- RLS rules compile to SQL predicates
- Applied at query generation time
- Enforced for live queries, extracts, and exports

### 5. Extract Engine (DuckDB)
- Parquet files partitioned by date/dimension
- Statistics for predicate pushdown
- Incremental refresh via merge/upsert
- Compression and encoding optimization

## Non-Functional Requirements

### Performance Targets
- Interaction p95: 120ms
- Filter change p95: 200ms
- Initial view p95: 900ms
- Max marks (default): 50,000
- Max extract size: 50GB
- Max export rows: 1,000,000

### Security
- Tenant isolation (schema-per-tenant or row-level)
- RBAC with fine-grained capabilities
- RLS enforcement at query level
- Audit logging for all actions
- Encryption at rest and in transit

### Accessibility
- Keyboard navigation
- Screen reader support
- High contrast mode
- Focus management

### Observability
- Distributed tracing (OpenTelemetry)
- Metrics (Prometheus)
- Structured logs (JSON)
- User action telemetry

## Definition of Done (Per Epic)

1. ✅ Unit tests for core logic (parser, planner, calcs, table calcs)
2. ✅ Golden/snapshot tests for VizSpec serialization
3. ✅ Integration tests for API endpoints
4. ✅ Load tests meeting performance targets
5. ✅ Security tests (RLS, export restrictions, tenant isolation)
6. ✅ Accessibility checks (keyboard, screen reader)
7. ✅ Telemetry instrumentation (trace ID through stack)
8. ✅ Documentation (API docs, user guide, architecture)

## Tableau-Specific Edge Cases

Critical behaviors to implement for true parity:
1. Filter order and context filter effects on LOD/table calcs
2. Discrete vs continuous axes behavior differences
3. Densification (domain padding) for dates and missing combinations
4. Show/hide missing values and special null handling per chart type
5. Totals/subtotals/grand totals with formatting and compute rules
6. Measure Names/Measure Values special fields
7. Dual-axis sync vs independent formatting differences
8. Sort stability with table calcs and partitioning
9. Mark labeling rules and overlap handling
10. Map layers, filled boundaries, and custom territories
11. Data blending aggregation rules and secondary source limitations
12. Extract vs live behavior differences and warnings
13. Permissions impact on caching and export rules
14. Workbook packaging/import remapping and credential policies

## Next Steps

1. **Initialize Project Structure**: Set up monorepo with Next.js + NestJS
2. **Database Setup**: PostgreSQL + Prisma schema for core entities
3. **Authentication Scaffold**: OIDC integration + session management
4. **Core Data Model**: VizSpec, QueryPlan, ResultFrame types
5. **First Connector**: CSV/JSON file connector
6. **Basic Viz**: Simple bar chart with drag-drop interface
7. **Query Engine**: VizSpec → SQL generation for simple aggregations

## Development Workflow

1. **Feature Branch**: Create branch from `main`
2. **Implementation**: Follow TDD where applicable
3. **Testing**: Unit + integration tests
4. **Code Review**: PR with design doc for complex features
5. **CI/CD**: Automated tests + linting
6. **Deployment**: Docker Compose for dev, K8s for prod

## Monitoring & Metrics

Key metrics to track:
- Query execution time (p50, p95, p99)
- Cache hit rate
- Extract refresh duration
- API response times
- Error rates by endpoint
- User action funnel (connect → author → publish → view)
- Resource utilization (CPU, memory, disk)

---

**Estimated Timeline**: 24 weeks for MVP with core parity
**Team Size**: 4-6 engineers (2 FE, 2 BE, 1 DevOps, 1 Data)
**Risk Areas**: 
- LOD calculation complexity
- Table calculation compute engine
- Extract engine performance at scale
- RLS enforcement correctness
- Dashboard action state management
