import { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger';
import { UserType } from '@event-platform/shared-types';

interface SecurityEvent {
  type: 'user_type_modification' | 'privilege_escalation' | 'unauthorized_access' | 'admin_action' | 'password_change';
  severity: 'low' | 'medium' | 'high' | 'critical';
  userId?: string;
  userEmail?: string;
  userType?: UserType;
  endpoint: string;
  method: string;
  ip?: string;
  userAgent?: string;
  details?: any;
  timestamp: string;
}

/**
 * Log de eventos de segurança com estrutura padronizada
 */
export const logSecurityEvent = (event: SecurityEvent): void => {
  const logLevel = event.severity === 'critical' ? 'error' :
                   event.severity === 'high' ? 'warn' :
                   event.severity === 'medium' ? 'warn' : 'info';

  logger[logLevel](`SECURITY_EVENT: ${event.type}`, {
    security_event: true,
    type: event.type,
    severity: event.severity,
    userId: event.userId,
    userEmail: event.userEmail,
    userType: event.userType,
    endpoint: event.endpoint,
    method: event.method,
    ip: event.ip,
    userAgent: event.userAgent,
    details: event.details,
    timestamp: event.timestamp
  });

  // Em produção, aqui seria enviado para sistema de monitoramento
  // como Datadog, New Relic, ou sistema customizado
};

/**
 * Middleware de monitoramento de segurança
 * Monitora tentativas suspeitas e ações administrativas
 */
export const securityMonitor = (req: any, res: Response, next: NextFunction): void => {
  const originalJson = res.json;
  
  // Override do método json para capturar respostas
  res.json = function(body: any) {
    // Monitora respostas de erro relacionadas à segurança
    if (body && !body.success) {
      const securityErrors = [
        'INSUFFICIENT_PERMISSION',
        'MISSING_USER_TYPE', 
        'ADMIN_REQUIRED_FOR_USER_TYPE_MODIFICATION',
        'FORCE_PASSWORD_CHANGE_REQUIRED',
        'INVALID_CURRENT_PASSWORD'
      ];

      if (securityErrors.includes(body.error)) {
        logSecurityEvent({
          type: body.error === 'INSUFFICIENT_PERMISSION' || body.error === 'MISSING_USER_TYPE' 
                ? 'unauthorized_access' 
                : body.error === 'ADMIN_REQUIRED_FOR_USER_TYPE_MODIFICATION'
                ? 'privilege_escalation'
                : 'admin_action',
          severity: body.error === 'ADMIN_REQUIRED_FOR_USER_TYPE_MODIFICATION' ? 'high' : 'medium',
          userId: req.userId,
          userEmail: req.userEmail,
          userType: req.userType,
          endpoint: req.originalUrl,
          method: req.method,
          ip: req.ip || req.connection?.remoteAddress,
          userAgent: req.get('User-Agent'),
          details: {
            error: body.error,
            message: body.message,
            statusCode: res.statusCode
          },
          timestamp: new Date().toISOString()
        });
      }
    }

    // Monitora ações administrativas bem-sucedidas
    if (body && body.success) {
      const adminEndpoints = ['/api/auth/change-password'];
      const isAdminAction = adminEndpoints.some(endpoint => req.originalUrl.includes(endpoint));
      
      if (isAdminAction || req.userType === UserType.ADMIN) {
        logSecurityEvent({
          type: req.originalUrl.includes('change-password') ? 'password_change' : 'admin_action',
          severity: 'low',
          userId: req.userId,
          userEmail: req.userEmail,
          userType: req.userType,
          endpoint: req.originalUrl,
          method: req.method,
          ip: req.ip || req.connection?.remoteAddress,
          userAgent: req.get('User-Agent'),
          details: {
            action: 'success',
            statusCode: res.statusCode
          },
          timestamp: new Date().toISOString()
        });
      }
    }

    return originalJson.call(this, body);
  };

  next();
};

/**
 * Middleware específico para detectar tentativas de modificação de user_type
 */
export const monitorUserTypeModification = (req: any, _res: Response, next: NextFunction): void => {
  if (req.body && req.body.userType !== undefined) {
    logSecurityEvent({
      type: 'user_type_modification',
      severity: 'high',
      userId: req.userId,
      userEmail: req.userEmail,
      userType: req.userType,
      endpoint: req.originalUrl,
      method: req.method,
      ip: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('User-Agent'),
      details: {
        currentUserType: req.userType,
        attemptedUserType: req.body.userType,
        bodyContent: JSON.stringify(req.body)
      },
      timestamp: new Date().toISOString()
    });
  }

  next();
};

/**
 * Middleware para monitorar tentativas de acesso admin
 */
export const monitorAdminAccess = (req: any, _res: Response, next: NextFunction): void => {
  // Monitora tentativas de acesso a endpoints administrativos
  const adminPatterns = [
    '/api/admin/',
    '/api/users/',
    '/seed'
  ];

  const isAdminEndpoint = adminPatterns.some(pattern => req.originalUrl.includes(pattern));
  
  if (isAdminEndpoint) {
    logSecurityEvent({
      type: 'admin_action',
      severity: req.userType === UserType.ADMIN ? 'low' : 'high',
      userId: req.userId,
      userEmail: req.userEmail,
      userType: req.userType,
      endpoint: req.originalUrl,
      method: req.method,
      ip: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('User-Agent'),
      details: {
        hasAdminPermission: req.userType === UserType.ADMIN,
        accessAttempt: 'admin_endpoint'
      },
      timestamp: new Date().toISOString()
    });
  }

  next();
};

/**
 * Middleware para rate limiting de segurança
 * Detecta múltiplas tentativas suspeitas do mesmo IP
 */
const suspiciousIPs = new Map<string, { count: number, firstSeen: Date, lastSeen: Date }>();

export const securityRateLimit = (req: Request, _res: Response, next: NextFunction): void => {
  const clientIP = req.ip || req.connection?.remoteAddress || 'unknown';
  const now = new Date();
  
  // Limpa entradas antigas (mais de 1 hora)
  for (const [ip, data] of suspiciousIPs.entries()) {
    if (now.getTime() - data.lastSeen.getTime() > 60 * 60 * 1000) {
      suspiciousIPs.delete(ip);
    }
  }

  // Atualiza contador para IP atual
  const existing = suspiciousIPs.get(clientIP);
  if (existing) {
    existing.count++;
    existing.lastSeen = now;
  } else {
    suspiciousIPs.set(clientIP, {
      count: 1,
      firstSeen: now,
      lastSeen: now
    });
  }

  const ipData = suspiciousIPs.get(clientIP)!;
  
  // Log se IP está fazendo muitas tentativas suspeitas
  if (ipData.count > 10) {
    logSecurityEvent({
      type: 'unauthorized_access',
      severity: 'high',
      endpoint: req.originalUrl,
      method: req.method,
      ip: clientIP,
      userAgent: req.get('User-Agent'),
      details: {
        reason: 'excessive_requests',
        requestCount: ipData.count,
        timeWindow: `${Math.round((now.getTime() - ipData.firstSeen.getTime()) / 1000 / 60)} minutes`
      },
      timestamp: new Date().toISOString()
    });
  }

  next();
};

/**
 * Exporta função para buscar estatísticas de segurança
 */
export const getSecurityStats = () => {
  return {
    suspiciousIPs: Array.from(suspiciousIPs.entries()).map(([ip, data]) => ({
      ip,
      requestCount: data.count,
      firstSeen: data.firstSeen,
      lastSeen: data.lastSeen
    })),
    totalSuspiciousIPs: suspiciousIPs.size,
    timestamp: new Date().toISOString()
  };
};