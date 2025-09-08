import { CheckInService } from '../checkin';
import { pool } from '../../config/database';
import { QRCodeService } from '../qr-code';

interface CheckInRequest {
  qrCodeData: string;
}

// Mock dependencies
jest.mock('../../config/database');
jest.mock('../qr-code');
jest.mock('../../config/logger');

const mockPool = {
  query: jest.fn(),
} as any;

(pool as any).query = mockPool.query;

const mockQRCodeService = QRCodeService as jest.Mocked<typeof QRCodeService>;

describe('CheckInService', () => {
  let checkInService: CheckInService;
  const mockEventId = '123e4567-e89b-12d3-a456-426614174000';
  const mockOrganizerId = '123e4567-e89b-12d3-a456-426614174001';
  const mockEnrollmentId = '123e4567-e89b-12d3-a456-426614174002';
  const mockUserId = '123e4567-e89b-12d3-a456-426614174003';

  const validQRCodeData = {
    enrollmentId: mockEnrollmentId,
    eventId: mockEventId,
    userId: mockUserId,
    generatedAt: '2025-09-05T12:00:00.000Z',
    signature: 'valid-signature-hash'
  };

  const validRequest: CheckInRequest = {
    qrCodeData: JSON.stringify(validQRCodeData)
  };

  beforeEach(() => {
    checkInService = new CheckInService();
    jest.clearAllMocks();

    // Default successful mocks
    mockPool.query.mockImplementation((query: string) => {
      if (query.includes('SELECT id, organizer_id FROM events')) {
        return Promise.resolve({
          rows: [{ id: mockEventId, organizer_id: mockOrganizerId }]
        });
      }
      if (query.includes('SELECT e.id, e.user_id, e.status, e.checked_in')) {
        return Promise.resolve({
          rows: [{ 
            id: mockEnrollmentId,
            user_id: mockUserId,
            status: 'confirmed',
            checked_in: false,
            user_name: 'João Silva'
          }]
        });
      }
      if (query.includes('UPDATE enrollments SET checked_in = true')) {
        return Promise.resolve({ rowCount: 1 });
      }
      return Promise.resolve({ rows: [] });
    }) as any;

    mockQRCodeService.verifyQRCodeData.mockReturnValue(true);
  });

  describe('processCheckIn', () => {
    describe('Validation Tests', () => {
      it('should reject invalid event UUID', async () => {
        const result = await checkInService.processCheckIn('invalid-uuid', mockOrganizerId, validRequest);

        expect(result.success).toBe(false);
        expect(result.message).toBe('IDs inválidos fornecidos');
        expect(result.error).toBe('INVALID_UUID');
      });

      it('should reject invalid organizer UUID', async () => {
        const result = await checkInService.processCheckIn(mockEventId, 'invalid-uuid', validRequest);

        expect(result.success).toBe(false);
        expect(result.message).toBe('IDs inválidos fornecidos');
        expect(result.error).toBe('INVALID_UUID');
      });

      it('should reject non-existent event', async () => {
        mockPool.query.mockResolvedValueOnce({ rows: [] });

        const result = await checkInService.processCheckIn(mockEventId, mockOrganizerId, validRequest);

        expect(result.success).toBe(false);
        expect(result.message).toBe('Evento não encontrado');
        expect(result.error).toBe('EVENT_NOT_FOUND');
      });

      it('should reject unauthorized organizer', async () => {
        mockPool.query.mockResolvedValueOnce({ 
          rows: [{ id: mockEventId, organizer_id: 'different-organizer' }] 
        });

        const result = await checkInService.processCheckIn(mockEventId, mockOrganizerId, validRequest);

        expect(result.success).toBe(false);
        expect(result.message).toBe('Acesso negado: apenas organizadores podem realizar check-in');
        expect(result.error).toBe('UNAUTHORIZED_ORGANIZER');
      });
    });

    describe('QR Code Validation Tests', () => {
      it('should reject malformed JSON QR code', async () => {
        const invalidRequest: CheckInRequest = {
          qrCodeData: 'invalid-json-string'
        };

        const result = await checkInService.processCheckIn(mockEventId, mockOrganizerId, invalidRequest);

        expect(result.success).toBe(false);
        expect(result.message).toBe('QR Code inválido: formato JSON malformado');
        expect(result.data?.status).toBe('invalid');
      });

      it('should reject QR code with missing required fields', async () => {
        const incompleteQRData = {
          enrollmentId: mockEnrollmentId,
          // Missing eventId, userId, signature
        };

        const request: CheckInRequest = {
          qrCodeData: JSON.stringify(incompleteQRData)
        };

        const result = await checkInService.processCheckIn(mockEventId, mockOrganizerId, request);

        expect(result.success).toBe(false);
        expect(result.message).toBe('QR Code inválido: dados obrigatórios ausentes');
        expect(result.data?.status).toBe('invalid');
      });

      it('should reject QR code with invalid signature', async () => {
        mockQRCodeService.verifyQRCodeData.mockReturnValue(false);

        const result = await checkInService.processCheckIn(mockEventId, mockOrganizerId, validRequest);

        expect(result.success).toBe(false);
        expect(result.message).toBe('QR Code inválido: assinatura não confere');
        expect(result.data?.status).toBe('invalid');
        expect(mockQRCodeService.verifyQRCodeData).toHaveBeenCalledWith(validQRCodeData);
      });

      it('should reject QR code for different event', async () => {
        const differentEventQRData = {
          ...validQRCodeData,
          eventId: 'different-event-id'
        };

        const request: CheckInRequest = {
          qrCodeData: JSON.stringify(differentEventQRData)
        };

        const result = await checkInService.processCheckIn(mockEventId, mockOrganizerId, request);

        expect(result.success).toBe(false);
        expect(result.message).toBe('QR Code inválido: pertence a outro evento');
        expect(result.data?.status).toBe('invalid');
      });

      it('should reject QR code for non-existent enrollment', async () => {
        // Mock event check success
        mockPool.query.mockResolvedValueOnce({ 
          rows: [{ id: mockEventId, organizer_id: mockOrganizerId }] 
        });
        
        // Mock enrollment not found
        mockPool.query.mockResolvedValueOnce({ rows: [] });

        const result = await checkInService.processCheckIn(mockEventId, mockOrganizerId, validRequest);

        expect(result.success).toBe(false);
        expect(result.message).toBe('Inscrição não encontrada');
        expect(result.data?.status).toBe('invalid');
      });
    });

    describe('Check-in Flow Tests', () => {
      it('should successfully process valid first-time check-in', async () => {
        const result = await checkInService.processCheckIn(mockEventId, mockOrganizerId, validRequest);

        expect(result.success).toBe(true);
        expect(result.message).toBe('Check-in realizado com sucesso');
        expect(result.data?.status).toBe('success');
        expect(result.data?.enrollmentId).toBe(mockEnrollmentId);
        expect(result.data?.userId).toBe(mockUserId);
        expect(result.data?.userName).toBe('João Silva');
        expect(result.data?.checkedInAt).toBeDefined();

        // Verify database update was called
        expect(mockPool.query).toHaveBeenCalledWith(
          'UPDATE enrollments SET checked_in = true, updated_at = NOW() WHERE id = $1',
          [mockEnrollmentId]
        );
      });

      it('should detect duplicate check-in attempt', async () => {
        // Mock event check
        mockPool.query.mockResolvedValueOnce({ 
          rows: [{ id: mockEventId, organizer_id: mockOrganizerId }] 
        });
        
        // Mock enrollment already checked-in
        mockPool.query.mockResolvedValueOnce({
          rows: [{
            id: mockEnrollmentId,
            user_id: mockUserId,
            status: 'confirmed',
            checked_in: true, // Already checked in
            user_name: 'João Silva'
          }]
        });

        const result = await checkInService.processCheckIn(mockEventId, mockOrganizerId, validRequest);

        expect(result.success).toBe(false);
        expect(result.message).toBe('Check-in já foi realizado anteriormente');
        expect(result.data?.status).toBe('duplicate');
        expect(result.data?.userName).toBe('João Silva');

        // Verify no database update was attempted
        expect(mockPool.query).not.toHaveBeenCalledWith(
          expect.stringContaining('UPDATE enrollments SET checked_in = true'),
          expect.any(Array)
        );
      });
    });

    describe('Error Handling', () => {
      it('should handle database errors gracefully', async () => {
        mockPool.query.mockRejectedValue(new Error('Database connection failed'));

        const result = await checkInService.processCheckIn(mockEventId, mockOrganizerId, validRequest);

        expect(result.success).toBe(false);
        expect(result.message).toBe('Erro interno do servidor');
        expect(result.error).toBe('INTERNAL_ERROR');
      });

      it('should handle QR code verification errors gracefully', async () => {
        mockQRCodeService.verifyQRCodeData.mockImplementation(() => {
          throw new Error('Verification failed');
        });

        const result = await checkInService.processCheckIn(mockEventId, mockOrganizerId, validRequest);

        expect(result.success).toBe(false);
        expect(result.message).toBe('Erro interno do servidor');
        expect(result.error).toBe('INTERNAL_ERROR');
      });
    });

    describe('Data Integrity', () => {
      it('should include timestamp in all responses', async () => {
        const result = await checkInService.processCheckIn(mockEventId, mockOrganizerId, validRequest);

        expect(result.timestamp).toBeDefined();
        expect(new Date(result.timestamp)).toBeInstanceOf(Date);
      });

      it('should preserve enrollment and user data in response', async () => {
        const result = await checkInService.processCheckIn(mockEventId, mockOrganizerId, validRequest);

        expect(result.data?.enrollmentId).toBe(mockEnrollmentId);
        expect(result.data?.userId).toBe(mockUserId);
        expect(result.data?.userName).toBe('João Silva');
      });
    });
  });
});