import { prisma } from '@/lib/prisma';
import { LeaderboardTimeframe, Prisma } from '@prisma/client';

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  avatarUrl: string | null;
  collegeId: string | null;
  collegeName: string | null;
  totalPoints: number;
  completedTasks: number;
}

export type LeaderboardScope = 'global' | 'college' | 'GLOBAL' | 'COLLEGE';

export interface LeaderboardDbFilter {
  scope?: LeaderboardScope;
  collegeId?: string;
  limit?: number;
  offset?: number;
}

export interface ILeaderboardRepository {
  getLeaderboardFromDb(options?: LeaderboardDbFilter): Promise<LeaderboardEntry[]>;
  getUserRankFromDb(userId: string, scope?: LeaderboardScope, collegeId?: string): Promise<{ rank: number; totalPoints: number }>;
  createSnapshot(timeframe: LeaderboardTimeframe, periodKey: string, data: unknown): Promise<boolean>;
  getTopUsers(scope?: 'GLOBAL' | 'COLLEGE' | 'DEPARTMENT', scopeId?: string, limit?: number): Promise<LeaderboardEntry[]>;
  getUserRank(userId: string, scope?: 'GLOBAL' | 'COLLEGE' | 'DEPARTMENT'): Promise<number>;
}

export class LeaderboardRepository implements ILeaderboardRepository {
  async getLeaderboardFromDb(options: LeaderboardDbFilter = {}): Promise<LeaderboardEntry[]> {
    const { scope = 'global', collegeId, limit = 50, offset = 0 } = options;

    const where: Prisma.UserWhereInput = {
      isActive: true,
    };

    if (scope === 'college' && collegeId) {
      where.collegeId = collegeId;
    }

    let users: any[] = [];
    try {
      users = await prisma.user.findMany({
        where,
        orderBy: [
          { totalPoints: 'desc' },
          { createdAt: 'asc' },
        ],
        skip: Math.max(0, offset),
        take: Math.min(100, Math.max(1, limit)),
        select: {
          id: true,
          name: true,
          avatarUrl: true,
          totalPoints: true,
          collegeId: true,
          college: {
            select: {
              name: true,
            },
          },
          _count: {
            select: {
              submissions: {
                where: {
                  status: 'APPROVED',
                },
              },
            },
          },
        },
      });
    } catch (err: any) {
      console.warn('[LeaderboardRepo] DB offline or query error:', err?.message);
      return [];
    }

    return users.map((user, index) => ({
      rank: offset + index + 1,
      userId: user.id,
      userName: user.name || 'Anonymous Student',
      avatarUrl: user.avatarUrl,
      collegeId: user.collegeId,
      collegeName: user.college?.name ?? null,
      totalPoints: user.totalPoints,
      completedTasks: user._count.submissions,
    }));
  }

  async getUserRankFromDb(
    userId: string,
    scope: LeaderboardScope = 'global',
    collegeId?: string
  ): Promise<{ rank: number; totalPoints: number }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { totalPoints: true, collegeId: true },
    });

    if (!user) {
      return { rank: 0, totalPoints: 0 };
    }

    const effectiveCollegeId = collegeId || user.collegeId;

    const where: Prisma.UserWhereInput = {
      isActive: true,
      totalPoints: { gt: user.totalPoints },
    };

    if (scope === 'college' && effectiveCollegeId) {
      where.collegeId = effectiveCollegeId;
    }

    const higherScoreCount = await prisma.user.count({ where });

    return {
      rank: higherScoreCount + 1,
      totalPoints: user.totalPoints,
    };
  }

  async createSnapshot(
    timeframe: LeaderboardTimeframe,
    periodKey: string,
    data: unknown
  ): Promise<boolean> {
    try {
      const dataString = typeof data === 'string' ? data : JSON.stringify(data);
      await prisma.leaderboardSnapshot.upsert({
        where: {
          timeframe_periodKey: {
            timeframe,
            periodKey,
          },
        },
        update: {
          data: dataString,
          snapshotAt: new Date(),
        },
        create: {
          timeframe,
          periodKey,
          data: dataString,
          snapshotAt: new Date(),
        },
      });
      return true;
    } catch {
      return false;
    }
  }

  // Compatibility aliases
  async getTopUsers(
    scope: 'GLOBAL' | 'COLLEGE' | 'DEPARTMENT' = 'GLOBAL',
    scopeId?: string,
    limit: number = 50
  ): Promise<LeaderboardEntry[]> {
    const internalScope: LeaderboardScope = scope === 'COLLEGE' ? 'college' : 'global';
    return this.getLeaderboardFromDb({
      scope: internalScope,
      collegeId: scopeId,
      limit,
    });
  }

  async getUserRank(
    userId: string,
    scope: 'GLOBAL' | 'COLLEGE' | 'DEPARTMENT' = 'GLOBAL'
  ): Promise<number> {
    const internalScope: LeaderboardScope = scope === 'COLLEGE' ? 'college' : 'global';
    const res = await this.getUserRankFromDb(userId, internalScope);
    return res.rank;
  }
}

export const leaderboardRepo = new LeaderboardRepository();
