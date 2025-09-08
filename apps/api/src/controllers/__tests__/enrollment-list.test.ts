import { Response } from 'express';
import { getEventEnrollments } from '../enrollment';
import { EnrollmentService } from '../../services/enrollment';
import { logger } from '../../config/logger';
import { AuthenticatedRequest } from '../../middleware/auth';

// Mock das variáveis de ambiente
process.env.QR_SIGNATURE_SECRET = 'test-secret-key';

// Mock do módulo crypto
jest.mock('../../utils/crypto', () => ({
  CryptoUtils: {
    generateSignature: jest.fn(() => 'mocked-signature'),
  },
}));

// Mock do logger
jest.mock('../../config/logger', () => ({
  logger: {
    error: jest.fn(),
    info: jest.fn(),
    debug: jest.fn(),
    warn: jest.fn()
  }
}));

// Mock do EnrollmentService
jest.mock('../../services/enrollment');

describe('Enrollment Controller - getEventEnrollments', () => {
  let mockReq: Partial<AuthenticatedRequest>;
  let mockRes: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;
  let mockEnrollmentService: jest.Mocked<EnrollmentService>;

  beforeEach(() => {
    mockJson = jest.fn();
    mockStatus = jest.fn().mockReturnValue({ json: mockJson });

    mockReq = {
      params: { eventId: '550e8400-e29b-41d4-a716-446655440001' },
      userId: '550e8400-e29b-41d4-a716-446655440000',
      query: {}
    };

    mockRes = {
      status: mockStatus,
      json: mockJson
    };

    mockEnrollmentService = new EnrollmentService() as jest.Mocked<EnrollmentService>;
    (EnrollmentService as jest.Mock).mockImplementation(() => mockEnrollmentService);
    
    jest.clearAllMocks();
  });

  describe('Validação de entrada', () => {
    it('deve retornar 400 quando eventId está faltando', async () => {
      mockReq.params = {};

      await getEventEnrollments(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        message: 'ID do evento é obrigatório',
        error: 'MISSING_EVENT_ID',
        timestamp: expect.any(String)
      });
    });

    it('deve retornar 400 quando eventId não é UUID válido', async () => {
      mockReq.params = { eventId: 'invalid-uuid' };

      await getEventEnrollments(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        message: 'ID do evento deve ser um UUID válido',
        error: 'INVALID_EVENT_ID',
        timestamp: expect.any(String)
      });
    });

    it('deve retornar 400 quando page é inválido', async () => {
      mockReq.query = { page: 'invalid' };

      await getEventEnrollments(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        message: 'Número da página deve ser um inteiro positivo',
        error: 'INVALID_PAGE',
        timestamp: expect.any(String)
      });
    });

    it('deve retornar 400 quando limit é muito alto', async () => {
      mockReq.query = { limit: '200' };

      await getEventEnrollments(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        message: 'Limite deve ser um inteiro entre 1 e 100',
        error: 'INVALID_LIMIT',
        timestamp: expect.any(String)
      });
    });
  });

  describe('Listagem bem-sucedida', () => {
    it('deve retornar lista de inscritos com sucesso', async () => {
      const mockEnrollments = [
        {
          id: 'enrollment-1',
          userId: 'user-1',
          userName: 'João Silva',
          userEmail: 'joao@exemplo.com',
          status: 'confirmed' as const,
          checkedIn: false,
          enrolledAt: new Date('2025-09-04T10:00:00Z')
        }
      ];

      mockEnrollmentService.getEventEnrollments.mockResolvedValue({
        success: true,
        message: 'Lista de inscritos recuperada com sucesso',
        data: {
          enrollments: mockEnrollments,
          total: 1,
          page: 1,
          limit: 50
        },
        timestamp: '2025-09-04T15:00:00Z'
      });

      await getEventEnrollments(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockEnrollmentService.getEventEnrollments).toHaveBeenCalledWith(
        '550e8400-e29b-41d4-a716-446655440001',
        '550e8400-e29b-41d4-a716-446655440000',
        undefined,
        1,
        50
      );

      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        message: 'Lista de inscritos recuperada com sucesso',
        data: {
          enrollments: mockEnrollments,
          total: 1,
          page: 1,
          limit: 50
        },
        timestamp: '2025-09-04T15:00:00Z'
      });
    });

    it('deve passar parâmetros de busca e paginação corretamente', async () => {
      mockReq.query = {
        search: 'João',
        page: '2',
        limit: '25'
      };

      mockEnrollmentService.getEventEnrollments.mockResolvedValue({
        success: true,
        message: 'Lista de inscritos recuperada com sucesso',
        data: {
          enrollments: [],
          total: 0,
          page: 2,
          limit: 25
        },
        timestamp: '2025-09-04T15:00:00Z'
      });

      await getEventEnrollments(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockEnrollmentService.getEventEnrollments).toHaveBeenCalledWith(
        '550e8400-e29b-41d4-a716-446655440001',
        '550e8400-e29b-41d4-a716-446655440000',
        'João',
        2,
        25
      );
    });
  });

  describe('Tratamento de erros do serviço', () => {
    it('deve retornar 404 quando evento não encontrado', async () => {
      mockEnrollmentService.getEventEnrollments.mockResolvedValue({
        success: false,
        message: 'Evento não encontrado',
        error: 'EVENT_NOT_FOUND',
        timestamp: '2025-09-04T15:00:00Z'
      });

      await getEventEnrollments(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        message: 'Evento não encontrado',
        error: 'EVENT_NOT_FOUND',
        timestamp: '2025-09-04T15:00:00Z'
      });
    });

    it('deve retornar 403 quando usuário não é organizador', async () => {
      mockEnrollmentService.getEventEnrollments.mockResolvedValue({
        success: false,
        message: 'Acesso negado: apenas organizadores podem ver a lista',
        error: 'UNAUTHORIZED_ORGANIZER',
        timestamp: '2025-09-04T15:00:00Z'
      });

      await getEventEnrollments(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockStatus).toHaveBeenCalledWith(403);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        message: 'Acesso negado: apenas organizadores podem ver a lista',
        error: 'UNAUTHORIZED_ORGANIZER',
        timestamp: '2025-09-04T15:00:00Z'
      });
    });

    it('deve retornar 400 para UUID inválido', async () => {
      mockEnrollmentService.getEventEnrollments.mockResolvedValue({
        success: false,
        message: 'IDs inválidos fornecidos',
        error: 'INVALID_UUID',
        timestamp: '2025-09-04T15:00:00Z'
      });

      await getEventEnrollments(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockStatus).toHaveBeenCalledWith(400);
    });

    it('deve retornar 500 para erro interno', async () => {
      mockEnrollmentService.getEventEnrollments.mockResolvedValue({
        success: false,
        message: 'Erro interno do servidor',
        error: 'INTERNAL_ERROR',
        timestamp: '2025-09-04T15:00:00Z'
      });

      await getEventEnrollments(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(mockStatus).toHaveBeenCalledWith(500);
    });
  });

  describe('Tratamento de exceções', () => {
    it('deve tratar exceções não esperadas', async () => {
      mockEnrollmentService.getEventEnrollments.mockRejectedValue(new Error('Unexpected error'));

      await getEventEnrollments(mockReq as AuthenticatedRequest, mockRes as Response);

      expect(logger.error).toHaveBeenCalledWith(
        'Erro no controller de listagem de inscritos', 
        expect.objectContaining({
          error: 'Unexpected error',
          userId: '550e8400-e29b-41d4-a716-446655440000',
          eventId: '550e8400-e29b-41d4-a716-446655440001'
        })
      );

      expect(mockStatus).toHaveBeenCalledWith(500);
      expect(mockJson).toHaveBeenCalledWith({
        success: false,
        message: 'Erro interno do servidor',
        error: 'INTERNAL_ERROR',
        timestamp: expect.any(String)
      });
    });
  });
});