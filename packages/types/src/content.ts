/**
 * Content Management Types
 */

// ============================================================================
// Projects & Folders
// ============================================================================

export interface Project {
    id: string;
    tenantId: string;
    siteId?: string;

    // Hierarchy
    name: string;
    description?: string;
    parentId?: string; // For nested projects

    // Permissions
    permissionsMode: 'locked' | 'managed';
    defaultPermissions?: string; // Permission template ID

    // Status
    isActive: boolean;

    // Metadata
    ownerId: string;
    createdAt: Date;
    updatedAt: Date;

    // Stats
    workbookCount?: number;
    viewCount?: number;
    dataSourceCount?: number;
}

// ============================================================================
// Workbooks
// ============================================================================

export interface Workbook {
    id: string;
    tenantId: string;
    siteId?: string;
    projectId: string;

    // Content
    name: string;
    description?: string;

    // Versions
    currentVersionId: string;
    versions: WorkbookVersion[];

    // Metadata
    ownerId: string;
    tags: string[];

    // Status
    isPublished: boolean;
    isCertified: boolean;
    certificationNote?: string;

    // Thumbnail
    thumbnailUrl?: string;

    // Stats
    viewCount: number;
    favoriteCount: number;
    lastViewedAt?: Date;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
    publishedAt?: Date;
}

export interface WorkbookVersion {
    id: string;
    workbookId: string;
    versionNumber: number;

    // Content
    spec: any; // Full workbook specification (VizSpec + data sources + sheets + dashboards)

    // Package
    packageUrl?: string; // S3 URL to packaged workbook
    packageSize?: number;

    // Metadata
    changeNote?: string;
    createdBy: string;
    createdAt: Date;

    // Status
    isCurrent: boolean;
}

// ============================================================================
// Views (Sheets, Dashboards, Stories)
// ============================================================================

export interface View {
    id: string;
    workbookId: string;
    tenantId: string;
    siteId?: string;

    // Content
    name: string;
    type: 'worksheet' | 'dashboard' | 'story';

    // Spec
    spec: any; // VizSpec

    // Thumbnail
    thumbnailUrl?: string;

    // Stats
    viewCount: number;
    averageLoadTime?: number;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

// ============================================================================
// Data Sources
// ============================================================================

export interface DataSourceEntity {
    id: string;
    tenantId: string;
    siteId?: string;
    projectId?: string;

    // Content
    name: string;
    description?: string;

    // Connection
    connectionType: string;
    connectionConfig: any; // Encrypted

    // Extract
    isExtract: boolean;
    extractId?: string;

    // Metadata
    ownerId: string;
    tags: string[];

    // Status
    isPublished: boolean;
    isCertified: boolean;
    certificationNote?: string;

    // Quality
    qualityWarnings?: DataQualityWarning[];

    // Stats
    usageCount: number;
    lastRefreshedAt?: Date;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

export interface DataQualityWarning {
    id: string;
    severity: 'info' | 'warning' | 'error';
    message: string;
    createdBy: string;
    createdAt: Date;
    isActive: boolean;
}

// ============================================================================
// Extracts
// ============================================================================

export interface Extract {
    id: string;
    dataSourceId: string;
    tenantId: string;
    siteId?: string;

    // Storage
    storageUrl: string; // S3 URL to Parquet files
    storageSize: number; // bytes

    // Metadata
    rowCount: number;
    columnCount: number;
    partitions?: ExtractPartition[];

    // Refresh
    refreshType: 'full' | 'incremental';
    incrementalConfig?: IncrementalConfig;
    lastRefreshId?: string;

    // Status
    status: 'active' | 'refreshing' | 'failed' | 'archived';

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
    lastRefreshedAt?: Date;
}

export interface ExtractPartition {
    id: string;
    extractId: string;

    // Partition key
    partitionKey: string; // e.g., "year=2024/month=01"
    partitionValue: any;

    // Storage
    storageUrl: string;
    storageSize: number;
    rowCount: number;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

export interface IncrementalConfig {
    incrementalKey: string; // Field name for incremental refresh
    incrementalType: 'timestamp' | 'sequence';
    lastValue?: any; // Last value processed
}

// ============================================================================
// Comments & Collaboration
// ============================================================================

export interface Comment {
    id: string;
    tenantId: string;
    siteId?: string;

    // Content
    contentType: 'workbook' | 'view' | 'dashboard';
    contentId: string;

    // Comment
    text: string;
    parentId?: string; // For threaded comments

    // Anchor (for mark-specific comments)
    anchor?: CommentAnchor;

    // Author
    authorId: string;

    // Mentions
    mentions: string[]; // User IDs

    // Status
    isResolved: boolean;
    resolvedBy?: string;
    resolvedAt?: Date;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

export interface CommentAnchor {
    type: 'view' | 'mark' | 'selection';

    // For mark-specific anchors
    markData?: Record<string, any>;

    // For selection anchors
    selectionSpec?: any;
}

// ============================================================================
// Favorites & Recents
// ============================================================================

export interface Favorite {
    id: string;
    userId: string;
    tenantId: string;
    siteId?: string;

    // Content
    contentType: 'workbook' | 'view' | 'dashboard' | 'datasource';
    contentId: string;

    // Metadata
    label?: string;

    // Timestamps
    createdAt: Date;
}

export interface RecentItem {
    id: string;
    userId: string;
    tenantId: string;
    siteId?: string;

    // Content
    contentType: 'workbook' | 'view' | 'dashboard' | 'datasource';
    contentId: string;

    // Metadata
    viewCount: number;

    // Timestamps
    lastViewedAt: Date;
}

// ============================================================================
// Tags & Metadata
// ============================================================================

export interface Tag {
    id: string;
    tenantId: string;
    siteId?: string;

    // Tag
    name: string;
    color?: string;

    // Usage
    usageCount: number;

    // Timestamps
    createdAt: Date;
}

export interface ContentMetadata {
    contentType: 'workbook' | 'view' | 'dashboard' | 'datasource';
    contentId: string;

    // Custom fields
    customFields: Record<string, any>;

    // Timestamps
    updatedAt: Date;
    updatedBy: string;
}

// ============================================================================
// Search & Catalog
// ============================================================================

export interface SearchResult {
    id: string;
    type: 'workbook' | 'view' | 'dashboard' | 'datasource' | 'field' | 'project';
    name: string;
    description?: string;

    // Location
    projectId?: string;
    projectName?: string;
    workbookId?: string;
    workbookName?: string;

    // Metadata
    owner?: string;
    tags?: string[];
    isCertified?: boolean;

    // Thumbnail
    thumbnailUrl?: string;

    // Stats
    viewCount?: number;
    lastViewedAt?: Date;

    // Relevance
    score: number;
    highlights?: Record<string, string[]>;
}

export interface LineageNode {
    id: string;
    type: 'table' | 'view' | 'datasource' | 'workbook' | 'dashboard';
    name: string;

    // Metadata
    description?: string;
    owner?: string;

    // Timestamps
    createdAt?: Date;
    updatedAt?: Date;
}

export interface LineageEdge {
    id: string;
    sourceId: string;
    targetId: string;
    type: 'uses' | 'derives_from' | 'contains';

    // Metadata
    fields?: string[]; // Fields involved in the relationship
}

export interface LineageGraph {
    nodes: LineageNode[];
    edges: LineageEdge[];
    rootId: string;
}
