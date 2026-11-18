import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/authSession';
import { assertPermission, Permissions, UnauthorizedError, ForbiddenError } from '@/lib/permissions';
import { SubmissionStatus, Prisma, Role } from '@prisma/client';
import { submissionRepo } from '@/server/repositories/submissionRepo';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    // Require review permission
    try {
      assertPermission(user.role, Permissions.SUBMISSIONS_REVIEW);
    } catch {
      assertPermission(user.role, Permissions.SUBMISSIONS_READ_ALL);
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') as SubmissionStatus | null;
    const taskId = searchParams.get('taskId') || undefined;
    const studentId = searchParams.get('userId') || undefined;
    let collegeId = searchParams.get('collegeId') || undefined;
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const skip = (page - 1) * limit;

    if (user.role === Role.COLLEGE_ADMIN) {
      collegeId = user.collegeId || 'unassigned';
    }

    const where: Prisma.TaskSubmissionWhereInput = {
      ...(status ? { status } : {}),
      ...(taskId ? { taskId } : {}),
      ...(studentId ? { userId: studentId } : {}),
      ...(collegeId ? { user: { collegeId } } : {}),
    };

    let submissions: any[] = [];
    let total = 0;

    try {
      const [dbSubmissions, dbTotal] = await Promise.all([
        prisma.taskSubmission.findMany({
          where,
          include: {
            task: {
              select: { id: true, title: true, points: true, slug: true },
            },
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatarUrl: true,
                totalPoints: true,
                currentRank: true,
                college: { select: { id: true, name: true, code: true } },
                department: { select: { id: true, name: true } },
              },
            },
            evidence: true,
            reviewedBy: {
              select: { id: true, name: true, email: true },
            },
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.taskSubmission.count({ where }),
      ]);

      if (dbSubmissions.length > 0) {
        submissions = dbSubmissions;
        total = dbTotal;
      }
    } catch (dbErr: any) {
      console.warn('[API /api/admin/submissions] DB query failed, using resilient submissionRepo fallback:', dbErr?.message);
    }

    if (submissions.length === 0) {
      const res = await submissionRepo.listSubmissions({
        status: status || undefined,
        taskId,
        userId: studentId,
        page,
        limit,
      });
      submissions = res.submissions;
      total = res.total;
    }

    return NextResponse.json({
      success: true,
      submissions,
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
    console.error('[API /api/admin/submissions GET] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to list submissions' },
      { status: 500 }
    );
  }
}
