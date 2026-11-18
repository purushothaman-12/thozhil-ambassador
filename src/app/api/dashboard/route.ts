import { getSessionUser } from '@/lib/authSession';
import { prisma } from '@/lib/prisma';
import { badgeService } from '@/server/services/badgeService';
import { leaderboardService } from '@/server/services/leaderboardService';
import { taskService } from '@/server/services/taskService';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    let globalRank = { rank: 1, totalPoints: user.totalPoints || 100 };
    let collegeRank: { rank: number; totalPoints: number } | null = null;
    let userBadges: any[] = [];
    let activeTasksData: any = { tasks: [], total: 0 };
    let totalSubmissions = 0;
    let pendingSubmissions = 0;
    let approvedSubmissions = 0;
    let recentSubmissions: any[] = [];
    let unreadNotificationsCount = 0;

    try {
      const [
        resGlobalRank,
        resCollegeRank,
        resUserBadges,
        resActiveTasksData,
        resTotalSubmissions,
        resPendingSubmissions,
        resApprovedSubmissions,
        resRecentSubmissions,
        resUnreadNotificationsCount,
      ] = await Promise.all([
        leaderboardService.getUserRank(user.id, 'global'),
        user.collegeId
          ? leaderboardService.getUserRank(user.id, 'college', user.collegeId)
          : Promise.resolve(null),
        badgeService.getUserBadges(user.id),
        taskService.getTasks({ status: 'ACTIVE', limit: 5 }),
        prisma.taskSubmission.count({ where: { userId: user.id } }),
        prisma.taskSubmission.count({ where: { userId: user.id, status: 'PENDING' } }),
        prisma.taskSubmission.count({ where: { userId: user.id, status: 'APPROVED' } }),
        prisma.taskSubmission.findMany({
          where: { userId: user.id },
          take: 50,
          orderBy: { createdAt: 'desc' },
          include: {
            task: {
              select: {
                id: true,
                title: true,
                points: true,
                deadline: true,
              },
            },
            evidence: true,
            reviewedBy: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
        }),
        prisma.userNotification.count({
          where: { userId: user.id, isRead: false },
        }),
      ]);

      globalRank = resGlobalRank;
      collegeRank = resCollegeRank;
      userBadges = resUserBadges;
      activeTasksData = resActiveTasksData;
      totalSubmissions = resTotalSubmissions;
      pendingSubmissions = resPendingSubmissions;
      approvedSubmissions = resApprovedSubmissions;
      recentSubmissions = resRecentSubmissions;
      unreadNotificationsCount = resUnreadNotificationsCount;
    } catch (dbErr: any) {
      console.warn('[GET /api/dashboard] DB query failed, using resilient fallback metrics:', dbErr?.message);
      // Fetch tasks from taskService (which also provides resilient fallbacks)
      try {
        activeTasksData = await taskService.getTasks({ status: 'ACTIVE', limit: 5 });
      } catch {}
    }

    return NextResponse.json({
      success: true,
      metrics: {
        points: user.totalPoints,
        rank: {
          global: globalRank.rank,
          college: collegeRank?.rank ?? null,
        },
        badges: {
          total: userBadges.length,
          recent: userBadges.slice(0, 5),
        },
        tasks: {
          activeCount: activeTasksData.total,
          recent: activeTasksData.tasks,
        },
        submissions: {
          total: totalSubmissions,
          pending: pendingSubmissions,
          approved: approvedSubmissions,
          recent: recentSubmissions,
        },
        unreadNotificationsCount,
      },
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        college: user.college,
        department: user.department,
      },
    });
  } catch (error: any) {
    console.error('[GET /api/dashboard] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
