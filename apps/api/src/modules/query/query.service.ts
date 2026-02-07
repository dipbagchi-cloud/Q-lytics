import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { QueryEngine } from '@tableau-replica/query-engine';
import { VizSpec, ResultFrame } from '@tableau-replica/types';
import { CsvConnector } from '../datasources/connectors/csv.connector';

@Injectable()
export class QueryService {
    private queryEngine: QueryEngine;

    constructor(
        private prisma: PrismaService,
        private csvConnector: CsvConnector,
    ) {
        this.queryEngine = new QueryEngine({
            cacheEnabled: true,
            cacheTTL: 300,
            maxRows: 1000000,
            timeout: 30000,
        });
    }

    /**
     * Execute a VizSpec query
     */
    async execute(
        vizSpec: VizSpec,
        dataSourceId: string,
        tenantId: string,
        userContext: any,
    ): Promise<ResultFrame> {
        // Get data source
        const dataSource = await this.prisma.dataSource.findFirst({
            where: {
                id: dataSourceId,
                tenantId,
            },
        });

        if (!dataSource) {
            throw new Error('Data source not found');
        }

        // For CSV, execute query directly using CSV connector
        if (dataSource.connectionType === 'csv') {
            return this.executeCsvQuery(vizSpec, dataSource, userContext);
        }

        // For other types, use query engine
        throw new Error(`Unsupported connection type: ${dataSource.connectionType}`);
    }

    /**
     * Execute query against CSV data source
     */
    private async executeCsvQuery(
        vizSpec: VizSpec,
        dataSource: any,
        userContext: any,
    ): Promise<ResultFrame> {
        const startTime = Date.now();

        try {
            // Parse VizSpec to extract query requirements
            const query = this.vizSpecToQuery(vizSpec);

            // Execute query using CSV connector
            const result = await this.csvConnector.executeQuery(
                dataSource.connectionConfig,
                query,
            );

            // Build ResultFrame
            const resultFrame: ResultFrame = {
                id: `rf-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                queryPlanId: `qp-${Date.now()}`,
                columns: result.columns.map(col => ({
                    name: col,
                    dataType: 'string', // TODO: Infer from data
                    role: 'dimension',
                })),
                data: result.data,
                rowCount: result.data.length,
                executionTime: Date.now() - startTime,
                cacheHit: false,
            };

            return resultFrame;
        } catch (error) {
            throw new Error(`Query execution failed: ${error.message}`);
        }
    }

    /**
     * Convert VizSpec to simple query object
     */
    private vizSpecToQuery(vizSpec: VizSpec): any {
        const query: any = {};

        if (vizSpec.type === 'worksheet' && vizSpec.shelves) {
            // Extract selected fields
            const selectedFields: string[] = [];

            if (vizSpec.shelves.rows) {
                vizSpec.shelves.rows.forEach(field => selectedFields.push(field.field));
            }

            if (vizSpec.shelves.columns) {
                vizSpec.shelves.columns.forEach(field => selectedFields.push(field.field));
            }

            query.select = selectedFields;

            // Extract filters
            if (vizSpec.filters && vizSpec.filters.length > 0) {
                query.where = vizSpec.filters.map(filter => ({
                    field: filter.field,
                    operator: filter.operator,
                    value: filter.values || filter.range,
                }));
            }

            // Extract sorts
            if (vizSpec.sorts && vizSpec.sorts.length > 0) {
                query.orderBy = vizSpec.sorts.map(sort => ({
                    field: sort.field,
                    direction: sort.direction,
                }));
            }

            // Set limit
            query.limit = 10000; // Default limit
        }

        return query;
    }

    /**
     * Get distinct values for a field
     */
    async getDistinctValues(
        dataSourceId: string,
        fieldName: string,
        tenantId: string,
        limit: number = 1000,
    ): Promise<any[]> {
        const dataSource = await this.prisma.dataSource.findFirst({
            where: {
                id: dataSourceId,
                tenantId,
            },
        });

        if (!dataSource) {
            throw new Error('Data source not found');
        }

        if (dataSource.connectionType === 'csv') {
            return this.csvConnector.getDistinctValues(
                dataSource.connectionConfig,
                fieldName,
                limit,
            );
        }

        throw new Error(`Unsupported connection type: ${dataSource.connectionType}`);
    }

    /**
     * Get field statistics
     */
    async getFieldStats(
        dataSourceId: string,
        fieldName: string,
        tenantId: string,
    ): Promise<any> {
        const dataSource = await this.prisma.dataSource.findFirst({
            where: {
                id: dataSourceId,
                tenantId,
            },
        });

        if (!dataSource) {
            throw new Error('Data source not found');
        }

        if (dataSource.connectionType === 'csv') {
            return this.csvConnector.getFieldStats(
                dataSource.connectionConfig,
                fieldName,
            );
        }

        throw new Error(`Unsupported connection type: ${dataSource.connectionType}`);
    }

    /**
     * Explain query (get SQL/plan)
     */
    async explain(
        vizSpec: VizSpec,
        dataSourceId: string,
        tenantId: string,
        userContext: any,
    ): Promise<any> {
        const dataSource = await this.prisma.dataSource.findFirst({
            where: {
                id: dataSourceId,
                tenantId,
            },
        });

        if (!dataSource) {
            throw new Error('Data source not found');
        }

        // For CSV, return the query object
        if (dataSource.connectionType === 'csv') {
            return {
                query: this.vizSpecToQuery(vizSpec),
                dataSource: {
                    type: 'csv',
                    config: dataSource.connectionConfig,
                },
            };
        }

        throw new Error(`Unsupported connection type: ${dataSource.connectionType}`);
    }
}
