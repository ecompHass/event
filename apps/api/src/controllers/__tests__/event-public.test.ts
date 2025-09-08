import { Request, Response } from 'express';
import { getEventById } from '../event';
import { EventService } from '../../services/event';

// Mock the EventService
jest.mock('../../services/event');
const MockEventService = EventService as jest.MockedClass<typeof EventService>;

// Mock logger
jest.mock('../../config/logger', () => ({
  logger: {
    error: jest.fn(),
    info: jest.fn(),
  },
}));

describe('Event Controller - Public Endpoints', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let mockEventService: jest.Mocked<EventService>;

  beforeEach(() => {
    req = {
      params: {},
    };
    
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    mockEventService = {
      getEventById: jest.fn(),
    } as any;

    MockEventService.mockImplementation(() => mockEventService);

    jest.clearAllMocks();
  });

  describe('getEventById - Public Access', () => {
    const validEventId = '123e4567-e89b-12d3-a456-426614174000';
    const mockEvent = {
      id: validEventId,
      name: 'Culto de Jovens',
      date: new Date('2024-12-25T19:00:00.000Z'),
      location: 'Igreja Central',
      description: 'Um culto especial',
      organizerId: '456e7890-e89b-12d3-a456-426614174001',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should return event details successfully for valid UUID', async () => {
      req.params = { eventId: validEventId };

      mockEventService.getEventById.mockResolvedValue({
        success: true,
        message: 'Evento encontrado',
        data: mockEvent,
        timestamp: new Date().toISOString(),
      });

      await getEventById(req as Request, res as Response);

      expect(mockEventService.getEventById).toHaveBeenCalledWith(validEventId);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: mockEvent,
        })
      );
    });

    it('should return 400 for missing eventId', async () => {
      req.params = {}; // No eventId

      await getEventById(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: 'ID do evento é obrigatório',
          error: 'MISSING_EVENT_ID',
        })
      );
    });

    it('should return 400 for invalid UUID format', async () => {
      req.params = { eventId: 'invalid-uuid' };

      await getEventById(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: 'ID do evento deve ser um UUID válido',
          error: 'INVALID_EVENT_ID',
        })
      );
    });

    it('should return 404 when event not found', async () => {
      req.params = { eventId: validEventId };

      mockEventService.getEventById.mockResolvedValue({
        success: false,
        message: 'Evento não encontrado',
        error: 'EVENT_NOT_FOUND',
        timestamp: new Date().toISOString(),
      });

      await getEventById(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'EVENT_NOT_FOUND',
        })
      );
    });

    it('should handle service errors gracefully', async () => {
      req.params = { eventId: validEventId };

      mockEventService.getEventById.mockRejectedValue(new Error('Database error'));

      await getEventById(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: 'Erro interno do servidor',
          error: 'INTERNAL_ERROR',
        })
      );
    });

    it('should not require authentication (public endpoint)', async () => {
      // Verificar que não há middleware de autenticação sendo chamado
      req.params = { eventId: validEventId };

      mockEventService.getEventById.mockResolvedValue({
        success: true,
        message: 'Evento encontrado',
        data: mockEvent,
        timestamp: new Date().toISOString(),
      });

      await getEventById(req as Request, res as Response);

      // Deve funcionar sem userId ou headers de autenticação
      expect(mockEventService.getEventById).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
    });
  });
});