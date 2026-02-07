import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { parse } from 'csv-parse/sync';

export interface CsvConnectionConfig {
    filePath: string;
    hasHeader?: boolean;
    delimiter?: string;
    encoding?: string;
}

export interface FieldMetadata {
    name: string;
    dataType: 'string' | 'number' | 'boolean' | 'date';
    role: 'dimension' | 'measure';
    sampleValues: any[];
}

export interface SchemaInfo {
    fields: FieldMetadata[];
    rowCount: number;
    sampleData: any[][];
}

@Injectable()
export class CsvConnector {
    /**
     * Test CSV connection
     */
    async testConnection(config: CsvConnectionConfig): Promise<{ success: boolean; message: string }> {
        try {
            // Check if file exists
            await fs.access(config.filePath);

            // Try to read first few lines
            const content = await fs.readFile(config.filePath, { encoding: config.encoding || 'utf-8' });
            const lines = content.split('\n').slice(0, 10);

            if (lines.length === 0) {
                return { success: false, message: 'File is empty' };
            }

            // Try to parse
            const records = parse(lines.join('\n'), {
                delimiter: config.delimiter || ',',
                columns: config.hasHeader !== false,
                skip_empty_lines: true,
            });

            if (records.length === 0) {
                return { success: false, message: 'No data found in file' };
            }

            return { success: true, message: 'Connection successful' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    /**
     * Get schema information from CSV
     */
    async getSchema(config: CsvConnectionConfig): Promise<SchemaInfo> {
        try {
            // Read entire file
            const content = await fs.readFile(config.filePath, { encoding: config.encoding || 'utf-8' });

            // Parse CSV
            const records = parse(content, {
                delimiter: config.delimiter || ',',
                columns: config.hasHeader !== false,
                skip_empty_lines: true,
                relax_column_count: true,
            });

            if (records.length === 0) {
                throw new Error('No data found in CSV file');
            }

            // Get column names
            const firstRecord = records[0];
            const columnNames = Object.keys(firstRecord);

            // Infer field types by sampling data
            const fields: FieldMetadata[] = columnNames.map(name => {
                const sampleValues = records
                    .slice(0, Math.min(100, records.length))
                    .map(record => record[name])
                    .filter(val => val !== null && val !== undefined && val !== '');

                const dataType = this.inferDataType(sampleValues);
                const role = dataType === 'number' ? 'measure' : 'dimension';

                return {
                    name,
                    dataType,
                    role,
                    sampleValues: sampleValues.slice(0, 10),
                };
            });

            // Get sample data (first 100 rows)
            const sampleData = records.slice(0, 100).map(record =>
                columnNames.map(name => record[name])
            );

            return {
                fields,
                rowCount: records.length,
                sampleData,
            };
        } catch (error) {
            throw new Error(`Failed to get schema: ${error.message}`);
        }
    }

    /**
     * Preview data from CSV
     */
    async previewData(config: CsvConnectionConfig, limit: number = 100): Promise<any[]> {
        try {
            const content = await fs.readFile(config.filePath, { encoding: config.encoding || 'utf-8' });

            const records = parse(content, {
                delimiter: config.delimiter || ',',
                columns: config.hasHeader !== false,
                skip_empty_lines: true,
                relax_column_count: true,
                to: limit,
            });

            return records;
        } catch (error) {
            throw new Error(`Failed to preview data: ${error.message}`);
        }
    }

    /**
     * Execute query against CSV
     */
    async executeQuery(config: CsvConnectionConfig, query: {
        select?: string[];
        where?: any[];
        orderBy?: any[];
        limit?: number;
        offset?: number;
    }): Promise<{ data: any[][]; columns: string[] }> {
        try {
            // Read and parse CSV
            const content = await fs.readFile(config.filePath, { encoding: config.encoding || 'utf-8' });

            let records = parse(content, {
                delimiter: config.delimiter || ',',
                columns: config.hasHeader !== false,
                skip_empty_lines: true,
                relax_column_count: true,
            });

            // Get all column names
            const allColumns = records.length > 0 ? Object.keys(records[0]) : [];

            // Apply SELECT (column filtering)
            const selectedColumns = query.select && query.select.length > 0
                ? query.select
                : allColumns;

            // Apply WHERE (row filtering)
            if (query.where && query.where.length > 0) {
                records = records.filter(record => {
                    return query.where!.every(condition => {
                        const value = record[condition.field];
                        return this.evaluateCondition(value, condition.operator, condition.value);
                    });
                });
            }

            // Apply ORDER BY
            if (query.orderBy && query.orderBy.length > 0) {
                records.sort((a, b) => {
                    for (const sort of query.orderBy!) {
                        const aVal = a[sort.field];
                        const bVal = b[sort.field];

                        if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
                        if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
                    }
                    return 0;
                });
            }

            // Apply OFFSET
            if (query.offset) {
                records = records.slice(query.offset);
            }

            // Apply LIMIT
            if (query.limit) {
                records = records.slice(0, query.limit);
            }

            // Convert to array format
            const data = records.map(record =>
                selectedColumns.map(col => record[col])
            );

            return {
                data,
                columns: selectedColumns,
            };
        } catch (error) {
            throw new Error(`Failed to execute query: ${error.message}`);
        }
    }

    /**
     * Get distinct values for a field
     */
    async getDistinctValues(config: CsvConnectionConfig, fieldName: string, limit: number = 1000): Promise<any[]> {
        try {
            const content = await fs.readFile(config.filePath, { encoding: config.encoding || 'utf-8' });

            const records = parse(content, {
                delimiter: config.delimiter || ',',
                columns: config.hasHeader !== false,
                skip_empty_lines: true,
            });

            const values = new Set<any>();
            for (const record of records) {
                if (values.size >= limit) break;
                const value = record[fieldName];
                if (value !== null && value !== undefined && value !== '') {
                    values.add(value);
                }
            }

            return Array.from(values).sort();
        } catch (error) {
            throw new Error(`Failed to get distinct values: ${error.message}`);
        }
    }

    /**
     * Get field statistics
     */
    async getFieldStats(config: CsvConnectionConfig, fieldName: string): Promise<{
        min?: number;
        max?: number;
        avg?: number;
        count: number;
        distinctCount: number;
    }> {
        try {
            const content = await fs.readFile(config.filePath, { encoding: config.encoding || 'utf-8' });

            const records = parse(content, {
                delimiter: config.delimiter || ',',
                columns: config.hasHeader !== false,
                skip_empty_lines: true,
            });

            const values: number[] = [];
            const distinctValues = new Set<any>();

            for (const record of records) {
                const value = record[fieldName];
                if (value !== null && value !== undefined && value !== '') {
                    distinctValues.add(value);
                    const numValue = parseFloat(value);
                    if (!isNaN(numValue)) {
                        values.push(numValue);
                    }
                }
            }

            const stats: any = {
                count: values.length,
                distinctCount: distinctValues.size,
            };

            if (values.length > 0) {
                stats.min = Math.min(...values);
                stats.max = Math.max(...values);
                stats.avg = values.reduce((a, b) => a + b, 0) / values.length;
            }

            return stats;
        } catch (error) {
            throw new Error(`Failed to get field stats: ${error.message}`);
        }
    }

    /**
     * Infer data type from sample values
     */
    private inferDataType(values: any[]): 'string' | 'number' | 'boolean' | 'date' {
        if (values.length === 0) return 'string';

        // Check if all values are numbers
        const numericCount = values.filter(v => !isNaN(parseFloat(v))).length;
        if (numericCount / values.length > 0.9) {
            return 'number';
        }

        // Check if all values are booleans
        const booleanCount = values.filter(v =>
            v.toLowerCase() === 'true' ||
            v.toLowerCase() === 'false' ||
            v === '0' ||
            v === '1'
        ).length;
        if (booleanCount / values.length > 0.9) {
            return 'boolean';
        }

        // Check if all values are dates
        const dateCount = values.filter(v => !isNaN(Date.parse(v))).length;
        if (dateCount / values.length > 0.9) {
            return 'date';
        }

        return 'string';
    }

    /**
     * Evaluate a filter condition
     */
    private evaluateCondition(value: any, operator: string, compareValue: any): boolean {
        switch (operator) {
            case 'equals':
                return value == compareValue;
            case 'not_equals':
                return value != compareValue;
            case 'less_than':
                return parseFloat(value) < parseFloat(compareValue);
            case 'less_than_or_equal':
                return parseFloat(value) <= parseFloat(compareValue);
            case 'greater_than':
                return parseFloat(value) > parseFloat(compareValue);
            case 'greater_than_or_equal':
                return parseFloat(value) >= parseFloat(compareValue);
            case 'contains':
                return String(value).toLowerCase().includes(String(compareValue).toLowerCase());
            case 'not_contains':
                return !String(value).toLowerCase().includes(String(compareValue).toLowerCase());
            case 'starts_with':
                return String(value).toLowerCase().startsWith(String(compareValue).toLowerCase());
            case 'ends_with':
                return String(value).toLowerCase().endsWith(String(compareValue).toLowerCase());
            case 'in':
                return Array.isArray(compareValue) && compareValue.includes(value);
            case 'not_in':
                return Array.isArray(compareValue) && !compareValue.includes(value);
            default:
                return true;
        }
    }
}
