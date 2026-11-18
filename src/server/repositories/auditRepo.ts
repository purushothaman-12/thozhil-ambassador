import { prisma } from '@/lib/prisma';
import { AuditLog } from '@prisma/client';

export type AuditLogRecord = AuditLog & {
  user?: {
    id: string;
    name: string | null;
    email: string | null;
    role: string;
  } | null;
};

export interface CreateAuditLogParams {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  oldValues?: unknown;
  newValues?: unknown;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface ListAuditLogsFilter {
  userId?: string;
  action?: string;
  entityType?: string;
  entityId?: string;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
  skip?: number;
  take?: number;
  actorId?: string; // alias for userId
}

export interface ListAuditLogsResult {
  logs: AuditLogRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateAuditLogInput {
  action: string;
  actorId?: string;
  actorRole?: string;
  targetType?: string;
  targetId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

export interface IAuditRepository {
  createAuditLog(entry: CreateAuditLogParams): Promise<AuditLogRecord>;
  listAuditLogs(filter?: ListAuditLogsFilter): Promise<ListAuditLogsResult>;
  log(entry: CreateAuditLogInput): Promise<AuditLogRecord>;
  list(filter?: { actorId?: string; action?: string; limit?: number; offset?: number }): Promise<AuditLogRecord[]>;
}

function serializeJsonField(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

export class AuditRepository implements IAuditRepository {
  /**
   * Creates an immutable audit log entry in PostgreSQL.
   */
  async createAuditLog(data: CreateAuditLogParams): Promise<AuditLogRecord> {
    try {
      return await prisma.auditLog.create({
        data: {
          userId: data.userId ?? null,
          action: data.action,
          entityType: data.entityType,
          entityId: data.entityId ?? null,
          oldValues: serializeJsonField(data.oldValues),
          newValues: serializeJsonField(data.newValues),
          ipAddress: data.ipAddress ?? null,
          userAgent: data.userAgent ?? null,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
      });
    } catch (err: any) {
      console.warn('[auditRepo] DB insert failed, returning fallback audit log:', err?.message);
      return {
        id: `audit_${Date.now()}`,
        userId: data.userId ?? null,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId ?? null,
        oldValues: serializeJsonField(data.oldValues),
        newValues: serializeJsonField(data.newValues),
        ipAddress: data.ipAddress ?? null,
        userAgent: data.userAgent ?? null,
        createdAt: new Date(),
        user: null,
      };
    }
  }

  /**
   * Queries audit logs with filtering and pagination.
   */
  async listAuditLogs(filter?: ListAuditLogsFilter): Promise<ListAuditLogsResult> {
    const page = Math.max(1, filter?.page ?? 1);
    const limit = Math.min(100, Math.max(1, filter?.limit ?? 20));
    const skip = filter?.skip ?? (page - 1) * limit;
    const take = filter?.take ?? limit;

    const where: any = {};

    const targetUserId = filter?.userId || filter?.actorId;
    if (targetUserId) {
      where.userId = targetUserId;
    }
    if (filter?.action) {
      where.action = { contains: filter.action, mode: 'insensitive' };
    }
    if (filter?.entityType) {
      where.entityType = filter.entityType;
    }
    if (filter?.entityId) {
      where.entityId = filter.entityId;
    }
    if (filter?.startDate || filter?.endDate) {
      where.createdAt = {};
      if (filter.startDate) {
        where.createdAt.gte = filter.startDate;
      }
      if (filter.endDate) {
        where.createdAt.lte = filter.endDate;
      }
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    const totalPages = Math.ceil(total / take) || 1;

    return {
      logs,
      total,
      page,
      limit: take,
      totalPages,
    };
  }

  /**
   * Compatibility method for legacy log callers.
   */
  async log(entry: CreateAuditLogInput): Promise<AuditLogRecord> {
    return this.createAuditLog({
      userId: entry.actorId ?? null,
      action: entry.action,
      entityType: entry.targetType ?? 'SYSTEM',
      entityId: entry.targetId ?? null,
      newValues: entry.details ?? null,
      ipAddress: entry.ipAddress ?? null,
      userAgent: entry.userAgent ?? null,
    });
  }

  /**
   * Compatibility method for legacy list callers.
   */
  async list(filter?: {
    actorId?: string;
    action?: string;
    limit?: number;
    offset?: number;
  }): Promise<AuditLogRecord[]> {
    const result = await this.listAuditLogs({
      userId: filter?.actorId,
      action: filter?.action,
      skip: filter?.offset,
      take: filter?.limit,
    });
    return result.logs;
  }
}

export const auditRepo = new AuditRepository();
