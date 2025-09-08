import { Pool } from 'pg';
import { pool } from '../config/database';
import { logger } from '../config/logger';
import { UserType } from '@event-platform/shared-types';

export interface AuditLogEntry {
  id?: string;
  userId: string;
  userEmail?: string;
  userType?: UserType;
  action: string;
  endpoint: string;
  method: string;
  ip: string;
  userAgent?: string;
  success: boolean;
  errorCode?: string;
  details?: Record<string, any>;
  timestamp?: Date;
}

export class AuditLogService {
  private pool: Pool;

  constructor() {
    this.pool = pool;
  }

  /**
   * Registra uma tentativa de acesso (autorizada ou não)
   */
  async logSecurityEvent(entry: AuditLogEntry): Promise<void> {
    try {
      const query = `
        INSERT INTO audit_log (
          user_id, user_email, user_type, action, endpoint, method, 
          ip, user_agent, success, error_code, details, timestamp
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      `;

      const values = [
        entry.userId,
        entry.userEmail || null,
        entry.userType || null,
        entry.action,
        entry.endpoint,
        entry.method,
        entry.ip,
        entry.userAgent || null,
        entry.success,
        entry.errorCode || null,
        entry.details ? JSON.stringify(entry.details) : null,
        new Date()
      ];

      await this.pool.query(query, values);

      // Log estruturado para alertas e monitoramento
      if (!entry.success) {
        logger.warn('Security audit log - unauthorized access attempt', {
          userId: entry.userId,
          userEmail: entry.userEmail,
          userType: entry.userType,
          action: entry.action,
          endpoint: entry.endpoint,
          method: entry.method,
          ip: entry.ip,
          userAgent: entry.userAgent,
          errorCode: entry.errorCode,
          details: entry.details,
          severity: 'SECURITY_WARNING'
        });
      }

    } catch (error) {
      // Erro ao gravar log não deve quebrar a aplicação
      logger.error('Erro ao registrar log de auditoria', {
        error: error instanceof Error ? error.message : 'Unknown error',
        auditEntry: entry
      });
    }
  }

  /**
   * Log de tentativa de acesso não autorizado
   */
  async logUnauthorizedAccess(
    userId: string,
    userEmail: string,
    userType: UserType,
    endpoint: string,
    method: string,
    ip: string,
    userAgent: string,
    errorCode: string,
    details?: Record<string, any>
  ): Promise<void> {
    await this.logSecurityEvent({
      userId,
      userEmail,
      userType,
      action: 'UNAUTHORIZED_ACCESS',
      endpoint,
      method,
      ip,
      userAgent,
      success: false,
      errorCode,
      details
    });
  }

  /**
   * Log de acesso autorizado a recursos sensíveis
   */
  async logAuthorizedSensitiveAccess(
    userId: string,
    userEmail: string,
    userType: UserType,
    endpoint: string,
    method: string,
    ip: string,
    userAgent: string,
    action: string,
    details?: Record<string, any>
  ): Promise<void> {
    await this.logSecurityEvent({
      userId,
      userEmail,
      userType,
      action,
      endpoint,
      method,
      ip,
      userAgent,
      success: true,
      details
    });
  }

  /**
   * Log de modificações administrativas
   */
  async logAdminAction(
    adminUserId: string,
    adminEmail: string,
    targetUserId: string,
    action: string,
    endpoint: string,
    method: string,
    ip: string,
    userAgent: string,
    details?: Record<string, any>
  ): Promise<void> {
    await this.logSecurityEvent({
      userId: adminUserId,
      userEmail: adminEmail,
      userType: UserType.ADMIN,
      action,
      endpoint,
      method,
      ip,
      userAgent,
      success: true,
      details: {
        ...details,
        targetUserId,
        adminAction: true
      }
    });
  }

  /**
   * Busca logs de auditoria com filtros
   */
  async getAuditLogs(
    filters: {
      userId?: string;
      startDate?: Date;
      endDate?: Date;
      success?: boolean;
      action?: string;
      limit?: number;
      offset?: number;
    } = {}
  ): Promise<AuditLogEntry[]> {
    try {
      let query = `
        SELECT id, user_id, user_email, user_type, action, endpoint, method,
               ip, user_agent, success, error_code, details, timestamp
        FROM audit_log
        WHERE 1=1
      `;
      
      const values: any[] = [];
      let valueIndex = 1;

      if (filters.userId) {
        query += ` AND user_id = $${valueIndex}`;
        values.push(filters.userId);
        valueIndex++;
      }

      if (filters.startDate) {
        query += ` AND timestamp >= $${valueIndex}`;
        values.push(filters.startDate);
        valueIndex++;
      }

      if (filters.endDate) {
        query += ` AND timestamp <= $${valueIndex}`;
        values.push(filters.endDate);
        valueIndex++;
      }

      if (filters.success !== undefined) {
        query += ` AND success = $${valueIndex}`;
        values.push(filters.success);
        valueIndex++;
      }

      if (filters.action) {
        query += ` AND action = $${valueIndex}`;
        values.push(filters.action);
        valueIndex++;
      }

      query += ' ORDER BY timestamp DESC';

      if (filters.limit) {
        query += ` LIMIT $${valueIndex}`;
        values.push(filters.limit);
        valueIndex++;
      }

      if (filters.offset) {
        query += ` OFFSET $${valueIndex}`;
        values.push(filters.offset);
        valueIndex++;
      }

      const result = await this.pool.query(query, values);

      return result.rows.map(row => ({
        id: row.id,
        userId: row.user_id,
        userEmail: row.user_email,
        userType: row.user_type,
        action: row.action,
        endpoint: row.endpoint,
        method: row.method,
        ip: row.ip,
        userAgent: row.user_agent,
        success: row.success,
        errorCode: row.error_code,
        details: row.details ? JSON.parse(row.details) : null,
        timestamp: row.timestamp
      }));

    } catch (error) {
      logger.error('Erro ao buscar logs de auditoria', {
        error: error instanceof Error ? error.message : 'Unknown error',
        filters
      });
      return [];
    }
  }

  /**
   * Detecta padrões suspeitos de tentativas de acesso
   */
  async getSuspiciousActivity(
    timeWindowMinutes: number = 15,
    maxAttempts: number = 5
  ): Promise<Array<{ ip: string; attempts: number; lastAttempt: Date }>> {
    try {
      const query = `
        SELECT ip, COUNT(*) as attempts, MAX(timestamp) as last_attempt
        FROM audit_log
        WHERE success = false 
          AND timestamp >= NOW() - INTERVAL '${timeWindowMinutes} minutes'
        GROUP BY ip
        HAVING COUNT(*) >= $1
        ORDER BY attempts DESC, last_attempt DESC
      `;

      const result = await this.pool.query(query, [maxAttempts]);

      return result.rows.map(row => ({
        ip: row.ip,
        attempts: parseInt(row.attempts),
        lastAttempt: row.last_attempt
      }));

    } catch (error) {
      logger.error('Erro ao buscar atividades suspeitas', {
        error: error instanceof Error ? error.message : 'Unknown error',
        timeWindowMinutes,
        maxAttempts
      });
      return [];
    }
  }
}

export const auditLogService = new AuditLogService();