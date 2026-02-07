import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { Prisma } from '@prisma/client';

export interface CreateWorkbookDto {
    name: string;
    description?: string;
    projectId?: string;
    spec: any; // The workbook JSON state
}

export interface UpdateWorkbookDto {
    name?: string;
    description?: string;
    spec?: any;
    isPublished?: boolean;
}

@Injectable()
export class WorkbooksService {
    constructor(private prisma: PrismaService) { }

    async create(userId: string, tenantId: string, siteId: string, dto: CreateWorkbookDto) {
        // 1. Create the Workbook container
        // Note: ProjectId is required in current schema, so we need a valid project.
        // If dto.projectId is missing, we might need a default project or fail.
        // For alpha, we'll assume a default project exists or create one if needed?
        // Or fail if required. Let's assume frontend sends a projectId or we use a "Personal" project logic.

        // Hack for Alpha: Find ANY project for this user to attach to
        let projectId = dto.projectId;
        if (!projectId) {
            const defaultProject = await this.prisma.project.findFirst({
                where: { tenantId, ownerId: userId }
            });
            projectId = defaultProject?.id;

            if (!projectId) {
                // Create a default project
                const newProject = await this.prisma.project.create({
                    data: {
                        tenantId,
                        siteId,
                        name: 'Default Project',
                        ownerId: userId,
                    }
                });
                projectId = newProject.id;
            }
        }

        const workbook = await this.prisma.workbook.create({
            data: {
                tenantId,
                siteId,
                projectId,
                name: dto.name,
                description: dto.description,
                ownerId: userId,
                versions: {
                    create: {
                        versionNumber: 1,
                        spec: dto.spec || {},
                        isCurrent: true,
                        createdBy: userId,
                        changeNote: 'Initial creation',
                    }
                }
            },
            include: { versions: true }
        });

        // Update currentVersionId
        const versionId = workbook.versions[0].id;
        await this.prisma.workbook.update({
            where: { id: workbook.id },
            data: { currentVersionId: versionId }
        });

        return this.findOne(workbook.id, tenantId);
    }

    async findAll(tenantId: string, siteId?: string) {
        return this.prisma.workbook.findMany({
            where: {
                tenantId,
                ...(siteId && { siteId }),
            },
            include: {
                owner: {
                    select: { id: true, username: true, displayName: true }
                },
                project: {
                    select: { id: true, name: true }
                }
            },
            orderBy: { updatedAt: 'desc' }
        });
    }

    async findOne(id: string, tenantId: string) {
        // Find workbook and its CURRENT version spec
        const workbook = await this.prisma.workbook.findFirst({
            where: { id, tenantId },
            include: {
                owner: true,
                project: true,
                versions: {
                    where: { isCurrent: true },
                    take: 1
                }
            }
        });

        if (!workbook) {
            throw new NotFoundException('Workbook not found');
        }

        // Flatten the structure for frontend
        const currentVersion = workbook.versions[0];
        return {
            ...workbook,
            spec: currentVersion?.spec || {}, // Expose spec at top level
            currentVersion: undefined, // Hide raw version if not needed
        };
    }

    async update(id: string, tenantId: string, userId: string, dto: UpdateWorkbookDto) {
        const workbook = await this.findOne(id, tenantId);

        // Update basic fields
        if (dto.name || dto.description || dto.isPublished !== undefined) {
            await this.prisma.workbook.update({
                where: { id },
                data: {
                    name: dto.name,
                    description: dto.description,
                    isPublished: dto.isPublished,
                }
            });
        }

        // If spec is updated, create new version
        if (dto.spec) {
            // Get last version number
            const lastVersion = await this.prisma.workbookVersion.findFirst({
                where: { workbookId: id },
                orderBy: { versionNumber: 'desc' }
            });
            const nextVersion = (lastVersion?.versionNumber || 0) + 1;

            // Unset current flag on old versions (though validation might not enforce single true)
            await this.prisma.workbookVersion.updateMany({
                where: { workbookId: id },
                data: { isCurrent: false }
            });

            const newVersion = await this.prisma.workbookVersion.create({
                data: {
                    workbookId: id,
                    versionNumber: nextVersion,
                    spec: dto.spec,
                    isCurrent: true,
                    createdBy: userId,
                    changeNote: 'Updated via API',
                }
            });

            await this.prisma.workbook.update({
                where: { id },
                data: { currentVersionId: newVersion.id }
            });
        }

        return this.findOne(id, tenantId);
    }

    async remove(id: string, tenantId: string) {
        const workbook = await this.prisma.workbook.findFirst({ where: { id, tenantId } });
        if (!workbook) throw new NotFoundException('Workbook not found');

        return this.prisma.workbook.delete({ where: { id } });
    }
}
