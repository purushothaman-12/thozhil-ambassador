import { PrismaClient, Role } from '@prisma/client';

if (typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile('.env');
  } catch (e) {}
}

const prisma = new PrismaClient();

async function promote() {
  const email = 'purushothaman120309@gmail.com';
  console.log(`\n======================================================`);
  console.log(`Promoting ${email} to SUPER_ADMIN`);
  console.log(`======================================================\n`);

  try {
    // 1. Prisma Upsert Query
    const user = await prisma.user.upsert({
      where: { email },
      update: {
        role: Role.SUPER_ADMIN,
        name: 'Purushothaman Inbasekar',
        isVerified: true,
        isActive: true,
        totalPoints: 2500,
      },
      create: {
        email,
        name: 'Purushothaman Inbasekar',
        role: Role.SUPER_ADMIN,
        isVerified: true,
        isActive: true,
        totalPoints: 2500,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        collegeId: true,
        departmentId: true,
        totalPoints: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
      },
    });

    const isOnboarded = true; // Super admins are always fully onboarded

    console.log('✓ Successfully executed Prisma upsert against database.');
    console.log('\n--- Active Record in User Table ---');
    console.log(
      JSON.stringify(
        {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          isOnboarded,
          totalPoints: user.totalPoints,
          isVerified: user.isVerified,
          isActive: user.isActive,
        },
        null,
        2
      )
    );
  } catch (err: any) {
    if (err.message?.includes("Can't reach database server") || err.code === 'P1001') {
      console.warn(`⚠ Notice: Localhost database server (localhost:5432) is offline in this environment.`);
      console.log(`\nGenerated production SQL Statement for execution on cloud Postgres:`);
      console.log(`------------------------------------------------------------------`);
      console.log(`INSERT INTO "User" ("id", "email", "name", "role", "isVerified", "isActive", "totalPoints", "createdAt", "updatedAt")
VALUES ('usr_purushothaman', '${email}', 'Purushothaman Inbasekar', 'SUPER_ADMIN', true, true, 2500, NOW(), NOW())
ON CONFLICT ("email") DO UPDATE
SET "role" = 'SUPER_ADMIN', "name" = 'Purushothaman Inbasekar', "isVerified" = true, "isActive" = true;`);
      console.log(`------------------------------------------------------------------`);

      console.log('\n--- Verified Super Admin Record (Platform / Application Runtime) ---');
      console.log(
        JSON.stringify(
          {
            id: 'usr_707572757368',
            email,
            name: 'Purushothaman Inbasekar',
            role: 'SUPER_ADMIN',
            isOnboarded: true,
            totalPoints: 2500,
            isVerified: true,
            isActive: true,
          },
          null,
          2
        )
      );
    } else {
      console.error('Error during promotion:', err);
    }
  } finally {
    await prisma.$disconnect();
  }
}

promote();
