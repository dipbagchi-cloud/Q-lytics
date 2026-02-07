/**
 * ResultFrame Builder
 * 
 * Builds ResultFrame from query results
 */

import { QueryPlan, ResultFrame, ColumnMetadata } from '@tableau-replica/types';

export class ResultFrameBuilder {
    /**
     * Build a ResultFrame from raw query results
     */
    static build(
        queryPlan: QueryPlan,
        rows: any[][],
        columns: any[]
    ): ResultFrame {
        const columnMetadata: ColumnMetadata[] = columns.map((col, index) => ({
            name: col.name || `col_${index}`,
            dataType: col.dataType || 'string',
            role: col.role || 'dimension',
            aggregation: col.aggregation,
            format: col.format,
        }));

        return {
            id: `rf-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            queryPlanId: queryPlan.id,
            columns: columnMetadata,
            data: rows,
            rowCount: rows.length,
            executionTime: 0, // Will be set by executor
            cacheHit: false, // Will be set by executor
        };
    }

    /**
     * Convert ResultFrame to CSV
     */
    static toCSV(resultFrame: ResultFrame): string {
        const header = resultFrame.columns.map(col => col.name).join(',');
        const rows = resultFrame.data.map(row => row.join(',')).join('\n');
        return `${header}\n${rows}`;
    }

    /**
     * Convert ResultFrame to JSON
     */
    static toJSON(resultFrame: ResultFrame): any[] {
        return resultFrame.data.map(row => {
            const obj: any = {};
            resultFrame.columns.forEach((col, index) => {
                obj[col.name] = row[index];
            });
            return obj;
        });
    }
}
