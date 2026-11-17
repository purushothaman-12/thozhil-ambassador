import { prisma } from '@/lib/prisma';
import { EvidenceType, Prisma, SubmissionStatus, TaskSubmission } from '@prisma/client';

export type SubmissionWithDetails = Prisma.TaskSubmissionGetPayload<{
  include: {
    evidence: true;
    task: {
      include: {
        category: true;
        campaign: true;
      };
    };
    user: {
      select: {
        id: true;
        name: true;
        email: true;
        avatarUrl: true;
        college: true;
        department: true;
      };
    };
    reviewedBy: {
      select: {
        id: true;
        name: true;
        email: true;
      };
    };
  };
}>;

export type SubmissionRecord = SubmissionWithDetails;

export interface CreateEvidenceInput {
  type?: EvidenceType;
  url: string;
  description?: string | null;
  fileKey?: string | null;
  fileSize?: number | null;
  mimeType?: string | null;
}

export interface CreateSubmissionWithEvidenceInput {
  taskId: string;
  userId: string;
  notes?: string | null;
  evidence: CreateEvidenceInput[];
}

export type CreateSubmissionInput = CreateSubmissionWithEvidenceInput;

export interface ReviewSubmissionInput {
  status: SubmissionStatus;
  feedback?: string | null;
  awardedPoints?: number | null;
  reviewedById: string;
}

export interface SubmissionFilterParams {
  userId?: string;
  taskId?: string;
  status?: SubmissionStatus;
  page?: number;
  limit?: number;
}

export interface ISubmissionRepository {
  createSubmissionWithEvidence(data: CreateSubmissionWithEvidenceInput): Promise<SubmissionWithDetails>;
  findById(id: string): Promise<SubmissionWithDetails | null>;
  findByUserAndTask(userId: string, taskId: string): Promise<SubmissionWithDetails | null>;
  listSubmissions(filters?: SubmissionFilterParams): Promise<{ submissions: SubmissionWithDetails[]; total: number }>;
  updateStatus(id: string, review: ReviewSubmissionInput): Promise<TaskSubmission | null>;
  listByUser(userId: string): Promise<SubmissionWithDetails[]>;
  listByTask(taskId: string): Promise<SubmissionWithDetails[]>;
  count(filters?: SubmissionFilterParams): Promise<number>;
}

export class SubmissionRepository implements ISubmissionRepository {
  async createSubmissionWithEvidence(data: CreateSubmissionWithEvidenceInput): Promise<SubmissionWithDetails> {
    const { taskId, userId, notes, evidence } = data;

    return prisma.taskSubmission.create({
      data: {
        taskId,
        userId,
        notes: notes ?? null,
        status: SubmissionStatus.PENDING,
        evidence: {
          create: evidence.map((item) => ({
            type: item.type || EvidenceType.LINK,
            url: item.url,
            description: item.description ?? null,
            fileKey: item.fileKey ?? null,
            fileSize: item.fileSize ?? null,
            mimeType: item.mimeType ?? null,
          })),
        },
      },
      include: {
        evidence: true,
        task: {
          include: {
            category: true,
            campaign: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            college: true,
            department: true,
          },
        },
        reviewedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findById(id: string): Promise<SubmissionWithDetails | null> {
    return prisma.taskSubmission.findUnique({
      where: { id },
      include: {
        evidence: true,
        task: {
          include: {
            category: true,
            campaign: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            college: true,
            department: true,
          },
        },
        reviewedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findByUserAndTask(userId: string, taskId: string): Promise<SubmissionWithDetails | null> {
    return prisma.taskSubmission.findFirst({
      where: {
        userId,
        taskId,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        evidence: true,
        task: {
          include: {
            category: true,
            campaign: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            college: true,
            department: true,
          },
        },
        reviewedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async listSubmissions(filters: SubmissionFilterParams = {}): Promise<{ submissions: SubmissionWithDetails[]; total: number }> {
    const { userId, taskId, status, page = 1, limit = 20 } = filters;
    const skip = Math.max(0, (page - 1) * limit);
    const take = Math.min(100, Math.max(1, limit));

    const where: Prisma.TaskSubmissionWhereInput = {};
    if (userId) where.userId = userId;
    if (taskId) where.taskId = taskId;
    if (status) where.status = status;

    const [submissions, total] = await Promise.all([
      prisma.taskSubmission.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          evidence: true,
          task: {
            include: {
              category: true,
              campaign: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatarUrl: true,
              college: true,
              department: true,
            },
          },
          reviewedBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.taskSubmission.count({ where }),
    ]);

    return { submissions, total };
  }

  async updateStatus(id: string, review: ReviewSubmissionInput): Promise<TaskSubmission | null> {
    try {
      return await prisma.taskSubmission.update({
        where: { id },
        data: {
          status: review.status,
          feedback: review.feedback ?? null,
          awardedPoints: review.awardedPoints ?? null,
          reviewedById: review.reviewedById,
          reviewedAt: new Date(),
        },
      });
    } catch {
      return null;
    }
  }

  async listByUser(userId: string): Promise<SubmissionWithDetails[]> {
    const res = await this.listSubmissions({ userId, limit: 100 });
    return res.submissions;
  }

  async listByTask(taskId: string): Promise<SubmissionWithDetails[]> {
    const res = await this.listSubmissions({ taskId, limit: 100 });
    return res.submissions;
  }

  async count(filters: SubmissionFilterParams = {}): Promise<number> {
    const { userId, taskId, status } = filters;
    const where: Prisma.TaskSubmissionWhereInput = {};
    if (userId) where.userId = userId;
    if (taskId) where.taskId = taskId;
    if (status) where.status = status;

    return prisma.taskSubmission.count({ where });
  }
}

export const submissionRepo = new SubmissionRepository();
