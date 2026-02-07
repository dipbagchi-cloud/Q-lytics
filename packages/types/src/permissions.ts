/**
 * Permissions and Authorization Types
 */

// ============================================================================
// Permissions & Capabilities
// ============================================================================

export type ContentType =
    | 'project'
    | 'workbook'
    | 'view'
    | 'dashboard'
    | 'datasource'
    | 'flow'
    | 'metric';

export type Capability =
    // View capabilities
    | 'view'
    | 'view_comments'
    | 'add_comment'

    // Download capabilities
    | 'download_image'
    | 'download_pdf'
    | 'download_powerpoint'
    | 'download_data'
    | 'download_summary_data'
    | 'download_full_data'
    | 'download_workbook'

    // Edit capabilities
    | 'web_edit'
    | 'save'
    | 'save_as'
    | 'move'
    | 'delete'

    // Share capabilities
    | 'share_view'
    | 'share_customized'

    // Publish capabilities
    | 'publish'

    // Permissions capabilities
    | 'change_permissions'
    | 'change_owner'

    // Data source capabilities
    | 'connect'
    | 'refresh'
    | 'schedule_refresh'

    // Project capabilities
    | 'project_leader'
    | 'create_child_project';

export type PermissionMode = 'allow' | 'deny' | 'unspecified';

export interface Permission {
    id: string;
    tenantId: string;
    siteId?: string;

    // Resource
    contentType: ContentType;
    contentId: string;

    // Grantee (user or group)
    granteeType: 'user' | 'group';
    granteeId: string;

    // Capabilities
    capabilities: CapabilityPermission[];

    // Inheritance
    isInherited: boolean;
    inheritedFrom?: string; // Parent project ID

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

export interface CapabilityPermission {
    capability: Capability;
    mode: PermissionMode;
}

export interface PermissionTemplate {
    id: string;
    name: string;
    description?: string;

    // Template rules
    rules: PermissionTemplateRule[];

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

export interface PermissionTemplateRule {
    granteeType: 'user' | 'group' | 'role';
    granteeId?: string; // Specific user/group ID, or undefined for role-based
    role?: string; // For role-based rules
    capabilities: CapabilityPermission[];
}

export interface EffectivePermissions {
    userId: string;
    contentType: ContentType;
    contentId: string;

    // Resolved capabilities
    capabilities: Record<Capability, PermissionMode>;

    // Source of each permission
    sources: Record<Capability, PermissionSource[]>;
}

export interface PermissionSource {
    type: 'direct' | 'group' | 'inherited' | 'default';
    sourceId?: string; // Group ID or parent project ID
    sourceName?: string;
}

// ============================================================================
// Row-Level Security (RLS)
// ============================================================================

export interface RLSRule {
    id: string;
    tenantId: string;
    siteId?: string;

    // Data source
    dataSourceId: string;

    // Rule
    name: string;
    description?: string;

    // Condition
    condition: RLSCondition;

    // Apply to
    applyToUsers?: string[];
    applyToGroups?: string[];
    applyToRoles?: string[];

    // Status
    isActive: boolean;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

export interface RLSCondition {
    type: 'attribute' | 'custom_sql' | 'expression';

    // Attribute-based
    field?: string;
    userAttribute?: string; // User attribute key
    operator?: 'equals' | 'in' | 'not_in' | 'contains';

    // Custom SQL
    sqlTemplate?: string; // Template with {{user.attribute}} placeholders

    // Expression
    expression?: string; // Formula expression
}

export interface UserAttribute {
    userId: string;
    key: string;
    value: any;

    // Source
    source: 'manual' | 'sso' | 'ldap' | 'api';

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

// ============================================================================
// Data Policies
// ============================================================================

export interface DataPolicy {
    id: string;
    tenantId: string;
    siteId?: string;

    // Policy
    name: string;
    description?: string;
    type: DataPolicyType;

    // Rules
    rules: DataPolicyRule[];

    // Apply to
    dataSourceIds?: string[];
    projectIds?: string[];

    // Status
    isActive: boolean;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

export type DataPolicyType =
    | 'masking'
    | 'encryption'
    | 'redaction'
    | 'access_control';

export interface DataPolicyRule {
    field: string;
    action: DataPolicyAction;
    condition?: PolicyCondition;
}

export type DataPolicyAction =
    | 'mask'
    | 'hash'
    | 'encrypt'
    | 'redact'
    | 'deny_access';

export interface PolicyCondition {
    type: 'user_role' | 'user_group' | 'user_attribute';
    operator: 'equals' | 'not_equals' | 'in' | 'not_in';
    value: any;
}

// ============================================================================
// Export Policies
// ============================================================================

export interface ExportPolicy {
    id: string;
    tenantId: string;
    siteId?: string;

    // Policy
    name: string;
    description?: string;

    // Restrictions
    allowImageExport: boolean;
    allowPDFExport: boolean;
    allowDataExport: boolean;
    allowWorkbookDownload: boolean;

    // Limits
    maxExportRows?: number;
    requireApproval: boolean;

    // Watermarking
    addWatermark: boolean;
    watermarkText?: string;

    // Apply to
    projectIds?: string[];
    workbookIds?: string[];
    userGroups?: string[];

    // Audit
    logExports: boolean;

    // Status
    isActive: boolean;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

export interface ExportRequest {
    id: string;
    userId: string;
    tenantId: string;
    siteId?: string;

    // Content
    contentType: ContentType;
    contentId: string;
    exportType: 'image' | 'pdf' | 'data' | 'workbook';

    // Status
    status: 'pending' | 'approved' | 'denied' | 'completed' | 'failed';

    // Approval
    requiresApproval: boolean;
    approvedBy?: string;
    approvedAt?: Date;
    denialReason?: string;

    // Result
    downloadUrl?: string;
    expiresAt?: Date;

    // Timestamps
    createdAt: Date;
    completedAt?: Date;
}
