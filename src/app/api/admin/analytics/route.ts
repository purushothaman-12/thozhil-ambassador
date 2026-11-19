import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/authSession';
import { assertPermission, Permissions, UnauthorizedError, ForbiddenError } from '@/lib/permissions';
import { Role, SubmissionStatus } from '@prisma/client';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(user.role, Permissions.ADMIN_ACCESS);

    const isCollegeAdmin = user.role === Role.COLLEGE_ADMIN;
    const collegeIdFilter = isCollegeAdmin ? user.collegeId : undefined;

    let analyticsData;

    try {
      // Run parallel aggregation queries
      const [
        totalStudents,
        totalAmbassadors,
        totalUsers,
        submissionsPending,
        submissionsApproved,
        submissionsRejected,
        totalSubmissions,
        pointsAggregate,
        totalEvents,
        totalCertificates,
        collegesData,
      ] = await Promise.all([
        prisma.user.count({
          where: {
            role: Role.STUDENT,
            ...(collegeIdFilter ? { collegeId: collegeIdFilter } : {}),
          },
        }),
        prisma.user.count({
          where: {
            role: Role.AMBASSADOR,
            ...(collegeIdFilter ? { collegeId: collegeIdFilter } : {}),
          },
        }),
        prisma.user.count({
          where: {
            ...(collegeIdFilter ? { collegeId: collegeIdFilter } : {}),
          },
        }),
        prisma.taskSubmission.count({
          where: {
            status: SubmissionStatus.PENDING,
            ...(collegeIdFilter ? { user: { collegeId: collegeIdFilter } } : {}),
          },
        }),
        prisma.taskSubmission.count({
          where: {
            status: SubmissionStatus.APPROVED,
            ...(collegeIdFilter ? { user: { collegeId: collegeIdFilter } } : {}),
          },
        }),
        prisma.taskSubmission.count({
          where: {
            status: SubmissionStatus.REJECTED,
            ...(collegeIdFilter ? { user: { collegeId: collegeIdFilter } } : {}),
          },
        }),
        prisma.taskSubmission.count({
          where: {
            ...(collegeIdFilter ? { user: { collegeId: collegeIdFilter } } : {}),
          },
        }),
        prisma.user.aggregate({
          where: {
            ...(collegeIdFilter ? { collegeId: collegeIdFilter } : {}),
          },
          _sum: {
            totalPoints: true,
          },
        }),
        prisma.event.count({
          where: {
            ...(collegeIdFilter ? { OR: [{ collegeId: collegeIdFilter }, { collegeId: null }] } : {}),
          },
        }),
        prisma.userCertificate.count({
          where: {
            ...(collegeIdFilter ? { user: { collegeId: collegeIdFilter } } : {}),
          },
        }),
        prisma.college.findMany({
          where: {
            isActive: true,
            ...(collegeIdFilter ? { id: collegeIdFilter } : {}),
          },
          select: {
            id: true,
            name: true,
            code: true,
            district: true,
            _count: {
              select: { users: true },
            },
            users: {
              select: { totalPoints: true },
            },
          },
          take: 20,
        }),
      ]);

      // Rank colleges by accumulated points
      const topColleges = collegesData
        .map((c) => {
          const totalPoints = c.users.reduce((acc, u) => acc + (u.totalPoints || 0), 0);
          return {
            id: c.id,
            name: c.name,
            code: c.code,
            district: c.district,
            studentCount: c._count.users,
            totalPoints,
          };
        })
        .sort((a, b) => b.totalPoints - a.totalPoints)
        .slice(0, 10);

      analyticsData = {
        scope: isCollegeAdmin ? 'COLLEGE' : 'GLOBAL',
        collegeId: collegeIdFilter ?? null,
        kpis: {
          totalStudents,
          totalAmbassadors,
          totalUsers,
          totalPointsDistributed: pointsAggregate._sum.totalPoints || 0,
          totalEvents,
          totalCertificatesIssued: totalCertificates,
        },
        submissions: {
          total: totalSubmissions,
          pending: submissionsPending,
          approved: submissionsApproved,
          rejected: submissionsRejected,
          approvalRate:
            totalSubmissions > 0
              ? Math.round((submissionsApproved / totalSubmissions) * 100)
              : 0,
        },
        topColleges,
      };
    } catch (dbErr: any) {
      console.warn('[API /api/admin/analytics GET] DB query failed, returning zeroed metrics:', dbErr?.message);
      analyticsData = {
        scope: isCollegeAdmin ? 'COLLEGE' : 'GLOBAL',
        collegeId: collegeIdFilter ?? null,
        kpis: {
          totalStudents: 0,
          totalAmbassadors: 0,
          totalUsers: 0,
          totalPointsDistributed: 0,
          totalEvents: 0,
          totalCertificatesIssued: 0,
        },
        submissions: {
          total: 0,
          pending: 0,
          approved: 0,
          rejected: 0,
          approvalRate: 0,
        },
        topColleges: [],
      };
    }

    return NextResponse.json({
      success: true,
      analytics: analyticsData,
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 });
    }
    console.error('[API /api/admin/analytics GET] Critical Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to aggregate analytics' },
      { status: 500 }
    );
  }
}
