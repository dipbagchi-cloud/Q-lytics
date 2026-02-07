/**
 * Authentication and Authorization Types
 */

// ============================================================================
// User & Session
// ============================================================================

export interface User {
    id: string;
    email: string;
    username: string;
    displayName: string;
    avatar?: string;

    // Multi-tenancy
    tenantId: string;
    siteId?: string;

    // Role & License
    role: UserRole;
    license: LicenseType;

    // Status
    isActive: boolean;
    isEmailVerified: boolean;

    // MFA
    mfaEnabled: boolean;
    mfaSecret?: string;

    // User attributes (for RLS)
    attributes: Record<string, any>;

    // Groups
    groups: string[]; // Group IDs

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
    lastLoginAt?: Date;
}

export type UserRole =
    | 'system_admin'
    | 'site_admin'
    | 'creator'
    | 'explorer'
    | 'viewer';

export type LicenseType =
    | 'creator'
    | 'explorer'
    | 'viewer'
    | 'guest';

export interface Session {
    id: string;
    userId: string;
    tenantId: string;
    siteId?: string;

    // Token
    accessToken: string;
    refreshToken: string;
    expiresAt: Date;

    // Device info
    deviceId?: string;
    userAgent?: string;
    ipAddress?: string;

    // Timestamps
    createdAt: Date;
    lastActivityAt: Date;
}

// ============================================================================
// Tenant & Site
// ============================================================================

export interface Tenant {
    id: string;
    name: string;
    slug: string;

    // Licensing
    licenseQuota: LicenseQuota;

    // Settings
    settings: TenantSettings;

    // Status
    isActive: boolean;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

export interface LicenseQuota {
    creators: number;
    explorers: number;
    viewers: number;
    guests: number;

    // Storage
    maxStorageGB: number;
    maxExtractSizeGB: number;
}

export interface TenantSettings {
    // Auth
    allowSelfRegistration: boolean;
    allowedDomains?: string[];
    ssoEnabled: boolean;
    ssoConfig?: SSOConfig;
    mfaRequired: boolean;

    // Security
    sessionTimeoutMinutes: number;
    passwordPolicy: PasswordPolicy;

    // Features
    enabledFeatures: string[];

    // Branding
    logo?: string;
    primaryColor?: string;
    customDomain?: string;
}

export interface SSOConfig {
    type: 'saml' | 'oidc';

    // SAML
    samlEntryPoint?: string;
    samlIssuer?: string;
    samlCert?: string;

    // OIDC
    oidcIssuer?: string;
    oidcClientId?: string;
    oidcClientSecret?: string;

    // Mapping
    attributeMapping: Record<string, string>;
    groupMapping?: Record<string, string>;

    // JIT provisioning
    jitProvisioningEnabled: boolean;
    defaultRole?: UserRole;
    defaultLicense?: LicenseType;
}

export interface PasswordPolicy {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSpecialChars: boolean;
    maxAge?: number; // days
    preventReuse?: number; // number of previous passwords
}

export interface Site {
    id: string;
    tenantId: string;
    name: string;
    slug: string;

    // Settings
    settings: SiteSettings;

    // Status
    isActive: boolean;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

export interface SiteSettings {
    // Default permissions
    defaultProjectPermissions?: PermissionTemplate;

    // Extract refresh
    maxConcurrentRefreshes: number;

    // Export
    allowExports: boolean;
    maxExportRows: number;
    watermarkExports: boolean;

    // Embedding
    allowEmbedding: boolean;
    allowedEmbedDomains?: string[];
}

// ============================================================================
// Group
// ============================================================================

export interface Group {
    id: string;
    tenantId: string;
    siteId?: string;
    name: string;
    description?: string;

    // Members
    userIds: string[];

    // Sync
    isExternal: boolean; // Synced from SSO/LDAP
    externalId?: string;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

// ============================================================================
// API Keys & Tokens
// ============================================================================

export interface ApiKey {
    id: string;
    userId: string;
    tenantId: string;
    name: string;

    // Key
    key: string; // Hashed
    keyPrefix: string; // First 8 chars for display

    // Scopes
    scopes: ApiScope[];

    // Expiration
    expiresAt?: Date;

    // Usage
    lastUsedAt?: Date;
    usageCount: number;

    // Status
    isActive: boolean;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

export type ApiScope =
    | 'read:workbooks'
    | 'write:workbooks'
    | 'read:datasources'
    | 'write:datasources'
    | 'read:users'
    | 'write:users'
    | 'read:permissions'
    | 'write:permissions'
    | 'trigger:refresh'
    | 'read:extracts'
    | 'write:extracts'
    | 'admin:*';

export interface EmbedToken {
    id: string;
    contentId: string;
    contentType: 'workbook' | 'view' | 'dashboard';

    // Token
    token: string;

    // Restrictions
    allowedDomains?: string[];
    allowDownload: boolean;
    allowToolbar: boolean;

    // User context (for RLS)
    userId?: string;
    userAttributes?: Record<string, any>;

    // Expiration
    expiresAt: Date;

    // Timestamps
    createdAt: Date;
}

// ============================================================================
// Audit Log
// ============================================================================

export interface AuditLog {
    id: string;
    tenantId: string;
    siteId?: string;

    // Actor
    userId?: string;
    username?: string;
    ipAddress?: string;

    // Action
    action: AuditAction;
    resource: AuditResource;
    resourceId?: string;

    // Details
    details?: Record<string, any>;

    // Result
    success: boolean;
    errorMessage?: string;

    // Timestamp
    timestamp: Date;
}

export type AuditAction =
    | 'login'
    | 'logout'
    | 'login_failed'
    | 'create'
    | 'read'
    | 'update'
    | 'delete'
    | 'publish'
    | 'download'
    | 'export'
    | 'share'
    | 'permission_change'
    | 'refresh'
    | 'api_call';

export type AuditResource =
    | 'user'
    | 'group'
    | 'workbook'
    | 'view'
    | 'dashboard'
    | 'datasource'
    | 'extract'
    | 'project'
    | 'permission'
    | 'site'
    | 'tenant';
