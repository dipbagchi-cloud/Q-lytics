/**
 * Query Engine
 * 
 * Main orchestrator for the VizSpec → QueryPlan → ResultFrame pipeline
 */

import { VizSpec, QueryPlan, ResultFrame, DataSource } from '@tableau-replica/types';
import { VizSpecParser } from './parser/viz-spec-parser';
import { QueryPlanner } from './planner/query-planner';
import { QueryExecutor } from './executor/query-executor';

export interface QueryEngineOptions {
    cacheEnabled?: boolean;
    cacheTTL?: number; // seconds
    maxRows?: number;
    timeout?: number; // milliseconds
}

export class QueryEngine {
    private parser: VizSpecParser;
    private planner: QueryPlanner;
    private executor: QueryExecutor;
    private options: QueryEngineOptions;

    constructor(options: QueryEngineOptions = {}) {
        this.options = {
            cacheEnabled: options.cacheEnabled ?? true,
            cacheTTL: options.cacheTTL ?? 300, // 5 minutes default
            maxRows: options.maxRows ?? 1000000,
            timeout: options.timeout ?? 30000, // 30 seconds default
        };

        this.parser = new VizSpecParser();
        this.planner = new QueryPlanner();
        this.executor = new QueryExecutor(this.options);
    }

    /**
     * Execute a VizSpec and return the result
     */
    async execute(
        vizSpec: VizSpec,
        dataSource: DataSource,
        userContext?: any
    ): Promise<ResultFrame> {
        const startTime = Date.now();

        try {
            // Step 1: Parse and validate VizSpec
            const parsedSpec = this.parser.parse(vizSpec);

            // Step 2: Generate QueryPlan
            const queryPlan = await this.planner.plan(parsedSpec, dataSource, userContext);

            // Step 3: Execute query and get ResultFrame
            const resultFrame = await this.executor.execute(queryPlan, dataSource);

            // Add execution metadata
            resultFrame.executionTime = Date.now() - startTime;

            return resultFrame;
        } catch (error) {
            throw new Error(`Query execution failed: ${error.message}`);
        }
    }

    /**
     * Generate QueryPlan without executing
     */
    async plan(
        vizSpec: VizSpec,
        dataSource: DataSource,
        userContext?: any
    ): Promise<QueryPlan> {
        const parsedSpec = this.parser.parse(vizSpec);
        return this.planner.plan(parsedSpec, dataSource, userContext);
    }

    /**
     * Validate a VizSpec
     */
    validate(vizSpec: VizSpec): { valid: boolean; errors: string[] } {
        try {
            this.parser.parse(vizSpec);
            return { valid: true, errors: [] };
        } catch (error) {
            return { valid: false, errors: [error.message] };
        }
    }

    /**
     * Get distinct values for a field (for filter dropdowns)
     */
    async getDistinctValues(
        dataSource: DataSource,
        fieldName: string,
        filters?: any[],
        limit: number = 1000
    ): Promise<any[]> {
        // Create a simple VizSpec to get distinct values
        const vizSpec: Partial<VizSpec> = {
            id: 'temp-distinct',
            type: 'worksheet',
            dataSource: dataSource.id,
            shelves: {
                rows: [{ field: fieldName, aggregation: 'none' }],
                columns: [],
                filters: [],
                marks: {},
            },
        };

        const queryPlan = await this.planner.plan(vizSpec as VizSpec, dataSource);

        // Modify query to get distinct values
        queryPlan.query.select = [{ field: fieldName, alias: 'value' }];
        queryPlan.query.groupBy = [fieldName];
        queryPlan.query.orderBy = [{ field: fieldName, direction: 'asc' }];
        queryPlan.query.limit = limit;

        const result = await this.executor.execute(queryPlan, dataSource);

        return result.data.map(row => row[0]);
    }

    /**
     * Get field statistics (min, max, avg, count, etc.)
     */
    async getFieldStats(
        dataSource: DataSource,
        fieldName: string,
        filters?: any[]
    ): Promise<{
        min?: number;
        max?: number;
        avg?: number;
        count: number;
        distinctCount: number;
    }> {
        const vizSpec: Partial<VizSpec> = {
            id: 'temp-stats',
            type: 'worksheet',
            dataSource: dataSource.id,
            shelves: {
                rows: [],
                columns: [],
                filters: [],
                marks: {},
            },
        };

        const queryPlan = await this.planner.plan(vizSpec as VizSpec, dataSource);

        // Build stats query
        queryPlan.query.select = [
            { field: fieldName, aggregation: 'min', alias: 'min' },
            { field: fieldName, aggregation: 'max', alias: 'max' },
            { field: fieldName, aggregation: 'avg', alias: 'avg' },
            { field: fieldName, aggregation: 'count', alias: 'count' },
            { field: fieldName, aggregation: 'countd', alias: 'distinctCount' },
        ];

        const result = await this.executor.execute(queryPlan, dataSource);

        if (result.data.length === 0) {
            return { count: 0, distinctCount: 0 };
        }

        const row = result.data[0];
        return {
            min: row[0],
            max: row[1],
            avg: row[2],
            count: row[3],
            distinctCount: row[4],
        };
    }

    /**
     * Explain query (get SQL and execution plan)
     */
    async explain(
        vizSpec: VizSpec,
        dataSource: DataSource,
        userContext?: any
    ): Promise<{
        sql: string;
        plan: QueryPlan;
        estimatedRows?: number;
        estimatedCost?: number;
    }> {
        const parsedSpec = this.parser.parse(vizSpec);
        const queryPlan = await this.planner.plan(parsedSpec, dataSource, userContext);

        return {
            sql: queryPlan.query.sql || '',
            plan: queryPlan,
            estimatedRows: queryPlan.estimatedRows,
            estimatedCost: queryPlan.estimatedCost,
        };
    }
}
