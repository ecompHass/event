import { Response, NextFunction } from 'express';
import { requireRole, AuthenticatedRequest } from '../auth';
import { auditLogService } from '../../services/auditLog';
import { UserType } from '@event-platform/shared-types';

// Mock do auditLogService
jest.mock('../../services/auditLog', () => ({
  auditLogService: {
    logUnauthorizedAccess: jest.fn(),
    logAuthorizedSensitiveAccess: jest.fn()
  }
}));

// Mock do logger
jest.mock('../../config/logger', () => ({
  logger: {
    warn: jest.fn(),
    error: jest.fn(),
    info: jest.fn()
  }
}));

describe('Middleware requireRole', () => {
  let mockRequest: Partial<AuthenticatedRequest>;
  let mockResponse: Partial<Response>;
  let nextFunction: NextFunction;

  beforeEach(() => {
    mockRequest = {
      userId: 'test-user-id',
      userEmail: 'test@example.com',
      originalUrl: '/api/test',
      method: 'GET',
      ip: '127.0.0.1',
      get: jest.fn().mockReturnValue('Test User Agent')
    };

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    nextFunction = jest.fn();

    // Reset mocks
    jest.clearAllMocks();
  });

  describe('Hierarquia de Permissões', () => {
    it('ADMIN deve ter acesso a endpoints de USUARIO', () => {
      mockRequest.userType = UserType.ADMIN;
      const middleware = requireRole(UserType.USUARIO);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(nextFunction).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('ADMIN deve ter acesso a endpoints de ORGANIZADOR', () => {
      mockRequest.userType = UserType.ADMIN;
      const middleware = requireRole(UserType.ORGANIZADOR);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(nextFunction).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('ADMIN deve ter acesso a endpoints de ADMIN', () => {
      mockRequest.userType = UserType.ADMIN;
      const middleware = requireRole(UserType.ADMIN);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(nextFunction).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('ORGANIZADOR deve ter acesso a endpoints de USUARIO', () => {
      mockRequest.userType = UserType.ORGANIZADOR;
      const middleware = requireRole(UserType.USUARIO);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(nextFunction).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('ORGANIZADOR deve ter acesso a endpoints de ORGANIZADOR', () => {
      mockRequest.userType = UserType.ORGANIZADOR;
      const middleware = requireRole(UserType.ORGANIZADOR);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(nextFunction).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('ORGANIZADOR NÃO deve ter acesso a endpoints de ADMIN', () => {
      mockRequest.userType = UserType.ORGANIZADOR;
      const middleware = requireRole(UserType.ADMIN);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(nextFunction).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(403);
    });

    it('USUARIO deve ter acesso a endpoints de USUARIO', () => {
      mockRequest.userType = UserType.USUARIO;
      const middleware = requireRole(UserType.USUARIO);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(nextFunction).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('USUARIO NÃO deve ter acesso a endpoints de ORGANIZADOR', () => {
      mockRequest.userType = UserType.USUARIO;
      const middleware = requireRole(UserType.ORGANIZADOR);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(nextFunction).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(403);
    });

    it('USUARIO NÃO deve ter acesso a endpoints de ADMIN', () => {
      mockRequest.userType = UserType.USUARIO;
      const middleware = requireRole(UserType.ADMIN);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(nextFunction).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(403);
    });
  });

  describe('Múltiplos Roles', () => {
    it('deve permitir acesso quando usuário atende a qualquer dos roles', () => {
      mockRequest.userType = UserType.ORGANIZADOR;
      const middleware = requireRole(UserType.ADMIN, UserType.ORGANIZADOR);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(nextFunction).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('deve negar acesso quando usuário não atende a nenhum dos roles', () => {
      mockRequest.userType = UserType.USUARIO;
      const middleware = requireRole(UserType.ADMIN, UserType.ORGANIZADOR);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(nextFunction).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(403);
    });
  });

  describe('Casos de Erro', () => {
    it('deve retornar 403 quando userType não está definido', () => {
      mockRequest.userType = undefined;
      const middleware = requireRole(UserType.USUARIO);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(nextFunction).not.toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'MISSING_USER_TYPE'
        })
      );
    });
  });

  describe('Logs de Auditoria', () => {
    it('deve registrar tentativa de acesso não autorizado', () => {
      mockRequest.userType = UserType.USUARIO;
      mockRequest.originalUrl = '/api/admin/test';
      const middleware = requireRole(UserType.ADMIN);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(auditLogService.logUnauthorizedAccess).toHaveBeenCalledWith(
        'test-user-id',
        'test@example.com',
        UserType.USUARIO,
        '/api/admin/test',
        'GET',
        '127.0.0.1',
        'Test User Agent',
        'INSUFFICIENT_PERMISSION',
        expect.any(Object)
      );
    });

    it('deve registrar acesso autorizado a endpoint sensível', () => {
      mockRequest.userType = UserType.ADMIN;
      mockRequest.originalUrl = '/api/admin/users';
      const middleware = requireRole(UserType.ADMIN);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(auditLogService.logAuthorizedSensitiveAccess).toHaveBeenCalledWith(
        'test-user-id',
        'test@example.com',
        UserType.ADMIN,
        '/api/admin/users',
        'GET',
        '127.0.0.1',
        'Test User Agent',
        'AUTHORIZED_SENSITIVE_ACCESS',
        expect.any(Object)
      );
    });

    it('deve registrar acesso autorizado a endpoint de eventos', () => {
      mockRequest.userType = UserType.ORGANIZADOR;
      mockRequest.originalUrl = '/api/events/123';
      mockRequest.method = 'PUT';
      const middleware = requireRole(UserType.ORGANIZADOR);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(auditLogService.logAuthorizedSensitiveAccess).toHaveBeenCalledWith(
        'test-user-id',
        'test@example.com',
        UserType.ORGANIZADOR,
        '/api/events/123',
        'PUT',
        '127.0.0.1',
        'Test User Agent',
        'AUTHORIZED_SENSITIVE_ACCESS',
        expect.any(Object)
      );
    });
  });

  describe('Resposta de Erro', () => {
    it('deve retornar resposta padronizada para acesso negado', () => {
      mockRequest.userType = UserType.USUARIO;
      const middleware = requireRole(UserType.ADMIN);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: 'Acesso negado: permissão insuficiente',
          error: 'INSUFFICIENT_PERMISSION',
          details: expect.any(Object),
          timestamp: expect.any(String)
        })
      );
    });

    it('deve incluir níveis de permissão na resposta de erro', () => {
      mockRequest.userType = UserType.USUARIO;
      const middleware = requireRole(UserType.ADMIN);
      
      middleware(mockRequest as AuthenticatedRequest, mockResponse as Response, nextFunction);
      
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          details: expect.objectContaining({
            userLevel: 1, // USUARIO = 1
            requiredMinLevel: 3 // ADMIN = 3
          })
        })
      );
    });
  });
});