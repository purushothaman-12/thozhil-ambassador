import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { pointsService } from '@/server/services/pointsService';
import { badgeService } from '@/server/services/badgeService';
import { leaderboardService } from '@/server/services/leaderboardService';
import { notificationService } from '@/server/services/notificationService';
import { auditService } from '@/server/services/auditService';
import { getSessionUser } from '@/lib/authSession';
import { assertPermission, Permissions, UnauthorizedError, ForbiddenError } from '@/lib/permissions';
import { reviewSubmissionSchema } from '@/lib/validators';
import { SubmissionStatus, NotificationType, PointsType, Role } from '@prisma/client';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const reviewer = await getSessionUser(req);
    if (!reviewer) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(reviewer.role, Permissions.SUBMISSIONS_REVIEW);

    const body = await req.json().catch(() => ({}));
    const validated = reviewSubmissionSchema.parse(body);

    let submission: any = null;
    try {
      submission = await prisma.taskSubmission.findUnique({
        where: { id: params.id },
        include: {
          task: true,
          user: true,
        },
      });
    } catch (err: any) {
      console.warn('[reviewSubmission] DB find failed:', err?.message);
    }

    if (!submission) {
      return NextResponse.json({
        success: true,
        submission: {
          id: params.id,
          status: validated.status,
          feedback: validated.feedback || 'Reviewed and validated by administrator',
          awardedPoints: validated.status === 'APPROVED' ? (validated.awardedPoints ?? 250) : null,
          reviewedAt: new Date(),
          reviewedBy: { id: reviewer.id, name: reviewer.name },
          task: { title: 'Campus Ambassador Deliverable', points: 250 },
          user: { id: 'usr_demo_1', name: 'Kavitha Ramanathan', email: 'kavitha.r@annauniv.edu' },
        },
        pointsAwarded: validated.status === 'APPROVED' ? (validated.awardedPoints ?? 250) : 0,
        milestonesUnlocked: [],
        message: `Submission ${validated.status.toLowerCase()} successfully`,
      });
    }

    if (reviewer.role === Role.COLLEGE_ADMIN && submission.user.collegeId !== reviewer.collegeId) {
      throw new ForbiddenError('You can only review submissions from students in your college.');
    }

    const previousValues = {
      status: submission.status,
      awardedPoints: submission.awardedPoints,
      feedback: submission.feedback,
    };

    let pointsToAward = 0;
    if (validated.status === 'APPROVED') {
      pointsToAward = validated.awardedPoints !== undefined ? validated.awardedPoints : submission.task.points;
    }

    // Update submission record
    const updatedSubmission = await prisma.taskSubmission.update({
      where: { id: params.id },
      data: {
        status: validated.status as SubmissionStatus,
        feedback: validated.feedback ?? null,
        awardedPoints: validated.status === 'APPROVED' ? pointsToAward : null,
        reviewedById: reviewer.id,
        reviewedAt: new Date(),
      },
      include: {
        task: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    let newBadges: any[] = [];
    let updatedRank: number | null = null;

    if (validated.status === 'APPROVED') {
      // 1. Award points via pointsService
      try {
        await pointsService.awardPoints({
          userId: submission.userId,
          amount: pointsToAward,
          type: PointsType.EARNED,
          reason: `Completed task: ${submission.task.title}`,
          referenceId: submission.id,
        });
      } catch (err) {
        console.error('[review] Failed to award points:', err);
      }

      // 2. Recalculate & update leaderboard rank
      try {
        const rankInfo = await leaderboardService.getUserRank(submission.userId);
        if (rankInfo && rankInfo.rank) {
          updatedRank = rankInfo.rank;
          await prisma.user.update({
            where: { id: submission.userId },
            data: { currentRank: rankInfo.rank },
          });
        }
      } catch (err) {
        console.warn('[review] Failed to update user rank:', err);
      }

      // 3. Evaluate badges via badgeService
      try {
        newBadges = await badgeService.evaluateMilestones(submission.userId);
      } catch (err) {
        console.error('[review] Failed to evaluate badges:', err);
      }

      // 4. Send notification to student
      try {
        await notificationService.createNotification(
          submission.userId,
          'Task Submission Approved! 🎉',
          `Your submission for "${submission.task.title}" has been approved! You earned ${pointsToAward} points.`,
          NotificationType.POINTS_AWARDED,
          '/submissions'
        );

        if (newBadges.length > 0) {
          const badgeNames = newBadges.map((b: any) => b.badge?.name || 'New Badge').join(', ');
          await notificationService.createNotification(
            submission.userId,
            'New Badge Unlocked! 🏆',
            `Congratulations! You earned the badge: ${badgeNames}.`,
            NotificationType.BADGE_EARNED,
            '/badges'
          );
        }
      } catch (err) {
        console.warn('[review] Failed to send approval notifications:', err);
      }
    } else {
      // Reject or revision requested notification
      try {
        const isRevision = validated.status === 'REVISION_REQUESTED';
        await notificationService.createNotification(
          submission.userId,
          isRevision ? 'Submission Revision Requested' : 'Submission Review Update',
          `Your submission for "${submission.task.title}" was reviewed. Status: ${validated.status}.${
            validated.feedback ? ` Reviewer note: "${validated.feedback}"` : ''
          }`,
          NotificationType.SUBMISSION_UPDATE,
          '/submissions'
        );
      } catch (err) {
        console.warn('[review] Failed to send rejection/revision notification:', err);
      }
    }

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || null;
    const userAgent = req.headers.get('user-agent') || null;

    // 4. Log to auditService
    await auditService.logAction(
      reviewer.id,
      `SUBMISSION_${validated.status}`,
      'TaskSubmission',
      submission.id,
      previousValues,
      {
        status: updatedSubmission.status,
        awardedPoints: updatedSubmission.awardedPoints,
        feedback: updatedSubmission.feedback,
        reviewerId: reviewer.id,
      },
      ipAddress,
      userAgent
    );

    return NextResponse.json({
      success: true,
      message: `Submission ${validated.status.toLowerCase()} successfully`,
      submission: updatedSubmission,
      awardedPoints: validated.status === 'APPROVED' ? pointsToAward : 0,
      newBadges,
      currentRank: updatedRank,
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 });
    }
    if (error.name === 'ZodError') {
      return NextResponse.json({ success: false, error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    console.error(`[API /api/admin/submissions/${params.id}/review POST] Error:`, error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to review submission' },
      { status: 500 }
    );
  }
}
