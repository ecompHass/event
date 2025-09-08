import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth';
import { auditLogService } from '../services/auditLog';
import { logger } from '../config/logger';
import { UserType } from '@event-platform/shared-types';

const authService = new AuthService();

/**
 * Interface para adicionar dados do usuário no Request
 */
export interface AuthenticatedRequest extends Request {
  userId?: string;
  userEmail?: string;
  userType?: UserType;
}

/**
 * Middleware para autenticar requisições via token JWT
 */
export const authenticateToken = async (
  req: AuthenticatedRequest, 
  res: Response, 
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Token de autenticação necessário',
        error: 'MISSING_TOKEN',
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Verifica se o token é válido
    const decoded = authService.verifyToken(token);
    
    if (!decoded) {
      res.status(403).json({
        success: false,
        message: 'Token de autenticação inválido ou expirado',
        error: 'INVALID_TOKEN',
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Busca dados completos do usuário incluindo userType
    const user = await authService.getUserById(decoded.userId);
    
    if (!user) {
      res.status(403).json({
        success: false,
        message: 'Usuário não encontrado',
        error: 'USER_NOT_FOUND',
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Adiciona informações do usuário na requisição
    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    req.userType = user.userType;

    next();

  } catch (error) {
    logger.error('Erro no middleware de autenticação', { 
      error: error instanceof Error ? error.message : 'Unknown error'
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
 * Middleware opcional para autenticar requisições
 * Não retorna erro se não houver token, apenas não adiciona dados do usuário
 */
export const optionalAuth = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = authService.verifyToken(token);
      if (decoded) {
        const user = await authService.getUserById(decoded.userId);
        if (user) {
          req.userId = decoded.userId;
          req.userEmail = decoded.email;
          req.userType = user.userType;
        }
      }
    }

    next();

  } catch (error) {
    // Em caso de erro, apenas continua sem adicionar dados do usuário
    logger.warn('Erro no middleware de autenticação opcional', { 
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    next();
  }
};

/**
 * Hierarquia de perfis de usuário
 * Valor numérico maior = mais permissões
 */
const USER_HIERARCHY: Record<UserType, number> = {
  [UserType.USUARIO]: 1,
  [UserType.ORGANIZADOR]: 2,
  [UserType.ADMIN]: 3,
};

/**
 * Verifica se um tipo de usuário atende ao nível mínimo requerido
 */
const hasRequiredPermission = (userType: UserType, requiredLevel: UserType): boolean => {
  return USER_HIERARCHY[userType] >= USER_HIERARCHY[requiredLevel];
};

/**
 * Middleware de autorização baseado em roles com hierarquia
 * ADMIN > ORGANIZADOR > USUARIO
 * Deve ser usado APÓS o authenticateToken
 */
export const requireRole = (...allowedRoles: UserType[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.userType) {
      logger.warn('Tentativa de acesso sem userType definido', {
        userId: req.userId,
        userEmail: req.userEmail,
        endpoint: req.originalUrl,
        method: req.method
      });

      res.status(403).json({
        success: false,
        message: 'Acesso negado: tipo de usuário não identificado',
        error: 'MISSING_USER_TYPE',
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Verifica se o usuário tem permissão para pelo menos um dos roles necessários
    const hasPermission = allowedRoles.some(role => hasRequiredPermission(req.userType!, role));

    if (!hasPermission) {
      // Log de auditoria para tentativa de acesso não autorizado
      const details = {
        userLevel: USER_HIERARCHY[req.userType],
        requiredRoles: allowedRoles,
        requiredLevels: allowedRoles.map(role => ({ role, level: USER_HIERARCHY[role] })),
        requiredMinLevel: Math.min(...allowedRoles.map(role => USER_HIERARCHY[role]))
      };

      logger.warn('Tentativa de acesso não autorizado', {
        userId: req.userId,
        userEmail: req.userEmail,
        userType: req.userType,
        endpoint: req.originalUrl,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        timestamp: new Date().toISOString(),
        ...details
      });

      // Registra no sistema de auditoria
      auditLogService.logUnauthorizedAccess(
        req.userId!,
        req.userEmail!,
        req.userType!,
        req.originalUrl,
        req.method,
        req.ip || 'unknown',
        req.get('User-Agent') || 'unknown',
        'INSUFFICIENT_PERMISSION',
        details
      );

      res.status(403).json({
        success: false,
        message: 'Acesso negado: permissão insuficiente',
        error: 'INSUFFICIENT_PERMISSION',
        details: {
          userLevel: USER_HIERARCHY[req.userType],
          requiredMinLevel: Math.min(...allowedRoles.map(role => USER_HIERARCHY[role]))
        },
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Log de acesso autorizado a recursos sensíveis (admin/organizador)
    const isSensitiveEndpoint = req.originalUrl.includes('/admin') || 
                               req.originalUrl.includes('/events') ||
                               req.originalUrl.includes('/enrollments');
                               
    if (isSensitiveEndpoint && req.userType && [UserType.ADMIN, UserType.ORGANIZADOR].includes(req.userType)) {
      auditLogService.logAuthorizedSensitiveAccess(
        req.userId!,
        req.userEmail!,
        req.userType,
        req.originalUrl,
        req.method,
        req.ip || 'unknown',
        req.get('User-Agent') || 'unknown',
        'AUTHORIZED_SENSITIVE_ACCESS',
        {
          requiredRoles: allowedRoles,
          userLevel: USER_HIERARCHY[req.userType]
        }
      );
    }

    next();
  };
};

/**
 * Middleware para permitir apenas ADMIN
 */
export const requireAdmin = requireRole(UserType.ADMIN);

/**
 * Middleware para permitir ADMIN e ORGANIZADOR
 */
export const requireAdminOrOrganizer = requireRole(UserType.ADMIN, UserType.ORGANIZADOR);

/**
 * Middleware para prevenir modificação do campo user_type
 * Remove user_type do body da requisição para prevenir privilege escalation
 */
export const preventUserTypeModification = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  if (req.body && req.body.userType !== undefined) {
    // Log da tentativa de modificação de user_type
    logger.warn('Tentativa de modificação de user_type detectada', {
      userId: req.userId,
      userEmail: req.userEmail,
      currentUserType: req.userType,
      attemptedUserType: req.body.userType,
      endpoint: req.originalUrl,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      body: JSON.stringify(req.body)
    });

    // Remove o campo user_type do body para prevenir modificação
    delete req.body.userType;

    // Para endpoints administrativos, permitir modificação apenas para ADMIN
    const isAdminEndpoint = req.originalUrl.includes('/admin/') || req.originalUrl.includes('/users/');
    
    if (isAdminEndpoint && req.userType !== UserType.ADMIN) {
      res.status(403).json({
        success: false,
        message: 'Acesso negado: apenas administradores podem modificar tipos de usuário',
        error: 'ADMIN_REQUIRED_FOR_USER_TYPE_MODIFICATION',
        timestamp: new Date().toISOString()
      });
      return;
    }
  }

  next();
};

/**
 * Middleware para verificar se usuário precisa mudar a senha
 * Bloqueia acesso a endpoints protegidos se force_password_change = true
 */
export const enforcePasswordChange = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  // Permite sempre o endpoint de mudança de senha
  if (req.originalUrl === '/api/auth/change-password') {
    next();
    return;
  }

  // Permite endpoints básicos que não requerem mudança de senha
  const allowedEndpoints = [
    '/api/auth/profile',
    '/api/auth/logout',
    '/api/health'
  ];

  if (allowedEndpoints.some(endpoint => req.originalUrl.startsWith(endpoint))) {
    next();
    return;
  }

  // Se o usuário tem userType definido e precisa mudar a senha
  if (req.userType && req.userId) {
    // Buscar informação completa do usuário para verificar force_password_change
    // Como já temos o userType, significa que passou pelo authenticateToken
    // que já fez a busca completa do usuário
    const authService = new AuthService();
    authService.getUserById(req.userId).then(user => {
      if (user && user.forcePasswordChange) {
        logger.warn('Acesso bloqueado por mudança obrigatória de senha', {
          userId: req.userId,
          userEmail: req.userEmail,
          userType: req.userType,
          endpoint: req.originalUrl,
          method: req.method
        });

        res.status(403).json({
          success: false,
          message: 'Mudança de senha obrigatória. Altere sua senha antes de continuar.',
          error: 'FORCE_PASSWORD_CHANGE_REQUIRED',
          requiresPasswordChange: true,
          changePasswordEndpoint: '/api/auth/change-password',
          timestamp: new Date().toISOString()
        });
        return;
      }
      next();
    }).catch(error => {
      logger.error('Erro ao verificar force_password_change', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: req.userId
      });
      next(); // Em caso de erro, permite continuar para não quebrar o fluxo
    });
    return;
  }

  next();
};