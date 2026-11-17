import { prisma } from '@/lib/prisma';
import { Badge, SubmissionStatus } from '@prisma/client';
import {
  UserBadgeWithBadge,
  badgeRepo,
} from '../repositories/badgeRepo';

export interface IBadgeService {
  getAllBadges(): Promise<Badge[]>;
  getUserBadges(userId: string): Promise<UserBadgeWithBadge[]>;
  evaluateMilestones(userId: string): Promise<UserBadgeWithBadge[]>;
  checkAndAwardBadges(userId: string, currentPoints?: number): Promise<UserBadgeWithBadge[]>;
}

export class BadgeService implements IBadgeService {
  async getAllBadges(): Promise<Badge[]> {
    return badgeRepo.listAllBadges();
  }

  async getUserBadges(userId: string): Promise<UserBadgeWithBadge[]> {
    return badgeRepo.getUserBadges(userId);
  }

  async evaluateMilestones(userId: string): Promise<UserBadgeWithBadge[]> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        totalPoints: true,
        _count: {
          select: {
            submissions: {
              where: {
                status: SubmissionStatus.APPROVED,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return [];
    }

    const approvedTasksCount = user._count.submissions;
    const currentPoints = user.totalPoints;

    const [allBadges, existingUserBadges] = await Promise.all([
      badgeRepo.listAllBadges(),
      badgeRepo.getUserBadges(userId),
    ]);

    const earnedBadgeIds = new Set(existingUserBadges.map((ub) => ub.badgeId));
    const newlyEarnedBadges: UserBadgeWithBadge[] = [];

    for (const badge of allBadges) {
      if (earnedBadgeIds.has(badge.id)) {
        continue;
      }

      let isEligible = false;

      // 1. Points requirement check
      if (badge.pointsRequirement > 0 && currentPoints >= badge.pointsRequirement) {
        isEligible = true;
      }

      // 2. Criteria evaluation (JSON or text-based)
      if (badge.criteria) {
        try {
          // Attempt JSON parse
          const parsed = JSON.parse(badge.criteria);
          if (parsed.minPoints && currentPoints >= parsed.minPoints) {
            isEligible = true;
          }
          if (parsed.minTasks && approvedTasksCount >= parsed.minTasks) {
            isEligible = true;
          }
          if (parsed.tasks && approvedTasksCount >= parsed.tasks) {
            isEligible = true;
          }
        } catch {
          // Plain text criteria matching
          const lower = badge.criteria.toLowerCase();
          if (lower.includes('first') || lower.includes('1 task')) {
            if (approvedTasksCount >= 1) isEligible = true;
          } else if (lower.includes('5 tasks')) {
            if (approvedTasksCount >= 5) isEligible = true;
          } else if (lower.includes('10 tasks')) {
            if (approvedTasksCount >= 10) isEligible = true;
          }
        }
      }

      // If eligible and not already earned, award badge
      if (isEligible) {
        const awarded = await badgeRepo.awardBadgeToUser(userId, badge.id);
        newlyEarnedBadges.push(awarded);
        earnedBadgeIds.add(badge.id);
      }
    }

    return newlyEarnedBadges;
  }

  // Alias for compatibility
  async checkAndAwardBadges(userId: string): Promise<UserBadgeWithBadge[]> {
    return this.evaluateMilestones(userId);
  }
}

export const badgeService = new BadgeService();
