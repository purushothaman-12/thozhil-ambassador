import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';
import { PointsTransaction, PointsType } from '@prisma/client';
import {
  PointsTransactionWithSubmission,
  pointsRepo,
} from '../repositories/pointsRepo';

export interface AwardPointsInput {
  userId: string;
  amount: number;
  type?: PointsType;
  reason: string;
  referenceId?: string | null;
}

export interface IPointsService {
  awardPoints(
    userIdOrData: string | AwardPointsInput,
    amount?: number,
    type?: PointsType,
    reason?: string,
    referenceId?: string | null
  ): Promise<PointsTransaction>;
  deductPoints(
    userId: string,
    amount: number,
    reason: string,
    referenceId?: string | null
  ): Promise<PointsTransaction>;
  getBalance(userId: string): Promise<number>;
  getTransactionHistory(
    userId: string,
    options?: { page?: number; limit?: number }
  ): Promise<{ transactions: PointsTransactionWithSubmission[]; total: number }>;
}

export class PointsService implements IPointsService {
  async awardPoints(
    userIdOrData: string | AwardPointsInput,
    amountArg?: number,
    typeArg?: PointsType,
    reasonArg?: string,
    referenceIdArg?: string | null
  ): Promise<PointsTransaction> {
    let userId: string;
    let amount: number;
    let type: PointsType;
    let reason: string;
    let referenceId: string | null = null;

    if (typeof userIdOrData === 'object') {
      userId = userIdOrData.userId;
      amount = userIdOrData.amount;
      type = userIdOrData.type || PointsType.EARNED;
      reason = userIdOrData.reason;
      referenceId = userIdOrData.referenceId ?? null;
    } else {
      userId = userIdOrData;
      amount = amountArg ?? 0;
      type = typeArg || PointsType.EARNED;
      reason = reasonArg || 'Points awarded';
      referenceId = referenceIdArg ?? null;
    }

    // 1 & 2: Atomic Prisma transaction: create PointsTransaction & update User totalPoints
    const { transaction, userCollegeId } = await prisma.$transaction(
      async (tx) => {
        const user = await tx.user.findUnique({
          where: { id: userId },
          select: { id: true, collegeId: true },
        });

        if (!user) {
          throw new Error(`User not found: ${userId}`);
        }

        const createdTx = await tx.pointsTransaction.create({
          data: {
            userId,
            points: amount,
            type,
            reason,
            submissionId: referenceId,
          },
        });

        await tx.user.update({
          where: { id: userId },
          data: {
            totalPoints: {
              increment: amount,
            },
          },
        });

        return {
          transaction: createdTx,
          userCollegeId: user.collegeId,
        };
      }
    );

    // 3: Update Redis Sorted Sets (Leaderboards)
    try {
      // Global Leaderboard
      await redis.zincrby('leaderboard:global', amount, userId);

      // College Leaderboard (if user belongs to a college)
      if (userCollegeId) {
        await redis.zincrby(`leaderboard:college:${userCollegeId}`, amount, userId);
      }
    } catch (err) {
      console.warn('[PointsService] Redis leaderboard update failed (continuing gracefully):', err);
    }

    return transaction;
  }

  async deductPoints(
    userId: string,
    amount: number,
    reason: string,
    referenceId?: string | null
  ): Promise<PointsTransaction> {
    const penaltyAmount = -Math.abs(amount);
    return this.awardPoints(
      userId,
      penaltyAmount,
      PointsType.PENALTY,
      reason,
      referenceId
    );
  }

  async getBalance(userId: string): Promise<number> {
    return pointsRepo.getUserPointsBalance(userId);
  }

  async getTransactionHistory(
    userId: string,
    options: { page?: number; limit?: number } = {}
  ): Promise<{ transactions: PointsTransactionWithSubmission[]; total: number }> {
    return pointsRepo.getPointsHistory(userId, options);
  }
}

export const pointsService = new PointsService();
