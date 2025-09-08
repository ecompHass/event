import { EnrollmentService } from '../services/enrollment';

// Mock das variáveis de ambiente
process.env.QR_SIGNATURE_SECRET = 'test-secret-key';

// Mock do módulo crypto
jest.mock('../utils/crypto', () => ({
  CryptoUtils: {
    generateSignature: jest.fn(() => 'mocked-signature'),
  },
}));

// Mock da configuração do banco de dados
jest.mock('../config/database', () => ({
  pool: {
    query: jest.fn(),
  }
}));

// Mock do logger
jest.mock('../config/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
    warn: jest.fn()
  }
}));

describe('EnrollmentService - getEventEnrollments', () => {
  let enrollmentService: EnrollmentService;

  beforeEach(() => {
    enrollmentService = new EnrollmentService();
    jest.clearAllMocks();
  });

  // Obter referência para o mock do query
  const { pool } = require('../config/database');
  const mockQuery = pool.query;

  describe('Validação de entrada', () => {
    it('deve retornar erro para eventId inválido', async () => {
      const result = await enrollmentService.getEventEnrollments(
        'invalid-uuid', 
        '550e8400-e29b-41d4-a716-446655440000', 
        '', 
        1, 
        50
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('INVALID_UUID');
    });

    it('deve retornar erro para organizerId inválido', async () => {
      const result = await enrollmentService.getEventEnrollments(
        '550e8400-e29b-41d4-a716-446655440001', 
        'invalid-uuid', 
        '', 
        1, 
        50
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('INVALID_UUID');
    });
  });

  describe('Autorização', () => {
    it('deve retornar erro quando evento não existe', async () => {
      mockQuery.mockResolvedValueOnce({
        rows: []
      });

      const result = await enrollmentService.getEventEnrollments(
        '550e8400-e29b-41d4-a716-446655440001', 
        '550e8400-e29b-41d4-a716-446655440000', 
        '', 
        1, 
        50
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('EVENT_NOT_FOUND');
    });

    it('deve retornar erro quando usuário não é organizador', async () => {
      mockQuery.mockResolvedValueOnce({
        rows: [{ 
          id: '550e8400-e29b-41d4-a716-446655440001', 
          organizer_id: '550e8400-e29b-41d4-a716-446655440002' 
        }]
      });

      const result = await enrollmentService.getEventEnrollments(
        '550e8400-e29b-41d4-a716-446655440001', 
        '550e8400-e29b-41d4-a716-446655440000', 
        '', 
        1, 
        50
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('UNAUTHORIZED_ORGANIZER');
    });
  });

  describe('Listagem de inscritos', () => {
    const mockEventCheck = {
      rows: [{ 
        id: '550e8400-e29b-41d4-a716-446655440001', 
        organizer_id: '550e8400-e29b-41d4-a716-446655440000' 
      }]
    };

    it('deve listar inscritos com sucesso', async () => {
      const mockEnrollments = [
        {
          id: 'enrollment-1',
          userId: 'user-1',
          userName: 'João Silva',
          userEmail: 'joao@exemplo.com',
          status: 'confirmed',
          checkedIn: false,
          enrolledAt: new Date('2025-09-04T10:00:00Z')
        }
      ];

      mockQuery
        .mockResolvedValueOnce(mockEventCheck) // Event check
        .mockResolvedValueOnce({ rows: mockEnrollments }) // Enrollments query
        .mockResolvedValueOnce({ rows: [{ count: '1' }] }); // Count query

      const result = await enrollmentService.getEventEnrollments(
        '550e8400-e29b-41d4-a716-446655440001', 
        '550e8400-e29b-41d4-a716-446655440000', 
        '', 
        1, 
        50
      );

      expect(result.success).toBe(true);
      expect(result.data?.enrollments).toHaveLength(1);
      expect(result.data?.total).toBe(1);
    });

    it('deve aplicar filtro de busca', async () => {
      const mockEnrollmentsFiltered = [
        {
          id: 'enrollment-1',
          userId: 'user-1',
          userName: 'João Silva',
          userEmail: 'joao@exemplo.com',
          status: 'confirmed',
          checkedIn: false,
          enrolledAt: new Date('2025-09-04T10:00:00Z')
        }
      ];

      mockQuery
        .mockResolvedValueOnce(mockEventCheck) // Event check
        .mockResolvedValueOnce({ rows: mockEnrollmentsFiltered }) // Enrollments query with search
        .mockResolvedValueOnce({ rows: [{ count: '1' }] }); // Count query with search

      const result = await enrollmentService.getEventEnrollments(
        '550e8400-e29b-41d4-a716-446655440001', 
        '550e8400-e29b-41d4-a716-446655440000', 
        'João', 
        1, 
        50
      );

      expect(result.success).toBe(true);
      expect(result.data?.enrollments).toHaveLength(1);
      expect(result.data?.total).toBe(1);

      // Verificar que a query foi chamada com o filtro de busca
      const searchCall = mockQuery.mock.calls[1];
      expect(searchCall[0]).toContain('LOWER(u.name) LIKE LOWER($2) OR LOWER(u.email) LIKE LOWER($2)');
      expect(searchCall[1]).toContain('%João%');
    });

    it('deve aplicar paginação', async () => {
      mockQuery
        .mockResolvedValueOnce(mockEventCheck) // Event check
        .mockResolvedValueOnce({ rows: [] }) // Enrollments query page 2
        .mockResolvedValueOnce({ rows: [{ count: '10' }] }); // Total count

      const result = await enrollmentService.getEventEnrollments(
        '550e8400-e29b-41d4-a716-446655440001', 
        '550e8400-e29b-41d4-a716-446655440000', 
        '', 
        2, // Segunda página
        5   // 5 por página
      );

      expect(result.success).toBe(true);
      expect(result.data?.page).toBe(2);
      expect(result.data?.limit).toBe(5);
      expect(result.data?.total).toBe(10);

      // Verificar OFFSET correto (página 2, 5 por página = offset 5)
      const paginationCall = mockQuery.mock.calls[1];
      expect(paginationCall[1]).toContain(5); // LIMIT
      expect(paginationCall[1]).toContain(5); // OFFSET
    });
  });

  describe('Tratamento de erros', () => {
    it('deve tratar erro de banco de dados', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Database connection error'));

      const result = await enrollmentService.getEventEnrollments(
        '550e8400-e29b-41d4-a716-446655440001', 
        '550e8400-e29b-41d4-a716-446655440000', 
        '', 
        1, 
        50
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('INTERNAL_ERROR');
    });
  });
});