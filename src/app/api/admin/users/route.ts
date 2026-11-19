import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/authSession';
import { assertPermission, Permissions, UnauthorizedError, ForbiddenError } from '@/lib/permissions';
import { Role, Prisma } from '@prisma/client';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(user.role, Permissions.USERS_READ);

    const { searchParams } = new URL(req.url);
    const role = searchParams.get('role') as Role | null;
    let collegeId = searchParams.get('collegeId') || undefined;
    const search = searchParams.get('search') || undefined;
    const isActiveParam = searchParams.get('isActive');
    const isVerifiedParam = searchParams.get('isVerified');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const skip = (page - 1) * limit;

    // College admins can only view students from their college
    if (user.role === Role.COLLEGE_ADMIN) {
      collegeId = user.collegeId || 'unassigned';
    }

    const where: Prisma.UserWhereInput = {
      ...(role ? { role } : {}),
      ...(collegeId ? { collegeId } : {}),
      ...(isActiveParam !== null ? { isActive: isActiveParam === 'true' } : {}),
      ...(isVerifiedParam !== null ? { isVerified: isVerifiedParam === 'true' } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    let users: any[] = [];
    let total = 0;

    try {
      const [dbUsers, dbTotal] = await Promise.all([
        prisma.user.findMany({
          where,
          select: {
            id: true,
            email: true,
            phone: true,
            name: true,
            avatarUrl: true,
            role: true,
            totalPoints: true,
            currentRank: true,
            isVerified: true,
            isActive: true,
            collegeId: true,
            departmentId: true,
            college: {
              select: { id: true, name: true, code: true },
            },
            department: {
              select: { id: true, name: true, code: true },
            },
            _count: {
              select: {
                submissions: true,
                badges: true,
                eventRegistrations: true,
              },
            },
            createdAt: true,
            updatedAt: true,
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.user.count({ where }),
      ]);

      if (dbUsers.length > 0) {
        users = dbUsers;
        total = dbTotal;
      }
    } catch (dbErr: any) {
      console.warn('[API /api/admin/users GET] DB query failed:', dbErr?.message);
    }

    return NextResponse.json({
      success: true,
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 });
    }
    console.error('[API /api/admin/users GET] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to list users' },
      { status: 500 }
    );
  }
}
