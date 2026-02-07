/**
 * Core type definitions for Tableau Replica
 * 
 * This file contains the fundamental data structures that power the visualization engine:
 * - VizSpec: Declarative specification of a visualization
 * - QueryPlan: Execution plan for data retrieval
 * - ResultFrame: Data result container
 */

// ============================================================================
// Field Types & Metadata
// ============================================================================

export type FieldDataType =
    | 'string'
    | 'number'
    | 'integer'
    | 'boolean'
    | 'date'
    | 'datetime'
    | 'geography';

export type FieldRole = 'dimension' | 'measure';

export type AggregationType =
    | 'sum'
    | 'avg'
    | 'min'
    | 'max'
    | 'count'
    | 'countd'
    | 'median'
    | 'stdev'
    | 'var'
    | 'none';

export interface FieldMetadata {
    id: string;
    name: string;
    dataType: FieldDataType;
    role: FieldRole;
    defaultAggregation?: AggregationType;
    format?: FieldFormat;
    description?: string;
    folder?: string;
    isHidden?: boolean;
    isCalculated?: boolean;
    formula?: string; // For calculated fields
    aliases?: Record<string, string>;
}

export interface FieldFormat {
    numberFormat?: string; // e.g., "#,##0.00", "$#,##0"
    dateFormat?: string; // e.g., "yyyy-MM-dd", "MMM dd, yyyy"
    customFormat?: string;
    prefix?: string;
    suffix?: string;
    decimalPlaces?: number;
}

// ============================================================================
// Data Sources & Connections
// ============================================================================

export type ConnectionType =
    | 'postgres'
    | 'mysql'
    | 'mssql'
    | 'oracle'
    | 'snowflake'
    | 'bigquery'
    | 'redshift'
    | 'csv'
    | 'json'
    | 'parquet'
    | 'excel'
    | 'extract';

export interface Connection {
    id: string;
    name: string;
    type: ConnectionType;
    config: ConnectionConfig;
    isLive: boolean; // true = live query, false = extract
}

export interface ConnectionConfig {
    // For database connections
    host?: string;
    port?: number;
    database?: string;
    schema?: string;
    username?: string;
    password?: string; // Should be encrypted/vaulted
    ssl?: boolean;

    // For file connections
    filePath?: string;
    fileUrl?: string;

    // For extract connections
    extractId?: string;

    // Custom SQL
    customSql?: string;

    // Additional options
    options?: Record<string, any>;
}

export interface DataSource {
    id: string;
    name: string;
    connection: Connection;
    tables: TableReference[];
    relationships?: Relationship[];
    joins?: Join[];
    fields: FieldMetadata[];
    filters?: Filter[];
    parameters?: Parameter[];
}

export interface TableReference {
    id: string;
    name: string;
    schema?: string;
    alias?: string;
    type: 'table' | 'view' | 'custom_sql';
    sql?: string; // For custom SQL
}

// ============================================================================
// Data Model (Joins & Relationships)
// ============================================================================

export type JoinType = 'inner' | 'left' | 'right' | 'full' | 'cross';

export interface Join {
    id: string;
    leftTable: string;
    rightTable: string;
    type: JoinType;
    clauses: JoinClause[];
}

export interface JoinClause {
    leftField: string;
    rightField: string;
    operator: '=' | '!=' | '<' | '<=' | '>' | '>=';
}

export type Cardinality = 'one-to-one' | 'one-to-many' | 'many-to-one' | 'many-to-many';

export interface Relationship {
    id: string;
    leftTable: string;
    rightTable: string;
    cardinality: Cardinality;
    keys: RelationshipKey[];
    referentialIntegrity?: boolean;
}

export interface RelationshipKey {
    leftField: string;
    rightField: string;
}

// ============================================================================
// Filters, Parameters, Sets, Groups
// ============================================================================

export type FilterType =
    | 'discrete'
    | 'continuous'
    | 'date'
    | 'relative_date'
    | 'top_n'
    | 'wildcard'
    | 'condition';

export interface Filter {
    id: string;
    field: string;
    type: FilterType;
    operator: FilterOperator;
    values?: any[];
    range?: [any, any];
    isContext?: boolean; // Context filters affect other filters
    applyToWorksheets?: string[]; // Apply to specific worksheets
}

export type FilterOperator =
    | 'equals'
    | 'not_equals'
    | 'contains'
    | 'not_contains'
    | 'starts_with'
    | 'ends_with'
    | 'in'
    | 'not_in'
    | 'between'
    | 'less_than'
    | 'less_than_or_equal'
    | 'greater_than'
    | 'greater_than_or_equal'
    | 'is_null'
    | 'is_not_null'
    | 'top'
    | 'bottom';

export interface Parameter {
    id: string;
    name: string;
    dataType: FieldDataType;
    currentValue: any;
    allowableValues: ParameterAllowableValues;
    showControl?: boolean;
}

export type ParameterAllowableValues =
    | { type: 'all' }
    | { type: 'list'; values: any[] }
    | { type: 'range'; min: any; max: any; step?: any }
    | { type: 'query'; field: string; dataSource: string };

export interface Set {
    id: string;
    name: string;
    type: 'static' | 'dynamic';
    members?: any[]; // For static sets
    condition?: Filter; // For dynamic sets
}

export interface Group {
    id: string;
    name: string;
    field: string;
    members: GroupMember[];
}

export interface GroupMember {
    name: string;
    values: any[];
}

// ============================================================================
// VizSpec - Visualization Specification
// ============================================================================

export interface VizSpec {
    id: string;
    type: 'worksheet' | 'dashboard' | 'story';
    name: string;
    dataSource: string; // Reference to DataSource ID

    // Shelves (for worksheets)
    shelves?: Shelves;

    // Marks card
    marks?: MarksCard;

    // Chart type
    chartType?: ChartType;

    // Filters
    filters?: Filter[];

    // Sorting
    sorts?: Sort[];

    // Formatting
    formatting?: Formatting;

    // Dashboard layout (for dashboards)
    layout?: DashboardLayout;

    // Story points (for stories)
    storyPoints?: StoryPoint[];

    // Metadata
    metadata?: {
        created: string;
        modified: string;
        author: string;
        description?: string;
        tags?: string[];
    };
}

export interface Shelves {
    rows: ShelfField[];
    columns: ShelfField[];
    filters: ShelfField[];
    marks: {
        color?: ShelfField[];
        size?: ShelfField[];
        label?: ShelfField[];
        detail?: ShelfField[];
        tooltip?: ShelfField[];
        shape?: ShelfField[];
        path?: ShelfField[];
    };
    pages?: ShelfField[];
}

export interface ShelfField {
    field: string; // Field ID or calculated field formula
    aggregation?: AggregationType;
    isContinuous?: boolean;
    dateLevel?: DateLevel;
    binSize?: number;
    sortOrder?: 'asc' | 'desc' | 'custom';
    customSortOrder?: any[];
}

export type DateLevel =
    | 'year'
    | 'quarter'
    | 'month'
    | 'week'
    | 'day'
    | 'hour'
    | 'minute'
    | 'second';

export interface MarksCard {
    type: MarkType;
    color?: ColorEncoding;
    size?: SizeEncoding;
    label?: LabelEncoding;
    tooltip?: TooltipEncoding;
    shape?: ShapeEncoding;
    path?: PathEncoding;
}

export type MarkType =
    | 'automatic'
    | 'bar'
    | 'line'
    | 'area'
    | 'square'
    | 'circle'
    | 'text'
    | 'map'
    | 'pie'
    | 'gantt'
    | 'polygon'
    | 'density';

export interface ColorEncoding {
    field?: string;
    palette?: string;
    customColors?: Record<string, string>;
    opacity?: number;
}

export interface SizeEncoding {
    field?: string;
    range?: [number, number];
}

export interface LabelEncoding {
    show: boolean;
    fields?: string[];
    format?: string;
    alignment?: 'left' | 'center' | 'right';
}

export interface TooltipEncoding {
    show: boolean;
    fields?: string[];
    template?: string;
    includeViz?: boolean; // Viz in tooltip
    vizId?: string;
}

export interface ShapeEncoding {
    field?: string;
    shapes?: Record<string, string>;
}

export interface PathEncoding {
    field?: string;
}

export type ChartType =
    | 'bar'
    | 'line'
    | 'area'
    | 'scatter'
    | 'bubble'
    | 'pie'
    | 'donut'
    | 'treemap'
    | 'heatmap'
    | 'text_table'
    | 'highlight_table'
    | 'histogram'
    | 'box_plot'
    | 'bullet'
    | 'gantt'
    | 'waterfall'
    | 'funnel'
    | 'map_symbol'
    | 'map_filled'
    | 'map_density'
    | 'dual_axis'
    | 'combo';

export interface Sort {
    field: string;
    direction: 'asc' | 'desc';
    sortBy?: 'field' | 'aggregation' | 'custom';
    customOrder?: any[];
}

export interface Formatting {
    font?: FontStyle;
    colors?: ColorScheme;
    borders?: BorderStyle;
    gridlines?: GridlineStyle;
    axes?: AxisStyle;
    legends?: LegendStyle;
    tooltips?: TooltipStyle;
}

export interface FontStyle {
    family?: string;
    size?: number;
    color?: string;
    bold?: boolean;
    italic?: boolean;
}

export interface ColorScheme {
    background?: string;
    foreground?: string;
    palette?: string[];
}

export interface BorderStyle {
    show?: boolean;
    color?: string;
    width?: number;
}

export interface GridlineStyle {
    show?: boolean;
    color?: string;
    style?: 'solid' | 'dashed' | 'dotted';
}

export interface AxisStyle {
    showTitle?: boolean;
    title?: string;
    showLabels?: boolean;
    showGridlines?: boolean;
    scale?: 'linear' | 'log' | 'sqrt';
    range?: [number, number];
}

export interface LegendStyle {
    show?: boolean;
    position?: 'top' | 'bottom' | 'left' | 'right';
    title?: string;
}

export interface TooltipStyle {
    show?: boolean;
    includeCommandButtons?: boolean;
}

// ============================================================================
// Dashboard Layout
// ============================================================================

export interface DashboardLayout {
    type: 'tiled' | 'floating';
    width: number;
    height: number;
    containers: LayoutContainer[];
    actions?: DashboardAction[];
    deviceLayouts?: DeviceLayout[];
}

export interface LayoutContainer {
    id: string;
    type: 'vertical' | 'horizontal' | 'worksheet' | 'text' | 'image' | 'web' | 'blank';
    position: Position;
    size: Size;
    children?: LayoutContainer[];
    worksheetId?: string; // For worksheet containers
    content?: string; // For text/image/web containers
    formatting?: ContainerFormatting;
}

export interface Position {
    x: number;
    y: number;
}

export interface Size {
    width: number;
    height: number;
}

export interface ContainerFormatting {
    padding?: number;
    border?: BorderStyle;
    background?: string;
}

export type DashboardActionType =
    | 'filter'
    | 'highlight'
    | 'navigate'
    | 'url'
    | 'set'
    | 'parameter';

export interface DashboardAction {
    id: string;
    name: string;
    type: DashboardActionType;
    source: string; // Worksheet ID
    target: string | string[]; // Worksheet ID(s) or URL
    trigger: 'select' | 'hover' | 'menu';
    clearSelection?: boolean;
    config?: ActionConfig;
}

export interface ActionConfig {
    // For filter actions
    targetFilters?: string[];

    // For URL actions
    urlTemplate?: string;

    // For set actions
    setId?: string;

    // For parameter actions
    parameterId?: string;
    sourceField?: string;
}

export interface DeviceLayout {
    device: 'desktop' | 'tablet' | 'phone';
    minWidth?: number;
    maxWidth?: number;
    layout: DashboardLayout;
}

// ============================================================================
// Story Points
// ============================================================================

export interface StoryPoint {
    id: string;
    caption: string;
    description?: string;
    worksheetId?: string;
    dashboardId?: string;
    snapshot?: VizSpec; // Snapshot of viz state at this point
    annotations?: Annotation[];
}

export interface Annotation {
    id: string;
    type: 'point' | 'area' | 'mark';
    text: string;
    position: Position;
    formatting?: FontStyle;
}

// ============================================================================
// QueryPlan - Execution Plan
// ============================================================================

export interface QueryPlan {
    id: string;
    vizSpecId: string;
    dataSource: string;

    // Main query
    query: Query;

    // Post-processing steps (for table calcs, LOD, etc.)
    postProcessing?: PostProcessingStep[];

    // Caching hints
    cacheKey?: string;
    cacheTTL?: number;

    // Execution metadata
    estimatedRows?: number;
    estimatedCost?: number;
}

export interface Query {
    type: 'sql' | 'duckdb' | 'custom';
    sql?: string; // Generated SQL
    bindings?: Record<string, any>; // Parameter bindings

    // Query structure (for non-SQL engines)
    select?: SelectClause[];
    from?: FromClause[];
    where?: WhereClause[];
    groupBy?: string[];
    having?: WhereClause[];
    orderBy?: OrderByClause[];
    limit?: number;
    offset?: number;
}

export interface SelectClause {
    field: string;
    aggregation?: AggregationType;
    alias?: string;
    expression?: string; // For calculated fields
}

export interface FromClause {
    table: string;
    alias?: string;
    join?: JoinClause;
}

export interface WhereClause {
    field: string;
    operator: FilterOperator;
    value: any;
    logicalOperator?: 'AND' | 'OR';
}

export interface OrderByClause {
    field: string;
    direction: 'asc' | 'desc';
}

export type PostProcessingStepType =
    | 'table_calc'
    | 'lod'
    | 'blend'
    | 'pivot'
    | 'densify'
    | 'totals';

export interface PostProcessingStep {
    type: PostProcessingStepType;
    config: any; // Type-specific configuration
}

// ============================================================================
// ResultFrame - Data Result Container
// ============================================================================

export interface ResultFrame {
    id: string;
    queryPlanId: string;

    // Data
    columns: ColumnMetadata[];
    data: any[][]; // Row-oriented data
    rowCount: number;

    // Execution metadata
    executionTime: number; // milliseconds
    cacheHit: boolean;
    warnings?: string[];
    errors?: string[];

    // Pagination
    hasMore?: boolean;
    nextOffset?: number;
    totalRows?: number;
}

export interface ColumnMetadata {
    name: string;
    dataType: FieldDataType;
    role: FieldRole;
    aggregation?: AggregationType;
    format?: FieldFormat;
}

// ============================================================================
// Exports
// ============================================================================

export * from './auth';
export * from './permissions';
export * from './content';
export * from './jobs';
