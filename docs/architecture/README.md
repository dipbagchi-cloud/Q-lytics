# Tableau Replica - Architecture Overview

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Browser    │  │  Mobile App  │  │  Embed SDK   │          │
│  │  (Next.js)   │  │  (React      │  │  (iframe)    │          │
│  │              │  │   Native)    │  │              │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway / CDN                           │
│              (Load Balancing, Rate Limiting, WAF)                │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Application Layer (NestJS)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │    Auth      │  │   Content    │  │    Query     │          │
│  │   Service    │  │   Service    │  │   Service    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Extract    │  │     Job      │  │   Export     │          │
│  │   Service    │  │   Service    │  │   Service    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Query Engine Layer                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   VizSpec    │  │  QueryPlan   │  │ ResultFrame  │          │
│  │   Parser     │  │   Generator  │  │   Builder    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Calc Engine │  │  Table Calc  │  │     LOD      │          │
│  │   (Formula)  │  │    Engine    │  │   Resolver   │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Data Access Layer                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   DuckDB     │  │  Connector   │  │    Cache     │          │
│  │  (Extracts)  │  │   Manager    │  │   Manager    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Storage & Data Layer                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  PostgreSQL  │  │    Redis     │  │  MinIO/S3    │          │
│  │  (Metadata)  │  │   (Cache)    │  │  (Objects)   │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Source     │  │   Source     │  │   Source     │          │
│  │  Database 1  │  │  Database 2  │  │  Database N  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Background Workers Layer                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Extract    │  │ Subscription │  │    Alert     │          │
│  │   Refresh    │  │    Worker    │  │   Worker     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Export     │  │  Thumbnail   │  │   Cleanup    │          │
│  │   Worker     │  │    Worker    │  │   Worker     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. VizSpec → QueryPlan → ResultFrame Pipeline

This is the heart of the visualization engine:

#### VizSpec (Visualization Specification)
- **Purpose**: Declarative JSON specification of what to visualize
- **Contains**: 
  - Data source references
  - Field assignments to shelves (rows, columns, marks, filters)
  - Encodings (color, size, shape, label, tooltip)
  - Chart type and formatting
  - Dashboard layout and actions
- **Example**:
```json
{
  "id": "viz-123",
  "type": "worksheet",
  "dataSource": "ds-456",
  "shelves": {
    "rows": [{"field": "Category", "aggregation": "none"}],
    "columns": [{"field": "Sales", "aggregation": "sum"}],
    "marks": {
      "color": [{"field": "Region"}]
    }
  },
  "chartType": "bar"
}
```

#### QueryPlan (Execution Plan)
- **Purpose**: Translates VizSpec into executable query
- **Process**:
  1. Parse VizSpec and resolve field references
  2. Apply filters and context filters
  3. Resolve relationships/joins
  4. Generate SQL (for live) or DuckDB query (for extracts)
  5. Plan post-processing (table calcs, LOD, blending)
- **Output**: SQL + post-processing steps + cache key

#### ResultFrame (Data Result)
- **Purpose**: Standardized data container
- **Format**: Apache Arrow (columnar, efficient transfer)
- **Contains**:
  - Column metadata (name, type, role, aggregation)
  - Data rows
  - Execution metadata (time, cache hit, warnings)
  - Pagination info

### 2. Extract Engine (DuckDB)

#### Why DuckDB?
- Columnar storage (fast aggregations)
- Excellent Parquet support
- In-process (no separate server)
- SQL-compatible
- Great for OLAP workloads

#### Extract Workflow
1. **Creation**:
   - User creates extract from live connection
   - System generates QueryPlan for full data pull
   - Data written to Parquet files (partitioned)
   - Statistics collected for query optimization

2. **Storage**:
   - Parquet files stored in MinIO/S3
   - Partitioned by date/dimension for pruning
   - Compressed (Snappy/Zstd)
   - Statistics table for predicate pushdown

3. **Querying**:
   - DuckDB reads Parquet directly from S3
   - Predicate pushdown to skip partitions
   - Columnar scans for aggregations
   - Results returned as Arrow

4. **Refresh**:
   - Full: Replace all data
   - Incremental: Merge new/updated rows
   - Scheduled via BullMQ
   - Retries with exponential backoff

### 3. Calculated Fields Engine

#### Formula Language
- Tableau-like syntax: `SUM([Sales]) / SUM([Quantity])`
- Functions: String, Math, Date, Logical, Aggregate
- Type checking at parse time
- Row-level vs aggregate semantics enforced

#### Compilation
1. **Parse**: Formula → AST (Abstract Syntax Tree)
2. **Type Check**: Validate types and aggregation levels
3. **Optimize**: Constant folding, common subexpression elimination
4. **Compile**: 
   - SQL expression (for pushdown)
   - JavaScript function (for client-side fallback)

#### LOD (Level of Detail) Calculations
- `FIXED [Dimension] : AGG([Measure])` - Ignore all filters
- `INCLUDE [Dimension] : AGG([Measure])` - Add dimension to grouping
- `EXCLUDE [Dimension] : AGG([Measure])` - Remove dimension from grouping

**Implementation**: Generate subquery with appropriate GROUP BY

#### Table Calculations
- Running total, moving average, rank, percent of total, etc.
- Compute using: Table, Down, Across, Specific Dimensions
- **Implementation**: Post-query processing with windowing

### 4. Multi-Tenancy & Security

#### Tenant Isolation
- **Schema-per-tenant** (PostgreSQL schemas)
- **Row-level isolation** (tenantId in all queries)
- **Object storage isolation** (S3 prefixes)

#### RBAC (Role-Based Access Control)
- Roles: System Admin, Site Admin, Creator, Explorer, Viewer
- Capabilities: View, Edit, Download, Publish, etc.
- Permissions: Project → Workbook → View hierarchy
- Effective permissions: Resolve user + group permissions

#### RLS (Row-Level Security)
- User attributes: dept, region, role, etc.
- RLS rules: `WHERE region = {{user.region}}`
- Applied at query generation time
- Enforced for live, extracts, and exports

### 5. Caching Strategy

#### Multi-Level Cache

1. **Query Result Cache** (Redis)
   - Key: Hash(VizSpec + params + user permissions)
   - Value: ResultFrame (compressed)
   - TTL: Configurable per data source
   - Invalidation: On data refresh or permission change

2. **Metadata Cache** (Redis)
   - Schema information
   - Distinct values for filters
   - Field statistics
   - TTL: Longer (hours to days)

3. **Thumbnail Cache** (S3)
   - Pre-rendered view images
   - Regenerated on content change
   - CDN-friendly

4. **Browser Cache**
   - Static assets (JS, CSS, images)
   - Aggressive caching with versioning

### 6. Job Queue & Workers

#### BullMQ Architecture
- **Queue**: Redis-backed job queue
- **Workers**: Separate Node processes
- **Features**:
  - Priority queues
  - Delayed jobs (scheduling)
  - Retries with backoff
  - Rate limiting
  - Progress tracking

#### Job Types
1. **Extract Refresh**: Pull data from source → Parquet
2. **Subscription**: Render view → Email PDF/image
3. **Alert Evaluation**: Query data → Check threshold → Notify
4. **Export**: Render view → Generate file → Upload to S3
5. **Thumbnail**: Headless render → Capture screenshot → Upload
6. **Cleanup**: Delete expired tokens, old logs, temp files

### 7. Dashboard Actions

#### Action Types
1. **Filter**: Selection in source → Filter target sheets
2. **Highlight**: Selection in source → Highlight in target
3. **Navigate**: Click → Go to another sheet/dashboard
4. **URL**: Click → Open URL with parameters
5. **Set**: Selection → Update set membership
6. **Parameter**: Selection → Update parameter value

#### Implementation
- Actions defined in dashboard spec
- Triggered by user interaction (select, hover, menu)
- State managed in Zustand store
- Propagated to affected sheets
- Queries re-executed with new filters/parameters

## Data Flow Examples

### Example 1: Simple Bar Chart

1. **User Action**: Drag `Category` to Rows, `Sales` to Columns
2. **VizSpec Generated**:
```json
{
  "shelves": {
    "rows": [{"field": "Category"}],
    "columns": [{"field": "Sales", "aggregation": "sum"}]
  },
  "chartType": "bar"
}
```
3. **QueryPlan Generated**:
```sql
SELECT Category, SUM(Sales) as Sales
FROM products
GROUP BY Category
ORDER BY Category
```
4. **Query Executed**: Against live DB or extract
5. **ResultFrame Returned**: Arrow format with 2 columns
6. **Vega-Lite Spec Generated**: Bar chart specification
7. **Chart Rendered**: In browser

### Example 2: Dashboard with Filter Action

1. **Dashboard Layout**: Map (source) + Bar Chart (target)
2. **Action Defined**: Filter action from Map to Bar Chart
3. **User Clicks**: State on map
4. **Action Triggered**:
   - Selection captured: `{State: "California"}`
   - Filter applied to Bar Chart: `WHERE State = 'California'`
   - Bar Chart query re-executed
   - Bar Chart re-rendered

### Example 3: LOD Calculation

1. **Calculated Field**: `{FIXED [Customer] : SUM([Sales])}`
2. **Meaning**: Total sales per customer, ignoring all filters
3. **QueryPlan**:
```sql
SELECT 
  Category,
  AVG(customer_sales) as avg_customer_sales
FROM (
  SELECT Customer, Category, SUM(Sales) as customer_sales
  FROM orders
  GROUP BY Customer, Category
) subquery
GROUP BY Category
```
4. **Result**: Average customer sales by category

## Performance Optimizations

### 1. Query Optimization
- Predicate pushdown to source DB
- Partition pruning for extracts
- Column pruning (only select needed fields)
- Limit pushdown for sampling

### 2. Rendering Optimization
- Progressive rendering for large datasets
- Canvas/WebGL for 50k+ marks
- Virtualization for scrolling
- Debouncing for filter changes

### 3. Caching
- Query result caching (Redis)
- Metadata caching
- CDN for static assets
- Browser caching

### 4. Streaming
- Chunked transfer encoding
- Arrow streaming format
- Progressive data loading

## Scalability Considerations

### Horizontal Scaling
- **API Servers**: Stateless, scale with load balancer
- **Workers**: Scale independently per job type
- **DuckDB**: In-process, scales with worker instances
- **Redis**: Cluster mode for high availability
- **PostgreSQL**: Read replicas for queries

### Vertical Scaling
- **Extract Engine**: More memory = larger extracts in-memory
- **Workers**: More CPU = faster rendering/processing

### Storage Scaling
- **S3**: Unlimited object storage
- **PostgreSQL**: Partition large tables (audit logs, job history)
- **Redis**: Eviction policies for cache

## Security Architecture

### Defense in Depth
1. **Network**: WAF, DDoS protection, rate limiting
2. **Application**: Input validation, SQL injection prevention
3. **Authentication**: MFA, SSO, session management
4. **Authorization**: RBAC, RLS, capability checks
5. **Data**: Encryption at rest and in transit
6. **Audit**: Comprehensive logging of all actions

### Secrets Management
- Database credentials: Vault (HashiCorp Vault or AWS Secrets Manager)
- API keys: Hashed in database
- Encryption keys: KMS (AWS KMS or similar)
- Connection passwords: Encrypted with tenant-specific keys

## Observability

### Tracing (OpenTelemetry)
- Trace ID propagated through entire stack
- Spans: API → Query Engine → Database → Render
- Distributed tracing across services

### Metrics (Prometheus)
- Query execution time (p50, p95, p99)
- Cache hit rate
- API response times
- Worker queue depth
- Error rates

### Logging (Structured JSON)
- Request logs with trace ID
- Query logs with execution plan
- Error logs with stack traces
- Audit logs for security events

### Dashboards (Grafana)
- System health overview
- Query performance
- User activity
- Job queue status

## Deployment Architecture

### Development
- Docker Compose
- Local PostgreSQL, Redis, MinIO
- Hot reload for frontend and backend

### Staging
- Kubernetes cluster
- Managed PostgreSQL (RDS)
- Managed Redis (ElastiCache)
- S3 for object storage

### Production
- Multi-region Kubernetes
- High-availability PostgreSQL (Aurora)
- Redis Cluster
- S3 with CloudFront CDN
- Auto-scaling for API and workers

## Future Enhancements

### Phase 2 (Advanced Features)
- Natural language query (Ask Data)
- ML-powered insights (Explain Data)
- Advanced forecasting (Prophet, ARIMA)
- Clustering and outlier detection

### Phase 3 (Scale & Performance)
- Query federation across sources
- Materialized views for common queries
- GPU acceleration for rendering
- Real-time streaming data sources

### Phase 4 (Collaboration)
- Real-time co-authoring
- Version control with branching
- Advanced commenting and annotations
- Workflow approvals

---

This architecture provides a solid foundation for building a production-grade Tableau replica with full feature parity while maintaining flexibility for future enhancements.
