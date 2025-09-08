import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { auditLogService } from '../services/auditLog';
import { logger } from '../config/logger';

/**
 * Controller para obter logs de auditoria de segurança
 */
export const getSecurityAuditLogs = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { userId, startDate, endDate, success, action, limit, offset } = req.query;

    const filters: any = {};
    
    if (userId) filters.userId = userId as string;
    if (startDate) filters.startDate = new Date(startDate as string);
    if (endDate) filters.endDate = new Date(endDate as string);
    if (success !== undefined) filters.success = success === 'true';
    if (action) filters.action = action as string;
    if (limit) filters.limit = parseInt(limit as string);
    if (offset) filters.offset = parseInt(offset as string);

    const auditLogs = await auditLogService.getAuditLogs(filters);

    // Log administrativo da consulta
    auditLogService.logAdminAction(
      req.userId!,
      req.userEmail!,
      '',
      'VIEW_AUDIT_LOGS',
      req.originalUrl,
      req.method,
      req.ip || 'unknown',
      req.get('User-Agent') || 'unknown',
      { filters, resultCount: auditLogs.length }
    );

    res.status(200).json({
      success: true,
      message: 'Logs de auditoria obtidos com sucesso',
      data: auditLogs,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('Erro no controller de logs de auditoria', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      adminUserId: req.userId
    });

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: 'INTERNAL_ERROR',
      timestamp: new Date().toISOString()
    });
  }
};

/**
 * Controller para obter atividades suspeitas
 */
export const getSuspiciousActivity = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { timeWindowMinutes, maxAttempts } = req.query;

    const timeWindow = timeWindowMinutes ? parseInt(timeWindowMinutes as string) : 15;
    const maxAttemptsThreshold = maxAttempts ? parseInt(maxAttempts as string) : 5;

    const suspiciousActivity = await auditLogService.getSuspiciousActivity(timeWindow, maxAttemptsThreshold);

    // Log administrativo da consulta
    auditLogService.logAdminAction(
      req.userId!,
      req.userEmail!,
      '',
      'VIEW_SUSPICIOUS_ACTIVITY',
      req.originalUrl,
      req.method,
      req.ip || 'unknown',
      req.get('User-Agent') || 'unknown',
      { 
        timeWindow, 
        maxAttemptsThreshold, 
        suspiciousIpCount: suspiciousActivity.length 
      }
    );

    res.status(200).json({
      success: true,
      message: 'Atividades suspeitas obtidas com sucesso',
      data: {
        suspiciousIps: suspiciousActivity,
        criteria: {
          timeWindowMinutes: timeWindow,
          maxAttempts: maxAttemptsThreshold
        }
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('Erro no controller de atividades suspeitas', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      adminUserId: req.userId
    });

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: 'INTERNAL_ERROR',
      timestamp: new Date().toISOString()
    });
  }
};