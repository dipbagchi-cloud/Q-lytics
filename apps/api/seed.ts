import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create default tenant
    const tenant = await prisma.tenant.upsert({
        where: { slug: 'default' },
        update: {},
        create: {
            name: 'Default Organization',
            slug: 'default',
            isActive: true,
            licenseQuota: {
                creators: 10,
                explorers: 50,
                viewers: 100,
                guests: 20,
                maxStorageGB: 500,
                maxExtractSizeGB: 50,
            },
            settings: {
                allowSelfRegistration: false,
                allowedDomains: [],
                ssoEnabled: false,
                mfaRequired: false,
                sessionTimeoutMinutes: 60,
                passwordPolicy: {
                    minLength: 8,
                    requireUppercase: true,
                    requireLowercase: true,
                    requireNumbers: true,
                    requireSpecialChars: false,
                    maxAge: 90,
                    preventReuse: 5,
                },
                enabledFeatures: ['extracts', 'subscriptions', 'alerts', 'exports'],
            },
        },
    });

    console.log('✅ Created tenant:', tenant.name);

    // Create default site
    const site = await prisma.site.upsert({
        where: { id: 'default-site' },
        update: {},
        create: {
            id: 'default-site',
            tenantId: tenant.id,
            name: 'Default Site',
            slug: 'default',
            isActive: true,
            settings: {
                defaultProjectPermissions: {},
                maxConcurrentRefreshes: 5,
                allowExports: true,
                maxExportRows: 1000000,
                watermarkExports: false,
                allowEmbedding: true,
                allowedEmbedDomains: ['localhost:3003'],
            },
        },
    });

    console.log('✅ Created site:', site.name);

    // Create admin user
    const adminPasswordHash = await bcrypt.hash('admin123', 10);
    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@tableau-replica.com' },
        update: {},
        create: {
            email: 'admin@tableau-replica.com',
            username: 'admin',
            displayName: 'System Administrator',
            passwordHash: adminPasswordHash,
            tenantId: tenant.id,
            siteId: site.id,
            role: 'system_admin',
            license: 'creator',
            isActive: true,
            isEmailVerified: true,
            mfaEnabled: false,
            attributes: {},
        },
    });

    console.log('✅ Created admin user:', adminUser.email);

    // Create creator user
    const creatorPasswordHash = await bcrypt.hash('creator123', 10);
    const creatorUser = await prisma.user.upsert({
        where: { email: 'creator@tableau-replica.com' },
        update: {},
        create: {
            email: 'creator@tableau-replica.com',
            username: 'creator',
            displayName: 'Content Creator',
            passwordHash: creatorPasswordHash,
            tenantId: tenant.id,
            siteId: site.id,
            role: 'creator',
            license: 'creator',
            isActive: true,
            isEmailVerified: true,
            mfaEnabled: false,
            attributes: {
                department: 'Analytics',
                region: 'North America',
            },
        },
    });

    console.log('✅ Created creator user:', creatorUser.email);

    // Create viewer user
    const viewerPasswordHash = await bcrypt.hash('viewer123', 10);
    const viewerUser = await prisma.user.upsert({
        where: { email: 'viewer@tableau-replica.com' },
        update: {},
        create: {
            email: 'viewer@tableau-replica.com',
            username: 'viewer',
            displayName: 'Data Viewer',
            passwordHash: viewerPasswordHash,
            tenantId: tenant.id,
            siteId: site.id,
            role: 'viewer',
            license: 'viewer',
            isActive: true,
            isEmailVerified: true,
            mfaEnabled: false,
            attributes: {
                department: 'Sales',
                region: 'Europe',
            },
        },
    });

    console.log('✅ Created viewer user:', viewerUser.email);

    // Create default group
    const group = await prisma.group.create({
        data: {
            tenantId: tenant.id,
            siteId: site.id,
            name: 'All Users',
            description: 'Default group for all users',
            isExternal: false,
        },
    });

    console.log('✅ Created group:', group.name);

    // Add users to group
    await prisma.groupMembership.createMany({
        data: [
            { groupId: group.id, userId: adminUser.id },
            { groupId: group.id, userId: creatorUser.id },
            { groupId: group.id, userId: viewerUser.id },
        ],
        skipDuplicates: true,
    });

    console.log('✅ Added users to group');

    // Create default project
    const project = await prisma.project.create({
        data: {
            tenantId: tenant.id,
            siteId: site.id,
            name: 'Default Project',
            description: 'Default project for sample content',
            ownerId: adminUser.id,
            permissionsMode: 'managed',
        },
    });

    console.log('✅ Created project:', project.name);

    // Create sample data source (CSV)
    const dataSource = await prisma.dataSource.create({
        data: {
            tenantId: tenant.id,
            siteId: site.id,
            projectId: project.id,
            name: 'Sample Sales Data',
            description: 'Sample sales data for testing',
            connectionType: 'csv',
            connectionConfig: {
                filePath: '/sample-data/sales.csv',
                hasHeader: true,
                delimiter: ',',
            },
            isExtract: false,
            ownerId: creatorUser.id,
            isPublished: true,
            isCertified: true,
            certificationNote: 'Sample data for testing and demos',
            tags: ['sample', 'sales', 'demo'],
        },
    });

    console.log('✅ Created data source:', dataSource.name);

    // Create sample workbook
    const workbook = await prisma.workbook.create({
        data: {
            tenantId: tenant.id,
            siteId: site.id,
            projectId: project.id,
            name: 'Sales Dashboard',
            description: 'Sample sales dashboard',
            ownerId: creatorUser.id,
            isPublished: true,
            isCertified: false,
            tags: ['sample', 'dashboard'],
        },
    });

    console.log('✅ Created workbook:', workbook.name);

    // Create workbook version
    const version = await prisma.workbookVersion.create({
        data: {
            workbookId: workbook.id,
            versionNumber: 1,
            spec: {
                dataSource: dataSource.id,
                sheets: [],
                dashboards: [],
            },
            createdBy: creatorUser.id,
            isCurrent: true,
            changeNote: 'Initial version',
        },
    });

    console.log('✅ Created workbook version:', version.versionNumber);

    // Update workbook with current version
    await prisma.workbook.update({
        where: { id: workbook.id },
        data: { currentVersionId: version.id },
    });

    // Create sample view
    const view = await prisma.view.create({
        data: {
            workbookId: workbook.id,
            tenantId: tenant.id,
            siteId: site.id,
            name: 'Sales by Category',
            type: 'worksheet',
            spec: {
                id: 'view-1',
                type: 'worksheet',
                dataSource: dataSource.id,
                shelves: {
                    rows: [{ field: 'Category', aggregation: 'none' }],
                    columns: [{ field: 'Sales', aggregation: 'sum' }],
                    filters: [],
                    marks: {},
                },
                chartType: 'bar',
            },
        },
    });

    console.log('✅ Created view:', view.name);

    // Create sample tags
    await prisma.tag.createMany({
        data: [
            { tenantId: tenant.id, siteId: site.id, name: 'Sales', color: '#3b82f6' },
            { tenantId: tenant.id, siteId: site.id, name: 'Finance', color: '#10b981' },
            { tenantId: tenant.id, siteId: site.id, name: 'Marketing', color: '#f59e0b' },
            { tenantId: tenant.id, siteId: site.id, name: 'Operations', color: '#8b5cf6' },
            { tenantId: tenant.id, siteId: site.id, name: 'Sample', color: '#6b7280' },
        ],
        skipDuplicates: true,
    });

    console.log('✅ Created tags');

    console.log('\n🎉 Seeding completed successfully!');
    console.log('\n📝 Test Credentials:');
    console.log('   Admin:   admin@tableau-replica.com / admin123');
    console.log('   Creator: creator@tableau-replica.com / creator123');
    console.log('   Viewer:  viewer@tableau-replica.com / viewer123');
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
