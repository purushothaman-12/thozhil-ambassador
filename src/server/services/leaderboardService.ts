import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';
import {
  LeaderboardEntry,
  LeaderboardScope,
  leaderboardRepo,
} from '../repositories/leaderboardRepo';

export interface ILeaderboardService {
  getLeaderboard(
    scope?: 'global' | 'college' | 'GLOBAL' | 'COLLEGE',
    collegeId?: string,
    limit?: number
  ): Promise<LeaderboardEntry[]>;
  getUserRank(
    userId: string,
    scope?: 'global' | 'college' | 'GLOBAL' | 'COLLEGE',
    collegeId?: string
  ): Promise<{ rank: number; totalPoints: number }>;
  recomputeLeaderboard(): Promise<void>;
}

export class LeaderboardService implements ILeaderboardService {
  private getRedisKey(scope: string, collegeId?: string): string {
    const normalizedScope = scope.toLowerCase();
    if (normalizedScope === 'college' && collegeId) {
      return `leaderboard:college:${collegeId}`;
    }
    return 'leaderboard:global';
  }

  async getLeaderboard(
    scope: 'global' | 'college' | 'GLOBAL' | 'COLLEGE' = 'global',
    collegeId?: string,
    limit: number = 50
  ): Promise<LeaderboardEntry[]> {
    const normalizedScope = scope.toLowerCase() as 'global' | 'college';
    const redisKey = this.getRedisKey(normalizedScope, collegeId);
    const take = Math.min(100, Math.max(1, limit));

    try {
      // Query Redis sorted set (ZREVRANGE with scores)
      // Upstash supports zrange with rev: true
      const rawEntries = await redis.zrange<{ member: string; score: number }[]>(
        redisKey,
        0,
        take - 1,
        {
          rev: true,
          withScores: true,
        }
      );

      // Parse redis result if populated
      if (rawEntries && rawEntries.length > 0) {
        const parsedMembers: Array<{ userId: string; score: number }> = [];

        for (let i = 0; i < rawEntries.length; i++) {
          const item = rawEntries[i] as any;
          if (item && typeof item === 'object' && 'member' in item) {
            parsedMembers.push({
              userId: String(item.member),
              score: Number(item.score) || 0,
            });
          } else if (typeof item === 'string') {
            // Alternating [member, score, member, score] format
            const nextItem = rawEntries[i + 1];
            if (typeof nextItem === 'number' || (typeof nextItem === 'string' && !isNaN(Number(nextItem)))) {
              parsedMembers.push({
                userId: item,
                score: Number(nextItem),
              });
              i++; // skip score index
            } else {
              parsedMembers.push({
                userId: item,
                score: 0,
              });
            }
          }
        }

        if (parsedMembers.length > 0) {
          const userIds = parsedMembers.map((m) => m.userId);
          const users = await prisma.user.findMany({
            where: {
              id: { in: userIds },
              isActive: true,
            },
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

          const userMap = new Map(users.map((u) => [u.id, u]));

          const enriched: LeaderboardEntry[] = [];
          let currentRank = 1;

          for (const member of parsedMembers) {
            const user = userMap.get(member.userId);
            if (user) {
              enriched.push({
                rank: currentRank++,
                userId: user.id,
                userName: user.name || 'Anonymous Student',
                avatarUrl: user.avatarUrl,
                collegeId: user.collegeId,
                collegeName: user.college?.name ?? null,
                totalPoints: member.score || user.totalPoints,
                completedTasks: user._count.submissions,
              });
            }
          }

          if (enriched.length > 0) {
            return enriched;
          }
        }
      }
    } catch (err) {
      console.warn('[LeaderboardService] Redis query failed or unavailable, falling back to DB:', err);
    }

    // Fallback to PostgreSQL points summation / ranking
    return leaderboardRepo.getLeaderboardFromDb({
      scope: normalizedScope,
      collegeId,
      limit: take,
    });
  }

  async getUserRank(
    userId: string,
    scope: 'global' | 'college' | 'GLOBAL' | 'COLLEGE' = 'global',
    collegeId?: string
  ): Promise<{ rank: number; totalPoints: number }> {
    const normalizedScope = scope.toLowerCase() as 'global' | 'college';
    const redisKey = this.getRedisKey(normalizedScope, collegeId);

    try {
      const zRank = await redis.zrevrank(redisKey, userId);
      if (zRank !== null && zRank !== undefined) {
        const score = await redis.zscore(redisKey, userId);
        return {
          rank: zRank + 1,
          totalPoints: score !== null && score !== undefined ? Number(score) : 0,
        };
      }
    } catch (err) {
      console.warn('[LeaderboardService] Redis zrevrank failed, falling back to DB:', err);
    }

    return leaderboardRepo.getUserRankFromDb(userId, normalizedScope, collegeId);
  }

  async recomputeLeaderboard(): Promise<void> {
    try {
      const users = await prisma.user.findMany({
        where: { isActive: true },
        select: { id: true, totalPoints: true, collegeId: true },
      });

      for (const u of users) {
        if (u.totalPoints > 0) {
          await redis.zadd('leaderboard:global', { score: u.totalPoints, member: u.id });
          if (u.collegeId) {
            await redis.zadd(`leaderboard:college:${u.collegeId}`, {
              score: u.totalPoints,
              member: u.id,
            });
          }
        }
      }
    } catch (err) {
      console.warn('[LeaderboardService] Recompute sync to Redis failed:', err);
    }
  }
}

export const leaderboardService = new LeaderboardService();
