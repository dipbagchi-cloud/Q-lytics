import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CsvConnector } from './connectors/csv.connector';

export interface CreateDataSourceDto {
    name: string;
    description?: string;
    projectId?: string;
    connectionType: string;
    connectionConfig: any;
    isExtract?: boolean;
}

export interface UpdateDataSourceDto {
    name?: string;
    description?: string;
    connectionConfig?: any;
    isCertified?: boolean;
    certificationNote?: string;
    tags?: string[];
}

@Injectable()
export class DataSourcesService {
    constructor(
        private prisma: PrismaService,
        private csvConnector: CsvConnector,
    ) { }

    async create(userId: string, tenantId: string, siteId: string, dto: CreateDataSourceDto) {
        // Validate connection
        await this.validateConnection(dto.connectionType, dto.connectionConfig);

        // Create data source
        const dataSource = await this.prisma.dataSource.create({
            data: {
                tenantId,
                siteId,
                projectId: dto.projectId,
                name: dto.name,
                description: dto.description,
                connectionType: dto.connectionType,
                connectionConfig: dto.connectionConfig,
                isExtract: dto.isExtract || false,
                ownerId: userId,
                isPublished: false,
                isCertified: false,
            },
        });

        // Log audit event
        await this.prisma.auditLog.create({
            data: {
                tenantId,
                siteId,
                userId,
                action: 'create',
                resource: 'datasource',
                resourceId: dataSource.id,
                success: true,
                timestamp: new Date(),
            },
        });

        return dataSource;
    }

    async findAll(tenantId: string, siteId?: string) {
        return this.prisma.dataSource.findMany({
            where: {
                tenantId,
                ...(siteId && { siteId }),
            },
            include: {
                owner: {
                    select: {
                        id: true,
                        username: true,
                        displayName: true,
                    },
                },
                project: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async findOne(id: string, tenantId: string) {
        const dataSource = await this.prisma.dataSource.findFirst({
            where: {
                id,
                tenantId,
            },
            include: {
                owner: true,
                project: true,
                qualityWarnings: true,
                rlsRules: true,
            },
        });

        if (!dataSource) {
            throw new NotFoundException('Data source not found');
        }

        return dataSource;
    }

    async update(id: string, tenantId: string, userId: string, dto: UpdateDataSourceDto) {
        const dataSource = await this.findOne(id, tenantId);

        const updated = await this.prisma.dataSource.update({
            where: { id },
            data: {
                name: dto.name,
                description: dto.description,
                connectionConfig: dto.connectionConfig,
                isCertified: dto.isCertified,
                certificationNote: dto.certificationNote,
                tags: dto.tags,
            },
        });

        // Log audit event
        await this.prisma.auditLog.create({
            data: {
                tenantId,
                userId,
                action: 'update',
                resource: 'datasource',
                resourceId: id,
                success: true,
                timestamp: new Date(),
            },
        });

        return updated;
    }

    async remove(id: string, tenantId: string, userId: string) {
        const dataSource = await this.findOne(id, tenantId);

        await this.prisma.dataSource.delete({
            where: { id },
        });

        // Log audit event
        await this.prisma.auditLog.create({
            data: {
                tenantId,
                userId,
                action: 'delete',
                resource: 'datasource',
                resourceId: id,
                success: true,
                timestamp: new Date(),
            },
        });

        return { message: 'Data source deleted successfully' };
    }

    async testConnection(connectionType: string, connectionConfig: any) {
        return this.validateConnection(connectionType, connectionConfig);
    }

    async getSchema(id: string, tenantId: string) {
        const dataSource = await this.findOne(id, tenantId);

        switch (dataSource.connectionType) {
            case 'csv':
                return this.csvConnector.getSchema(dataSource.connectionConfig);
            default:
                throw new Error(`Unsupported connection type: ${dataSource.connectionType}`);
        }
    }

    async previewData(id: string, tenantId: string, limit: number = 100) {
        const dataSource = await this.findOne(id, tenantId);

        switch (dataSource.connectionType) {
            case 'csv':
                return this.csvConnector.previewData(dataSource.connectionConfig, limit);
            default:
                throw new Error(`Unsupported connection type: ${dataSource.connectionType}`);
        }
    }

    private async validateConnection(connectionType: string, connectionConfig: any) {
        switch (connectionType) {
            case 'csv':
                return this.csvConnector.testConnection(connectionConfig);
            default:
                throw new Error(`Unsupported connection type: ${connectionType}`);
        }
    }
}
