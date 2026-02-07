/**
 * VizSpec Parser
 * 
 * Parses and validates VizSpec before query planning
 */

import { VizSpec, ShelfField, FieldMetadata } from '@tableau-replica/types';

export interface ParsedVizSpec extends VizSpec {
    // Additional parsed metadata
    _parsed: {
        allFields: string[]; // All fields used in the viz
        dimensions: string[]; // Fields on rows/columns as dimensions
        measures: string[]; // Fields on rows/columns as measures
        filters: string[]; // Fields used in filters
        hasAggregation: boolean; // Whether any aggregation is used
        requiresGroupBy: boolean; // Whether GROUP BY is needed
    };
}

export class VizSpecParser {
    /**
     * Parse and validate a VizSpec
     */
    parse(vizSpec: VizSpec): ParsedVizSpec {
        // Validate required fields
        this.validateRequired(vizSpec);

        // Validate structure
        this.validateStructure(vizSpec);

        // Extract metadata
        const parsed = this.extractMetadata(vizSpec);

        return {
            ...vizSpec,
            _parsed: parsed,
        } as ParsedVizSpec;
    }

    private validateRequired(vizSpec: VizSpec): void {
        if (!vizSpec.id) {
            throw new Error('VizSpec must have an id');
        }

        if (!vizSpec.type) {
            throw new Error('VizSpec must have a type');
        }

        if (!vizSpec.dataSource) {
            throw new Error('VizSpec must have a dataSource');
        }

        if (vizSpec.type === 'worksheet' && !vizSpec.shelves) {
            throw new Error('Worksheet VizSpec must have shelves');
        }
    }

    private validateStructure(vizSpec: VizSpec): void {
        if (vizSpec.type === 'worksheet') {
            // Validate shelves
            if (!vizSpec.shelves) {
                throw new Error('Worksheet must have shelves');
            }

            // At least one field on rows or columns
            const hasFields =
                (vizSpec.shelves.rows && vizSpec.shelves.rows.length > 0) ||
                (vizSpec.shelves.columns && vizSpec.shelves.columns.length > 0);

            if (!hasFields) {
                throw new Error('Worksheet must have at least one field on rows or columns');
            }
        }

        if (vizSpec.type === 'dashboard') {
            if (!vizSpec.layout) {
                throw new Error('Dashboard must have a layout');
            }
        }

        if (vizSpec.type === 'story') {
            if (!vizSpec.storyPoints || vizSpec.storyPoints.length === 0) {
                throw new Error('Story must have at least one story point');
            }
        }
    }

    private extractMetadata(vizSpec: VizSpec): ParsedVizSpec['_parsed'] {
        const allFields = new Set<string>();
        const dimensions = new Set<string>();
        const measures = new Set<string>();
        const filters = new Set<string>();
        let hasAggregation = false;

        if (vizSpec.type === 'worksheet' && vizSpec.shelves) {
            // Extract from rows
            if (vizSpec.shelves.rows) {
                vizSpec.shelves.rows.forEach(field => {
                    allFields.add(field.field);
                    if (field.aggregation && field.aggregation !== 'none') {
                        measures.add(field.field);
                        hasAggregation = true;
                    } else {
                        dimensions.add(field.field);
                    }
                });
            }

            // Extract from columns
            if (vizSpec.shelves.columns) {
                vizSpec.shelves.columns.forEach(field => {
                    allFields.add(field.field);
                    if (field.aggregation && field.aggregation !== 'none') {
                        measures.add(field.field);
                        hasAggregation = true;
                    } else {
                        dimensions.add(field.field);
                    }
                });
            }

            // Extract from marks
            if (vizSpec.shelves.marks) {
                Object.values(vizSpec.shelves.marks).forEach(markFields => {
                    if (Array.isArray(markFields)) {
                        markFields.forEach(field => {
                            allFields.add(field.field);
                            if (field.aggregation && field.aggregation !== 'none') {
                                measures.add(field.field);
                                hasAggregation = true;
                            } else {
                                dimensions.add(field.field);
                            }
                        });
                    }
                });
            }

            // Extract from filters
            if (vizSpec.shelves.filters) {
                vizSpec.shelves.filters.forEach(field => {
                    allFields.add(field.field);
                    filters.add(field.field);
                });
            }

            // Extract from explicit filters
            if (vizSpec.filters) {
                vizSpec.filters.forEach(filter => {
                    allFields.add(filter.field);
                    filters.add(filter.field);
                });
            }
        }

        const requiresGroupBy = hasAggregation && dimensions.size > 0;

        return {
            allFields: Array.from(allFields),
            dimensions: Array.from(dimensions),
            measures: Array.from(measures),
            filters: Array.from(filters),
            hasAggregation,
            requiresGroupBy,
        };
    }

    /**
     * Get all shelf fields from a VizSpec
     */
    getShelfFields(vizSpec: VizSpec): ShelfField[] {
        const fields: ShelfField[] = [];

        if (vizSpec.type === 'worksheet' && vizSpec.shelves) {
            if (vizSpec.shelves.rows) {
                fields.push(...vizSpec.shelves.rows);
            }
            if (vizSpec.shelves.columns) {
                fields.push(...vizSpec.shelves.columns);
            }
            if (vizSpec.shelves.marks) {
                Object.values(vizSpec.shelves.marks).forEach(markFields => {
                    if (Array.isArray(markFields)) {
                        fields.push(...markFields);
                    }
                });
            }
        }

        return fields;
    }

    /**
     * Check if a field is used in the VizSpec
     */
    isFieldUsed(vizSpec: VizSpec, fieldName: string): boolean {
        const parsed = this.parse(vizSpec);
        return parsed._parsed.allFields.includes(fieldName);
    }

    /**
     * Get the aggregation for a field
     */
    getFieldAggregation(vizSpec: VizSpec, fieldName: string): string | undefined {
        const fields = this.getShelfFields(vizSpec);
        const field = fields.find(f => f.field === fieldName);
        return field?.aggregation;
    }
}
