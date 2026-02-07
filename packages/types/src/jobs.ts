/**
 * Jobs and Background Processing Types
 */

// ============================================================================
// Job Queue
// ============================================================================

export type JobType =
    | 'extract_refresh'
    | 'subscription'
    | 'alert_evaluation'
    | 'export'
    | 'thumbnail_generation'
    | 'data_import'
    | 'cleanup';

export type JobStatus =
    | 'pending'
    | 'running'
    | 'completed'
    | 'failed'
    | 'cancelled'
    | 'retrying';

export type JobPriority = 'low' | 'normal' | 'high' | 'critical';

export interface Job {
    id: string;
    tenantId: string;
    siteId?: string;

    // Job details
    type: JobType;
    name: string;
    description?: string;

    // Payload
    payload: any; // Type-specific job data

    // Status
    status: JobStatus;
    priority: JobPriority;

    // Execution
    attempts: number;
    maxAttempts: number;
    lastError?: string;

    // Progress
    progress?: number; // 0-100
    progressMessage?: string;

    // Result
    result?: any;

    // Timestamps
    createdAt: Date;
    scheduledFor?: Date;
    startedAt?: Date;
    completedAt?: Date;

    // Creator
    createdBy: string;
}

export interface JobLog {
    id: string;
    jobId: string;

    // Log entry
    level: 'debug' | 'info' | 'warn' | 'error';
    message: string;
    details?: any;

    // Timestamp
    timestamp: Date;
}

// ============================================================================
// Extract Refresh Jobs
// ============================================================================

export interface ExtractRefreshJob {
    id: string;
    extractId: string;
    dataSourceId: string;

    // Refresh type
    refreshType: 'full' | 'incremental';

    // Schedule
    scheduleId?: string;

    // Status
    status: JobStatus;

    // Progress
    rowsProcessed?: number;
    totalRows?: number;

    // Result
    newRowCount?: number;
    updatedRowCount?: number;
    deletedRowCount?: number;

    // Performance
    duration?: number; // milliseconds

    // Timestamps
    createdAt: Date;
    startedAt?: Date;
    completedAt?: Date;
}

export interface RefreshSchedule {
    id: string;
    extractId: string;
    tenantId: string;
    siteId?: string;

    // Schedule
    name: string;
    description?: string;

    // Frequency
    frequency: ScheduleFrequency;

    // Refresh type
    refreshType: 'full' | 'incremental';

    // Status
    isActive: boolean;

    // Next run
    nextRunAt?: Date;
    lastRunAt?: Date;
    lastRunStatus?: JobStatus;

    // Notifications
    notifyOnSuccess: boolean;
    notifyOnFailure: boolean;
    notificationEmails: string[];

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

export interface ScheduleFrequency {
    type: 'hourly' | 'daily' | 'weekly' | 'monthly' | 'cron';

    // Hourly
    intervalHours?: number;

    // Daily
    timeOfDay?: string; // HH:mm format

    // Weekly
    daysOfWeek?: number[]; // 0-6, Sunday = 0

    // Monthly
    dayOfMonth?: number; // 1-31

    // Cron
    cronExpression?: string;

    // Timezone
    timezone?: string; // IANA timezone
}

// ============================================================================
// Subscription Jobs
// ============================================================================

export interface Subscription {
    id: string;
    tenantId: string;
    siteId?: string;

    // Content
    contentType: 'workbook' | 'view' | 'dashboard';
    contentId: string;

    // Recipients
    userId: string;
    additionalRecipients?: string[]; // Email addresses

    // Schedule
    schedule: ScheduleFrequency;

    // Format
    format: 'image' | 'pdf' | 'data';
    imageFormat?: 'png' | 'jpg';
    pdfOrientation?: 'portrait' | 'landscape';

    // Options
    subject?: string;
    message?: string;
    attachData?: boolean;

    // Filters
    filterValues?: Record<string, any>; // Apply specific filter values

    // Status
    isActive: boolean;

    // Next run
    nextRunAt?: Date;
    lastRunAt?: Date;
    lastRunStatus?: JobStatus;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

export interface SubscriptionRun {
    id: string;
    subscriptionId: string;

    // Status
    status: JobStatus;

    // Result
    recipientCount?: number;
    successCount?: number;
    failureCount?: number;

    // Artifacts
    snapshotUrl?: string;
    dataUrl?: string;

    // Timestamps
    createdAt: Date;
    completedAt?: Date;
}

// ============================================================================
// Alert Jobs
// ============================================================================

export interface Alert {
    id: string;
    tenantId: string;
    siteId?: string;

    // Content
    dataSourceId: string;
    viewId?: string;

    // Alert condition
    name: string;
    description?: string;
    condition: AlertCondition;

    // Recipients
    userId: string;
    additionalRecipients?: string[]; // Email addresses

    // Evaluation
    evaluationSchedule: ScheduleFrequency;

    // Status
    isActive: boolean;

    // Last evaluation
    lastEvaluatedAt?: Date;
    lastTriggeredAt?: Date;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
}

export interface AlertCondition {
    type: 'threshold' | 'change' | 'custom';

    // Threshold
    field?: string;
    aggregation?: string;
    operator?: 'greater_than' | 'less_than' | 'equals' | 'not_equals';
    threshold?: number;

    // Change detection
    changeType?: 'increase' | 'decrease' | 'any';
    changePercent?: number;

    // Custom
    customExpression?: string;
}

export interface AlertEvaluation {
    id: string;
    alertId: string;

    // Result
    triggered: boolean;
    value?: any;
    previousValue?: any;

    // Notification
    notificationSent: boolean;
    recipientCount?: number;

    // Timestamp
    evaluatedAt: Date;
}

// ============================================================================
// Export Jobs
// ============================================================================

export interface ExportJob {
    id: string;
    tenantId: string;
    siteId?: string;

    // Content
    contentType: 'workbook' | 'view' | 'dashboard';
    contentId: string;

    // Export type
    exportType: 'image' | 'pdf' | 'powerpoint' | 'data' | 'crosstab' | 'workbook';

    // Options
    options: ExportOptions;

    // Status
    status: JobStatus;

    // Result
    downloadUrl?: string;
    fileSize?: number;
    expiresAt?: Date;

    // Timestamps
    createdAt: Date;
    startedAt?: Date;
    completedAt?: Date;

    // Creator
    createdBy: string;
}

export interface ExportOptions {
    // Image/PDF
    width?: number;
    height?: number;
    dpi?: number;

    // PDF
    orientation?: 'portrait' | 'landscape';
    pageSize?: 'letter' | 'a4' | 'legal';

    // Data export
    format?: 'csv' | 'xlsx' | 'json';
    includeHeaders?: boolean;
    maxRows?: number;

    // Filters
    filterValues?: Record<string, any>;

    // Watermark
    addWatermark?: boolean;
    watermarkText?: string;
}

// ============================================================================
// Thumbnail Generation
// ============================================================================

export interface ThumbnailJob {
    id: string;

    // Content
    contentType: 'workbook' | 'view' | 'dashboard';
    contentId: string;

    // Options
    width: number;
    height: number;

    // Status
    status: JobStatus;

    // Result
    thumbnailUrl?: string;

    // Timestamps
    createdAt: Date;
    completedAt?: Date;
}

// ============================================================================
// Cleanup Jobs
// ============================================================================

export interface CleanupJob {
    id: string;
    tenantId: string;

    // Cleanup type
    cleanupType: 'expired_tokens' | 'old_logs' | 'unused_extracts' | 'temp_files';

    // Options
    olderThan?: Date;

    // Status
    status: JobStatus;

    // Result
    itemsDeleted?: number;
    bytesFreed?: number;

    // Timestamps
    createdAt: Date;
    completedAt?: Date;
}

// ============================================================================
// Notifications
// ============================================================================

export interface Notification {
    id: string;
    userId: string;
    tenantId: string;
    siteId?: string;

    // Notification
    type: NotificationType;
    title: string;
    message: string;

    // Link
    linkUrl?: string;
    linkText?: string;

    // Status
    isRead: boolean;
    readAt?: Date;

    // Timestamp
    createdAt: Date;
}

export type NotificationType =
    | 'mention'
    | 'comment'
    | 'share'
    | 'alert'
    | 'subscription'
    | 'job_complete'
    | 'job_failed'
    | 'system';
