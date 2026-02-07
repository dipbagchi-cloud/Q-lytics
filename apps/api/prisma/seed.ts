import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // 1. Create Default Tenant
    const tenant = await prisma.tenant.upsert({
        where: { slug: 'default' },
        update: {},
        create: {
            name: 'Default Organization',
            slug: 'default',
            licenseQuota: { creators: 10, explorers: 50, viewers: 100 },
            settings: {}
        }
    });
    console.log(`✅ Created tenant: ${tenant.name}`);

    // 2. Create Default Site
    const site = await prisma.site.upsert({
        where: {
            tenantId_slug: { tenantId: tenant.id, slug: 'default' }
        },
        update: {},
        create: {
            tenantId: tenant.id,
            name: 'Default Site',
            slug: 'default',
            settings: {}
        }
    });
    console.log(`✅ Created site: ${site.name}`);

    // 3. Create Users
    const passwordHash = await bcrypt.hash('admin123', 10);

    const admin = await prisma.user.upsert({
        where: { email: 'admin@tableau-replica.com' },
        update: {},
        create: {
            email: 'admin@tableau-replica.com',
            username: 'admin',
            displayName: 'System Admin',
            passwordHash,
            role: 'system_admin',
            license: 'creator',
            tenantId: tenant.id,
            siteId: site.id
        }
    });
    console.log(`✅ Created admin user: ${admin.email}`);

    // 4. Create Creator User
    const creatorHash = await bcrypt.hash('creator123', 10);
    const creator = await prisma.user.upsert({
        where: { email: 'creator@tableau-replica.com' },
        update: {},
        create: {
            email: 'creator@tableau-replica.com',
            username: 'creator',
            displayName: 'Content Creator',
            passwordHash: creatorHash,
            role: 'creator',
            license: 'creator',
            tenantId: tenant.id,
            siteId: site.id
        }
    });
    console.log(`✅ Created creator user: ${creator.email}`);

    console.log('🎉 Seeding completed successfully!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
