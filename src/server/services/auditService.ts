import {
  AuditLogRecord,
  CreateAuditLogParams,
  ListAuditLogsFilter,
  ListAuditLogsResult,
  auditRepo,
} from '../repositories/auditRepo';

export interface IAuditService {
  logAction(
    userIdOrParams: string | null | undefined | CreateAuditLogParams,
    action?: string,
    entityType?: string,
    entityId?: string | null,
    oldValues?: unknown,
    newValues?: unknown,
    ipAddress?: string | null,
    userAgent?: string | null
  ): Promise<AuditLogRecord>;
  getAuditLogs(filter?: ListAuditLogsFilter): Promise<ListAuditLogsResult>;
  listLogs(filter?: ListAuditLogsFilter): Promise<AuditLogRecord[]>;
}

export class AuditService implements IAuditService {
  /**
   * Log an administrative or state-mutating action into PostgreSQL AuditLog.
   * Accepts either positional parameters or an object.
   */
  async logAction(
    userIdOrParams: string | null | undefined | CreateAuditLogParams,
    action?: string,
    entityType?: string,
    entityId?: string | null,
    oldValues?: unknown,
    newValues?: unknown,
    ipAddress?: string | null,
    userAgent?: string | null
  ): Promise<AuditLogRecord> {
    if (typeof userIdOrParams === 'object' && userIdOrParams !== null) {
      return auditRepo.createAuditLog(userIdOrParams);
    }

    return auditRepo.createAuditLog({
      userId: userIdOrParams ?? null,
      action: action ?? 'UNKNOWN_ACTION',
      entityType: entityType ?? 'SYSTEM',
      entityId: entityId ?? null,
      oldValues,
      newValues,
      ipAddress: ipAddress ?? null,
      userAgent: userAgent ?? null,
    });
  }

  /**
   * Fetch paginated audit logs with optional filters.
   */
  async getAuditLogs(filter?: ListAuditLogsFilter): Promise<ListAuditLogsResult> {
    return auditRepo.listAuditLogs(filter);
  }

  /**
   * Helper returning plain array of logs for compatibility.
   */
  async listLogs(filter?: ListAuditLogsFilter): Promise<AuditLogRecord[]> {
    const result = await auditRepo.listAuditLogs(filter);
    return result.logs;
  }
}

export const auditService = new AuditService();
