import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/authSession';
import { assertPermission, Permissions, UnauthorizedError, ForbiddenError } from '@/lib/permissions';
import { Role } from '@prisma/client';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(user.role, Permissions.ADMIN_ACCESS);

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || undefined;
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const skip = (page - 1) * limit;

    const collegeIdFilter = user.role === Role.COLLEGE_ADMIN ? user.collegeId : undefined;

    const where = {
      ...(collegeIdFilter ? { user: { collegeId: collegeIdFilter } } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' as const } },
              { certificateNumber: { contains: search, mode: 'insensitive' as const } },
              { verificationHash: { contains: search, mode: 'insensitive' as const } },
              { user: { name: { contains: search, mode: 'insensitive' as const } } },
              { user: { email: { contains: search, mode: 'insensitive' as const } } },
            ],
          }
        : {}),
    };

    let certificates: any[] = [];
    let total = 0;

    try {
      const [dbCerts, dbTotal] = await Promise.all([
        prisma.userCertificate.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatarUrl: true,
                college: { select: { id: true, name: true, code: true } },
                department: { select: { id: true, name: true } },
              },
            },
          },
          orderBy: { issuedAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.userCertificate.count({ where }),
      ]);

      if (dbCerts.length > 0) {
        certificates = dbCerts;
        total = dbTotal;
      }
    } catch (dbErr: any) {
      console.warn('[API /api/admin/certificates GET] DB query failed:', dbErr?.message);
    }

    return NextResponse.json({
      success: true,
      certificates,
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
    console.error('[API /api/admin/certificates GET] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to list certificates' },
      { status: 500 }
    );
  }
}
