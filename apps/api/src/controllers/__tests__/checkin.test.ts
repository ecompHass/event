import { Response } from 'express';
import { processCheckIn } from '../checkin';
import { CheckInService } from '../../services/checkin';
import { AuthenticatedRequest } from '../../middleware/auth';

// Mock the service
jest.mock('../../services/checkin');
jest.mock('../../config/logger');

const MockCheckInService = CheckInService as jest.MockedClass<typeof CheckInService>;

describe('CheckIn Controller', () => {
  let mockRequest: Partial<AuthenticatedRequest>;
  let mockResponse: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;
  let mockCheckInService: jest.Mocked<CheckInService>;

  const mockEventId = '123e4567-e89b-12d3-a456-426614174000';
  const mockOrganizerId = '123e4567-e89b-12d3-a456-426614174001';
  const validQRCodeData = JSON.stringify({
    enrollmentId: '123e4567-e89b-12d3-a456-426614174002',
    eventId: mockEventId,
    userId: '123e4567-e89b-12d3-a456-426614174003',
    generatedAt: '2025-09-05T12:00:00.000Z',
    signature: 'valid-signature'
  });

  beforeEach(() => {
    mockJson = jest.fn();
    mockStatus = jest.fn().mockReturnThis();
    
    mockResponse = {
      status: mockStatus,
      json: mockJson,
    };

    mockRequest = {
      params: { eventId: mockEventId },
      body: { qrCodeData: validQRCodeData },
      userId: mockOrganizerId,
      userEmail: 'organizer@test.com'
    };

    mockCheckInService = {
      processCheckIn: jest.fn(),
    } as any;

    MockCheckInService.mockImplementation(() => mockCheckInService);
    
    jest.clearAllMocks();
  });

  describe('processCheckIn', () => {
    describe('Successful Check-ins', () => {
      it('should return 200 for successful check-in', async () => {
        const successResult = {
          success: true,
          message: 'Check-in realizado com sucesso',
          data: {
            enrollmentId: '123e4567-e89b-12d3-a456-426614174002',
            userId: '123e4567-e89b-12d3-a456-426614174003',
            userName: 'João Silva',
            status: 'success' as const,
            checkedInAt: '2025-09-05T15:30:00.000Z'
          },
          timestamp: '2025-09-05T15:30:00.000Z'
        };

        mockCheckInService.processCheckIn.mockResolvedValue(successResult);

        await processCheckIn(mockRequest as AuthenticatedRequest, mockResponse as Response);

        expect(mockCheckInService.processCheckIn).toHaveBeenCalledWith(
          mockEventId,
          mockOrganizerId,
          { qrCodeData: validQRCodeData }
        );
        expect(mockStatus).toHaveBeenCalledWith(200);
        expect(mockJson).toHaveBeenCalledWith(successResult);
      });
    });

    describe('Duplicate Check-in', () => {
      it('should return 409 for duplicate check-in', async () => {
        const duplicateResult = {
          success: false,
          message: 'Check-in já foi realizado anteriormente',
          data: {
            enrollmentId: '123e4567-e89b-12d3-a456-426614174002',
            userId: '123e4567-e89b-12d3-a456-426614174003',
            userName: 'João Silva',
            status: 'duplicate' as const,
            checkedInAt: '2025-09-05T15:30:00.000Z'
          },
          timestamp: '2025-09-05T15:30:00.000Z'
        };

        mockCheckInService.processCheckIn.mockResolvedValue(duplicateResult);

        await processCheckIn(mockRequest as AuthenticatedRequest, mockResponse as Response);

        expect(mockStatus).toHaveBeenCalledWith(409);
        expect(mockJson).toHaveBeenCalledWith(duplicateResult);
      });
    });

    describe('Invalid QR Code', () => {
      it('should return 400 for invalid QR code', async () => {
        const invalidResult = {
          success: false,
          message: 'QR Code inválido: assinatura não confere',
          data: {
            enrollmentId: '123e4567-e89b-12d3-a456-426614174002',
            userId: '123e4567-e89b-12d3-a456-426614174003',
            userName: '',
            status: 'invalid' as const,
            checkedInAt: '2025-09-05T15:30:00.000Z'
          },
          timestamp: '2025-09-05T15:30:00.000Z'
        };

        mockCheckInService.processCheckIn.mockResolvedValue(invalidResult);

        await processCheckIn(mockRequest as AuthenticatedRequest, mockResponse as Response);

        expect(mockStatus).toHaveBeenCalledWith(400);
        expect(mockJson).toHaveBeenCalledWith(invalidResult);
      });

      it('should return 400 for event not found', async () => {
        const notFoundResult = {
          success: false,
          message: 'Evento não encontrado',
          error: 'EVENT_NOT_FOUND',
          timestamp: '2025-09-05T15:30:00.000Z'
        };

        mockCheckInService.processCheckIn.mockResolvedValue(notFoundResult);

        await processCheckIn(mockRequest as AuthenticatedRequest, mockResponse as Response);

        expect(mockStatus).toHaveBeenCalledWith(400);
        expect(mockJson).toHaveBeenCalledWith(notFoundResult);
      });
    });

    describe('Authorization Errors', () => {
      it('should return 403 for unauthorized organizer', async () => {
        const unauthorizedResult = {
          success: false,
          message: 'Acesso negado: apenas organizadores podem realizar check-in',
          error: 'UNAUTHORIZED_ORGANIZER',
          timestamp: '2025-09-05T15:30:00.000Z'
        };

        mockCheckInService.processCheckIn.mockResolvedValue(unauthorizedResult);

        await processCheckIn(mockRequest as AuthenticatedRequest, mockResponse as Response);

        expect(mockStatus).toHaveBeenCalledWith(403);
        expect(mockJson).toHaveBeenCalledWith(unauthorizedResult);
      });
    });

    describe('Input Validation', () => {
      it('should return 400 when qrCodeData is missing', async () => {
        mockRequest.body = {};

        await processCheckIn(mockRequest as AuthenticatedRequest, mockResponse as Response);

        expect(mockStatus).toHaveBeenCalledWith(400);
        expect(mockJson).toHaveBeenCalledWith({
          success: false,
          message: 'QR Code data é obrigatório e deve ser uma string',
          error: 'MISSING_QR_CODE_DATA',
          timestamp: expect.any(String)
        });
        
        expect(mockCheckInService.processCheckIn).not.toHaveBeenCalled();
      });

      it('should return 400 when qrCodeData is not a string', async () => {
        mockRequest.body = { qrCodeData: 123 };

        await processCheckIn(mockRequest as AuthenticatedRequest, mockResponse as Response);

        expect(mockStatus).toHaveBeenCalledWith(400);
        expect(mockJson).toHaveBeenCalledWith({
          success: false,
          message: 'QR Code data é obrigatório e deve ser uma string',
          error: 'MISSING_QR_CODE_DATA',
          timestamp: expect.any(String)
        });
        
        expect(mockCheckInService.processCheckIn).not.toHaveBeenCalled();
      });

      it('should return 400 when qrCodeData is empty string', async () => {
        mockRequest.body = { qrCodeData: '' };

        await processCheckIn(mockRequest as AuthenticatedRequest, mockResponse as Response);

        expect(mockStatus).toHaveBeenCalledWith(400);
        expect(mockJson).toHaveBeenCalledWith({
          success: false,
          message: 'QR Code data é obrigatório e deve ser uma string',
          error: 'MISSING_QR_CODE_DATA',
          timestamp: expect.any(String)
        });
        
        expect(mockCheckInService.processCheckIn).not.toHaveBeenCalled();
      });
    });

    describe('Error Handling', () => {
      it('should return 500 for internal server errors', async () => {
        const internalErrorResult = {
          success: false,
          message: 'Erro interno do servidor',
          error: 'INTERNAL_ERROR',
          timestamp: '2025-09-05T15:30:00.000Z'
        };

        mockCheckInService.processCheckIn.mockResolvedValue(internalErrorResult);

        await processCheckIn(mockRequest as AuthenticatedRequest, mockResponse as Response);

        expect(mockStatus).toHaveBeenCalledWith(500);
        expect(mockJson).toHaveBeenCalledWith(internalErrorResult);
      });

      it('should handle service exceptions gracefully', async () => {
        mockCheckInService.processCheckIn.mockRejectedValue(new Error('Service error'));

        await processCheckIn(mockRequest as AuthenticatedRequest, mockResponse as Response);

        expect(mockStatus).toHaveBeenCalledWith(500);
        expect(mockJson).toHaveBeenCalledWith({
          success: false,
          message: 'Erro interno do servidor',
          error: 'INTERNAL_ERROR',
          timestamp: expect.any(String)
        });
      });

      it('should handle missing user in request', async () => {
        mockRequest.userId = undefined;

        await processCheckIn(mockRequest as AuthenticatedRequest, mockResponse as Response);

        expect(mockStatus).toHaveBeenCalledWith(500);
        expect(mockJson).toHaveBeenCalledWith({
          success: false,
          message: 'Erro interno do servidor',
          error: 'INTERNAL_ERROR',
          timestamp: expect.any(String)
        });
      });
    });

    describe('Request Processing', () => {
      it('should extract eventId from params correctly', async () => {
        const successResult = {
          success: true,
          message: 'Check-in realizado com sucesso',
          data: {
            enrollmentId: '123e4567-e89b-12d3-a456-426614174002',
            userId: '123e4567-e89b-12d3-a456-426614174003',
            userName: 'João Silva',
            status: 'success' as const,
            checkedInAt: '2025-09-05T15:30:00.000Z'
          },
          timestamp: '2025-09-05T15:30:00.000Z'
        };

        mockCheckInService.processCheckIn.mockResolvedValue(successResult);

        await processCheckIn(mockRequest as AuthenticatedRequest, mockResponse as Response);

        expect(mockCheckInService.processCheckIn).toHaveBeenCalledWith(
          mockEventId,
          mockOrganizerId,
          { qrCodeData: validQRCodeData }
        );
      });

      it('should extract organizer ID from authenticated user correctly', async () => {
        const successResult = {
          success: true,
          message: 'Check-in realizado com sucesso',
          data: {
            enrollmentId: '123e4567-e89b-12d3-a456-426614174002',
            userId: '123e4567-e89b-12d3-a456-426614174003',
            userName: 'João Silva',
            status: 'success' as const,
            checkedInAt: '2025-09-05T15:30:00.000Z'
          },
          timestamp: '2025-09-05T15:30:00.000Z'
        };

        mockCheckInService.processCheckIn.mockResolvedValue(successResult);

        await processCheckIn(mockRequest as AuthenticatedRequest, mockResponse as Response);

        expect(mockCheckInService.processCheckIn).toHaveBeenCalledWith(
          mockEventId,
          mockOrganizerId,
          { qrCodeData: validQRCodeData }
        );
      });
    });
  });
});