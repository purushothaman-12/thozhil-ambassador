import { prisma } from '@/lib/prisma';
import { PointsTransaction, PointsType, Prisma } from '@prisma/client';

export type PointsTransactionWithSubmission = Prisma.PointsTransactionGetPayload<{
  include: {
    submission: {
      include: {
        task: true;
      };
    };
  };
}>;

export type PointsTransactionRecord = PointsTransaction;

export interface CreatePointsTransactionInput {
  userId: string;
  points: number;
  type?: PointsType;
  reason: string;
  submissionId?: string | null;
}

export interface PointsHistoryFilterParams {
  userId: string;
  page?: number;
  limit?: number;
}

export interface IPointsRepository {
  createTransaction(
    data: CreatePointsTransactionInput,
    tx?: Prisma.TransactionClient
  ): Promise<PointsTransaction>;
  getUserPointsBalance(userId: string): Promise<number>;
  getPointsHistory(
    userId: string,
    options?: { page?: number; limit?: number }
  ): Promise<{ transactions: PointsTransactionWithSubmission[]; total: number }>;
  getUserBalance(userId: string): Promise<number>;
  listUserHistory(
    userId: string,
    limit?: number,
    offset?: number
  ): Promise<PointsTransaction[]>;
}

export class PointsRepository implements IPointsRepository {
  async createTransaction(
    data: CreatePointsTransactionInput,
    tx?: Prisma.TransactionClient
  ): Promise<PointsTransaction> {
    const client = tx || prisma;
    return client.pointsTransaction.create({
      data: {
        userId: data.userId,
        points: data.points,
        type: data.type || PointsType.EARNED,
        reason: data.reason,
        submissionId: data.submissionId ?? null,
      },
    });
  }

  async getUserPointsBalance(userId: string): Promise<number> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { totalPoints: true },
    });
    return user?.totalPoints ?? 0;
  }

  async getPointsHistory(
    userId: string,
    options: { page?: number; limit?: number } = {}
  ): Promise<{ transactions: PointsTransactionWithSubmission[]; total: number }> {
    const page = Math.max(1, options.page || 1);
    const limit = Math.min(100, Math.max(1, options.limit || 20));
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      prisma.pointsTransaction.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          submission: {
            include: {
              task: true,
            },
          },
        },
      }),
      prisma.pointsTransaction.count({
        where: { userId },
      }),
    ]);

    return { transactions, total };
  }

  // Alias methods for compatibility
  async getUserBalance(userId: string): Promise<number> {
    return this.getUserPointsBalance(userId);
  }

  async listUserHistory(
    userId: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<PointsTransaction[]> {
    return prisma.pointsTransaction.findMany({
      where: { userId },
      skip: Math.max(0, offset),
      take: Math.min(100, Math.max(1, limit)),
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const pointsRepo = new PointsRepository();
