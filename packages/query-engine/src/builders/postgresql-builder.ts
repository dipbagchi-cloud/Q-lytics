/**
 * PostgreSQL SQL Builder
 * 
 * Builds PostgreSQL-compatible SQL from Query structure
 */

import {
    Query,
    SelectClause,
    WhereClause,
    OrderByClause,
    FilterOperator,
} from '@tableau-replica/types';

export class PostgreSQLBuilder {
    /**
     * Build SQL from Query structure
     */
    build(query: Query): string {
        const parts: string[] = [];

        // SELECT
        parts.push(this.buildSelect(query.select || []));

        // FROM
        if (query.from && query.from.length > 0) {
            parts.push(this.buildFrom(query.from));
        }

        // WHERE
        if (query.where && query.where.length > 0) {
            parts.push(this.buildWhere(query.where));
        }

        // GROUP BY
        if (query.groupBy && query.groupBy.length > 0) {
            parts.push(this.buildGroupBy(query.groupBy));
        }

        // HAVING
        if (query.having && query.having.length > 0) {
            parts.push(this.buildHaving(query.having));
        }

        // ORDER BY
        if (query.orderBy && query.orderBy.length > 0) {
            parts.push(this.buildOrderBy(query.orderBy));
        }

        // LIMIT
        if (query.limit) {
            parts.push(`LIMIT ${query.limit}`);
        }

        // OFFSET
        if (query.offset) {
            parts.push(`OFFSET ${query.offset}`);
        }

        return parts.join('\n');
    }

    private buildSelect(selectClauses: SelectClause[]): string {
        if (selectClauses.length === 0) {
            return 'SELECT *';
        }

        const columns = selectClauses.map(clause => {
            let column = '';

            if (clause.expression) {
                // Use expression directly
                column = clause.expression;
            } else if (clause.aggregation) {
                // Apply aggregation
                column = this.buildAggregation(clause.field, clause.aggregation);
            } else {
                // Simple field
                column = this.quoteIdentifier(clause.field);
            }

            // Add alias if different from field name
            if (clause.alias && clause.alias !== clause.field) {
                column += ` AS ${this.quoteIdentifier(clause.alias)}`;
            }

            return column;
        });

        return `SELECT ${columns.join(', ')}`;
    }

    private buildAggregation(field: string, aggregation: string): string {
        const quotedField = this.quoteIdentifier(field);

        switch (aggregation.toLowerCase()) {
            case 'sum':
                return `SUM(${quotedField})`;
            case 'avg':
                return `AVG(${quotedField})`;
            case 'min':
                return `MIN(${quotedField})`;
            case 'max':
                return `MAX(${quotedField})`;
            case 'count':
                return `COUNT(${quotedField})`;
            case 'countd':
                return `COUNT(DISTINCT ${quotedField})`;
            case 'median':
                return `PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY ${quotedField})`;
            case 'stdev':
                return `STDDEV(${quotedField})`;
            case 'var':
                return `VARIANCE(${quotedField})`;
            default:
                return quotedField;
        }
    }

    private buildFrom(fromClauses: any[]): string {
        const tables = fromClauses.map(clause => {
            let table = this.quoteIdentifier(clause.table);

            if (clause.alias && clause.alias !== clause.table) {
                table += ` AS ${this.quoteIdentifier(clause.alias)}`;
            }

            return table;
        });

        return `FROM ${tables.join(', ')}`;
    }

    private buildWhere(whereClauses: WhereClause[]): string {
        if (whereClauses.length === 0) {
            return '';
        }

        const conditions = whereClauses.map((clause, index) => {
            const condition = this.buildCondition(clause);

            if (index === 0) {
                return condition;
            }

            const operator = clause.logicalOperator || 'AND';
            return `${operator} ${condition}`;
        });

        return `WHERE ${conditions.join(' ')}`;
    }

    private buildCondition(clause: WhereClause): string {
        const field = this.quoteIdentifier(clause.field);
        const operator = clause.operator;
        const value = clause.value;

        switch (operator) {
            case 'equals':
                return `${field} = ${this.formatValue(value)}`;
            case 'not_equals':
                return `${field} != ${this.formatValue(value)}`;
            case 'less_than':
                return `${field} < ${this.formatValue(value)}`;
            case 'less_than_or_equal':
                return `${field} <= ${this.formatValue(value)}`;
            case 'greater_than':
                return `${field} > ${this.formatValue(value)}`;
            case 'greater_than_or_equal':
                return `${field} >= ${this.formatValue(value)}`;
            case 'contains':
                return `${field} LIKE ${this.formatValue(`%${value}%`)}`;
            case 'not_contains':
                return `${field} NOT LIKE ${this.formatValue(`%${value}%`)}`;
            case 'starts_with':
                return `${field} LIKE ${this.formatValue(`${value}%`)}`;
            case 'ends_with':
                return `${field} LIKE ${this.formatValue(`%${value}`)}`;
            case 'in':
                if (Array.isArray(value)) {
                    const values = value.map(v => this.formatValue(v)).join(', ');
                    return `${field} IN (${values})`;
                }
                return `${field} IN (${this.formatValue(value)})`;
            case 'not_in':
                if (Array.isArray(value)) {
                    const values = value.map(v => this.formatValue(v)).join(', ');
                    return `${field} NOT IN (${values})`;
                }
                return `${field} NOT IN (${this.formatValue(value)})`;
            case 'between':
                if (Array.isArray(value) && value.length === 2) {
                    return `${field} BETWEEN ${this.formatValue(value[0])} AND ${this.formatValue(value[1])}`;
                }
                throw new Error('BETWEEN requires array of 2 values');
            case 'is_null':
                return `${field} IS NULL`;
            case 'is_not_null':
                return `${field} IS NOT NULL`;
            default:
                throw new Error(`Unsupported operator: ${operator}`);
        }
    }

    private buildGroupBy(groupByFields: string[]): string {
        const fields = groupByFields.map(field => this.quoteIdentifier(field));
        return `GROUP BY ${fields.join(', ')}`;
    }

    private buildHaving(havingClauses: WhereClause[]): string {
        const conditions = havingClauses.map(clause => this.buildCondition(clause));
        return `HAVING ${conditions.join(' AND ')}`;
    }

    private buildOrderBy(orderByClauses: OrderByClause[]): string {
        const orders = orderByClauses.map(clause => {
            const field = this.quoteIdentifier(clause.field);
            const direction = clause.direction.toUpperCase();
            return `${field} ${direction}`;
        });

        return `ORDER BY ${orders.join(', ')}`;
    }

    private quoteIdentifier(identifier: string): string {
        // PostgreSQL uses double quotes for identifiers
        // Escape any existing double quotes
        const escaped = identifier.replace(/"/g, '""');
        return `"${escaped}"`;
    }

    private formatValue(value: any): string {
        if (value === null || value === undefined) {
            return 'NULL';
        }

        if (typeof value === 'string') {
            // Escape single quotes
            const escaped = value.replace(/'/g, "''");
            return `'${escaped}'`;
        }

        if (typeof value === 'number') {
            return value.toString();
        }

        if (typeof value === 'boolean') {
            return value ? 'TRUE' : 'FALSE';
        }

        if (value instanceof Date) {
            return `'${value.toISOString()}'`;
        }

        // Default: convert to string
        return `'${String(value)}'`;
    }

    /**
     * Build a simple SELECT query for testing
     */
    buildSimple(table: string, columns: string[] = ['*'], limit?: number): string {
        const cols = columns.join(', ');
        let sql = `SELECT ${cols} FROM ${this.quoteIdentifier(table)}`;

        if (limit) {
            sql += ` LIMIT ${limit}`;
        }

        return sql;
    }
}
