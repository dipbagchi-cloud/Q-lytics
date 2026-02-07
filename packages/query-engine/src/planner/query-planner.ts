/**
 * Query Planner
 * 
 * Generates QueryPlan from parsed VizSpec
 */

import {
    VizSpec,
    QueryPlan,
    Query,
    SelectClause,
    WhereClause,
    OrderByClause,
    DataSource,
    Filter,
    Sort,
} from '@tableau-replica/types';
import { ParsedVizSpec } from '../parser/viz-spec-parser';
import { PostgreSQLBuilder } from '../builders/postgresql-builder';

export class QueryPlanner {
    /**
     * Generate a QueryPlan from a VizSpec
     */
    async plan(
        vizSpec: ParsedVizSpec,
        dataSource: DataSource,
        userContext?: any
    ): Promise<QueryPlan> {
        // Build the main query
        const query = this.buildQuery(vizSpec, dataSource, userContext);

        // Determine post-processing steps
        const postProcessing = this.determinePostProcessing(vizSpec);

        // Generate cache key
        const cacheKey = this.generateCacheKey(vizSpec, dataSource, userContext);

        // Estimate query cost (simplified)
        const estimatedRows = this.estimateRows(vizSpec, dataSource);

        return {
            id: `qp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            vizSpecId: vizSpec.id,
            dataSource: dataSource.id,
            query,
            postProcessing,
            cacheKey,
            cacheTTL: 300, // 5 minutes default
            estimatedRows,
        };
    }

    private buildQuery(
        vizSpec: ParsedVizSpec,
        dataSource: DataSource,
        userContext?: any
    ): Query {
        const query: Query = {
            type: dataSource.isExtract ? 'duckdb' : 'sql',
            select: [],
            from: [],
            where: [],
            groupBy: [],
            having: [],
            orderBy: [],
        };

        // Build SELECT clause
        query.select = this.buildSelectClause(vizSpec, dataSource);

        // Build FROM clause
        query.from = this.buildFromClause(dataSource);

        // Build WHERE clause (filters + RLS)
        query.where = this.buildWhereClause(vizSpec, dataSource, userContext);

        // Build GROUP BY clause
        if (vizSpec._parsed.requiresGroupBy) {
            query.groupBy = this.buildGroupByClause(vizSpec);
        }

        // Build ORDER BY clause
        query.orderBy = this.buildOrderByClause(vizSpec);

        // Set LIMIT
        query.limit = 10000; // Default limit

        // Generate SQL
        const sqlBuilder = new PostgreSQLBuilder();
        query.sql = sqlBuilder.build(query);

        return query;
    }

    private buildSelectClause(
        vizSpec: ParsedVizSpec,
        dataSource: DataSource
    ): SelectClause[] {
        const selectClauses: SelectClause[] = [];

        if (vizSpec.type === 'worksheet' && vizSpec.shelves) {
            // Add fields from rows
            if (vizSpec.shelves.rows) {
                vizSpec.shelves.rows.forEach(field => {
                    selectClauses.push({
                        field: field.field,
                        aggregation: field.aggregation !== 'none' ? field.aggregation : undefined,
                        alias: field.field,
                    });
                });
            }

            // Add fields from columns
            if (vizSpec.shelves.columns) {
                vizSpec.shelves.columns.forEach(field => {
                    selectClauses.push({
                        field: field.field,
                        aggregation: field.aggregation !== 'none' ? field.aggregation : undefined,
                        alias: field.field,
                    });
                });
            }

            // Add fields from marks (if not already included)
            if (vizSpec.shelves.marks) {
                Object.entries(vizSpec.shelves.marks).forEach(([markType, markFields]) => {
                    if (Array.isArray(markFields)) {
                        markFields.forEach(field => {
                            // Check if field already in select
                            const exists = selectClauses.some(s => s.field === field.field);
                            if (!exists) {
                                selectClauses.push({
                                    field: field.field,
                                    aggregation: field.aggregation !== 'none' ? field.aggregation : undefined,
                                    alias: field.field,
                                });
                            }
                        });
                    }
                });
            }
        }

        return selectClauses;
    }

    private buildFromClause(dataSource: DataSource): any[] {
        const fromClauses: any[] = [];

        // For now, simple single table
        if (dataSource.tables && dataSource.tables.length > 0) {
            const mainTable = dataSource.tables[0];
            fromClauses.push({
                table: mainTable.name,
                alias: mainTable.alias || mainTable.name,
            });
        }

        // TODO: Handle joins and relationships

        return fromClauses;
    }

    private buildWhereClause(
        vizSpec: ParsedVizSpec,
        dataSource: DataSource,
        userContext?: any
    ): WhereClause[] {
        const whereClauses: WhereClause[] = [];

        // Add filters from VizSpec
        if (vizSpec.filters) {
            vizSpec.filters.forEach(filter => {
                whereClauses.push(this.filterToWhereClause(filter));
            });
        }

        // TODO: Add RLS rules based on userContext

        return whereClauses;
    }

    private filterToWhereClause(filter: Filter): WhereClause {
        return {
            field: filter.field,
            operator: filter.operator,
            value: filter.values || filter.range,
            logicalOperator: 'AND',
        };
    }

    private buildGroupByClause(vizSpec: ParsedVizSpec): string[] {
        // Group by all dimension fields
        return vizSpec._parsed.dimensions;
    }

    private buildOrderByClause(vizSpec: ParsedVizSpec): OrderByClause[] {
        const orderByClauses: OrderByClause[] = [];

        // Add explicit sorts
        if (vizSpec.sorts) {
            vizSpec.sorts.forEach(sort => {
                orderByClauses.push({
                    field: sort.field,
                    direction: sort.direction,
                });
            });
        }

        // Default: order by first dimension
        if (orderByClauses.length === 0 && vizSpec._parsed.dimensions.length > 0) {
            orderByClauses.push({
                field: vizSpec._parsed.dimensions[0],
                direction: 'asc',
            });
        }

        return orderByClauses;
    }

    private determinePostProcessing(vizSpec: ParsedVizSpec): any[] {
        const steps: any[] = [];

        // TODO: Detect if table calculations are needed
        // TODO: Detect if LOD calculations are needed
        // TODO: Detect if blending is needed
        // TODO: Detect if densification is needed

        return steps;
    }

    private generateCacheKey(
        vizSpec: VizSpec,
        dataSource: DataSource,
        userContext?: any
    ): string {
        // Simple cache key generation
        // In production, this should include user permissions
        const parts = [
            vizSpec.id,
            dataSource.id,
            JSON.stringify(vizSpec.shelves),
            JSON.stringify(vizSpec.filters),
            userContext?.userId || 'anonymous',
        ];

        return Buffer.from(parts.join('|')).toString('base64');
    }

    private estimateRows(vizSpec: ParsedVizSpec, dataSource: DataSource): number {
        // Simplified estimation
        // In production, use table statistics
        if (vizSpec._parsed.hasAggregation) {
            return 1000; // Aggregated queries typically return fewer rows
        }
        return 10000; // Default estimate
    }
}
