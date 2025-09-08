import { AuditLogService, AuditLogEntry } from '../auditLog';
import { UserType } from '@event-platform/shared-types';

// Mock da configuração do database
jest.mock('../../config/database', () => ({
  pool: {
    query: jest.fn()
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

describe('AuditLogService', () => {
  let auditLogService: AuditLogService;
  let mockQuery: jest.Mock;
  let mockLogger: any;
  
  beforeEach(() => {
    auditLogService = new AuditLogService();
    
    // Obter referência aos mocks
    const { pool } = require('../../config/database');
    mockQuery = pool.query;
    
    const { logger } = require('../../config/logger');
    mockLogger = logger;
    
    // Limpar mocks
    mockQuery.mockClear();
    mockLogger.warn.mockClear();
    mockLogger.error.mockClear();
    mockLogger.info.mockClear();
  });

  describe('logSecurityEvent', () => {
    it('deve inserir evento de segurança no banco de dados', async () => {
      const entry: AuditLogEntry = {
        userId: 'user-123',
        userEmail: 'test@example.com',
        userType: UserType.USUARIO,
        action: 'UNAUTHORIZED_ACCESS',
        endpoint: '/api/admin/users',
        method: 'GET',
        ip: '192.168.1.1',
        userAgent: 'Mozilla/5.0',
        success: false,
        errorCode: 'INSUFFICIENT_PERMISSION',
        details: { attempted: true }
      };

      await auditLogService.logSecurityEvent(entry);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_log'),
        expect.arrayContaining([
          'user-123',
          'test@example.com',
          UserType.USUARIO,
          'UNAUTHORIZED_ACCESS',
          '/api/admin/users',
          'GET',
          '192.168.1.1',
          'Mozilla/5.0',
          false,
          'INSUFFICIENT_PERMISSION',
          '{"attempted":true}',
          expect.any(Date)
        ])
      );
    });

    it('deve registrar log de warning para tentativas não autorizadas', async () => {
      const entry: AuditLogEntry = {
        userId: 'user-123',
        userEmail: 'test@example.com',
        userType: UserType.USUARIO,
        action: 'UNAUTHORIZED_ACCESS',
        endpoint: '/api/admin',
        method: 'GET',
        ip: '192.168.1.1',
        success: false,
        errorCode: 'INSUFFICIENT_PERMISSION'
      };

      await auditLogService.logSecurityEvent(entry);

      expect(mockLogger.warn).toHaveBeenCalledWith(
        'Security audit log - unauthorized access attempt',
        expect.objectContaining({
          userId: 'user-123',
          userEmail: 'test@example.com',
          severity: 'SECURITY_WARNING'
        })
      );
    });

    it('deve tratar erros sem quebrar a aplicação', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Database error'));

      const entry: AuditLogEntry = {
        userId: 'user-123',
        action: 'TEST',
        endpoint: '/test',
        method: 'GET',
        ip: '127.0.0.1',
        success: true
      };

      await expect(auditLogService.logSecurityEvent(entry)).resolves.not.toThrow();
      expect(mockLogger.error).toHaveBeenCalledWith(
        'Erro ao registrar log de auditoria',
        expect.any(Object)
      );
    });
  });

  describe('logUnauthorizedAccess', () => {
    it('deve registrar tentativa de acesso não autorizado', async () => {
      await auditLogService.logUnauthorizedAccess(
        'user-123',
        'test@example.com',
        UserType.USUARIO,
        '/api/admin',
        'GET',
        '192.168.1.1',
        'Test Agent',
        'INSUFFICIENT_PERMISSION',
        { requiredLevel: 3 }
      );

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_log'),
        expect.arrayContaining([
          'user-123',
          'test@example.com',
          UserType.USUARIO,
          'UNAUTHORIZED_ACCESS',
          '/api/admin',
          'GET',
          '192.168.1.1',
          'Test Agent',
          false,
          'INSUFFICIENT_PERMISSION',
          '{"requiredLevel":3}',
          expect.any(Date)
        ])
      );
    });
  });

  describe('logAuthorizedSensitiveAccess', () => {
    it('deve registrar acesso autorizado a recurso sensível', async () => {
      await auditLogService.logAuthorizedSensitiveAccess(
        'admin-123',
        'admin@example.com',
        UserType.ADMIN,
        '/api/admin/users',
        'GET',
        '192.168.1.1',
        'Admin Agent',
        'VIEW_USERS',
        { sensitive: true }
      );

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_log'),
        expect.arrayContaining([
          'admin-123',
          'admin@example.com',
          UserType.ADMIN,
          'VIEW_USERS',
          '/api/admin/users',
          'GET',
          '192.168.1.1',
          'Admin Agent',
          true,
          null,
          '{"sensitive":true}',
          expect.any(Date)
        ])
      );
    });
  });

  describe('logAdminAction', () => {
    it('deve registrar ação administrativa com target user', async () => {
      await auditLogService.logAdminAction(
        'admin-123',
        'admin@example.com',
        'user-456',
        'PROMOTE_USER',
        '/api/admin/promote',
        'PUT',
        '192.168.1.1',
        'Admin Agent',
        { fromRole: 'USUARIO', toRole: 'ORGANIZADOR' }
      );

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_log'),
        expect.arrayContaining([
          'admin-123',
          'admin@example.com',
          UserType.ADMIN,
          'PROMOTE_USER',
          '/api/admin/promote',
          'PUT',
          '192.168.1.1',
          'Admin Agent',
          true,
          null,
          expect.stringContaining('"targetUserId":"user-456"'),
          expect.any(Date)
        ])
      );
    });
  });

  describe('getAuditLogs', () => {
    it('deve buscar logs com filtros', async () => {
      const mockRows = [
        {
          id: 'log-1',
          user_id: 'user-123',
          user_email: 'test@example.com',
          user_type: UserType.USUARIO,
          action: 'UNAUTHORIZED_ACCESS',
          endpoint: '/api/admin',
          method: 'GET',
          ip: '192.168.1.1',
          user_agent: 'Test Agent',
          success: false,
          error_code: 'INSUFFICIENT_PERMISSION',
          details: '{"test":true}',
          timestamp: new Date()
        }
      ];
      
      mockQuery.mockResolvedValueOnce({ rows: mockRows });

      const filters = {
        userId: 'user-123',
        success: false,
        limit: 10
      };

      const result = await auditLogService.getAuditLogs(filters);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('WHERE 1=1'),
        ['user-123', false, 10]
      );

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(
        expect.objectContaining({
          id: 'log-1',
          userId: 'user-123',
          userEmail: 'test@example.com',
          userType: UserType.USUARIO,
          success: false,
          details: { test: true }
        })
      );
    });

    it('deve retornar array vazio em caso de erro', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Database error'));

      const result = await auditLogService.getAuditLogs();

      expect(result).toEqual([]);
      expect(mockLogger.error).toHaveBeenCalled();
    });
  });

  describe('getSuspiciousActivity', () => {
    it('deve identificar IPs com múltiplas tentativas falhadas', async () => {
      const mockRows = [
        {
          ip: '192.168.1.100',
          attempts: '8',
          last_attempt: new Date()
        },
        {
          ip: '10.0.0.50',
          attempts: '5',
          last_attempt: new Date()
        }
      ];
      
      mockQuery.mockResolvedValueOnce({ rows: mockRows });

      const result = await auditLogService.getSuspiciousActivity(15, 5);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('WHERE success = false'),
        [5]
      );

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual(
        expect.objectContaining({
          ip: '192.168.1.100',
          attempts: 8
        })
      );
      expect(result[1]).toEqual(
        expect.objectContaining({
          ip: '10.0.0.50',
          attempts: 5
        })
      );
    });

    it('deve usar parâmetros padrão quando não fornecidos', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [] });

      await auditLogService.getSuspiciousActivity();

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining("INTERVAL '15 minutes'"),
        [5]
      );
    });

    it('deve retornar array vazio em caso de erro', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Database error'));

      const result = await auditLogService.getSuspiciousActivity();

      expect(result).toEqual([]);
      expect(mockLogger.error).toHaveBeenCalled();
    });
  });
});