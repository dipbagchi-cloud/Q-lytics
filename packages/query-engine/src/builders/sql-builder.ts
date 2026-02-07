/**
 * SQL Builder Base Class
 * 
 * Abstract base for database-specific SQL builders
 */

import { Query } from '@tableau-replica/types';

export abstract class SQLBuilder {
    abstract build(query: Query): string;
}
