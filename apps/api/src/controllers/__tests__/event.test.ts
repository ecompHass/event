import { Request, Response } from 'express';
import { createEvent, getMyEvents, getEventById } from '../event';
import { EventService } from '../../services/event';
import { validateEventData } from '../../utils/validators';
import { AuthenticatedRequest } from '../../middleware/auth';

// Mock the EventService
jest.mock('../../services/event');
const MockEventService = EventService as jest.MockedClass<typeof EventService>;

// Mock the validators
jest.mock('../../utils/validators');
const mockValidateEventData = validateEventData as jest.MockedFunction<typeof validateEventData>;

// Mock logger
jest.mock('../../config/logger', () => ({
  logger: {
    error: jest.fn(),
    info: jest.fn(),
  },
}));

describe('Event Controller', () => {
  let req: Partial<AuthenticatedRequest>;
  let res: Partial<Response>;
  let mockEventService: jest.Mocked<EventService>;

  const userId = '456e7890-e89b-12d3-a456-426614174001';

  beforeEach(() => {
    req = {
      userId,
      body: {},
      params: {},
    };
    
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    mockEventService = {
      createEvent: jest.fn(),
      getEventsByOrganizer: jest.fn(),
      getEventById: jest.fn(),
    } as any;

    MockEventService.mockImplementation(() => mockEventService);

    jest.clearAllMocks();
  });

  describe('createEvent', () => {
    const validEventData = {
      name: 'Culto de Jovens',
      date: '2024-12-25T19:00:00.000Z',
      location: 'Igreja Central, Rua das Flores, 123',
      description: 'Um culto especial para os jovens da comunidade.'
    };

    it('should create event successfully', async () => {
      req.body = validEventData;

      mockValidateEventData.mockReturnValue({ isValid: true });
      mockEventService.createEvent.mockResolvedValue({
        success: true,
        message: 'Evento criado com sucesso',
        data: {
          id: '123e4567-e89b-12d3-a456-426614174000',
          ...validEventData,
          date: new Date(validEventData.date),
          organizerId: userId,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        timestamp: new Date().toISOString(),
      });

      await createEvent(req as AuthenticatedRequest, res as Response);

      expect(mockValidateEventData).toHaveBeenCalledWith(validEventData);
      expect(mockEventService.createEvent).toHaveBeenCalledWith(validEventData, userId);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Evento criado com sucesso',
        })
      );
    });

    it('should return validation error for invalid data', async () => {
      req.body = { name: 'A' }; // Nome muito curto

      mockValidateEventData.mockReturnValue({
        isValid: false,
        errors: [
          { field: 'name', message: 'Nome do evento deve ter pelo menos 3 caracteres' },
          { field: 'date', message: 'Data do evento é obrigatória' },
        ],
      });

      await createEvent(req as AuthenticatedRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: 'Dados de entrada inválidos',
          errors: expect.arrayContaining([
            { field: 'name', message: 'Nome do evento deve ter pelo menos 3 caracteres' },
          ]),
        })
      );
    });

    it('should handle invalid date error', async () => {
      req.body = validEventData;

      mockValidateEventData.mockReturnValue({ isValid: true });
      mockEventService.createEvent.mockResolvedValue({
        success: false,
        message: 'A data do evento deve ser no futuro',
        error: 'INVALID_DATE',
        timestamp: new Date().toISOString(),
      });

      await createEvent(req as AuthenticatedRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'INVALID_DATE',
        })
      );
    });

    it('should handle organizer not found error', async () => {
      req.body = validEventData;

      mockValidateEventData.mockReturnValue({ isValid: true });
      mockEventService.createEvent.mockResolvedValue({
        success: false,
        message: 'Organizador não encontrado',
        error: 'ORGANIZER_NOT_FOUND',
        timestamp: new Date().toISOString(),
      });

      await createEvent(req as AuthenticatedRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'ORGANIZER_NOT_FOUND',
        })
      );
    });

    it('should handle internal server error', async () => {
      req.body = validEventData;

      mockValidateEventData.mockReturnValue({ isValid: true });
      mockEventService.createEvent.mockRejectedValue(new Error('Database error'));

      await createEvent(req as AuthenticatedRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: 'Erro interno do servidor',
          error: 'INTERNAL_ERROR',
        })
      );
    });
  });

  describe('getMyEvents', () => {
    it('should return user events successfully', async () => {
      const mockEvents = [
        {
          id: '123e4567-e89b-12d3-a456-426614174000',
          name: 'Culto de Jovens',
          date: new Date('2024-12-25T19:00:00.000Z'),
          location: 'Igreja Central',
          description: 'Um culto especial',
          organizerId: userId,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockEventService.getEventsByOrganizer.mockResolvedValue({
        success: true,
        message: 'Eventos encontrados',
        data: mockEvents,
        timestamp: new Date().toISOString(),
      });

      await getMyEvents(req as AuthenticatedRequest, res as Response);

      expect(mockEventService.getEventsByOrganizer).toHaveBeenCalledWith(userId);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: mockEvents,
        })
      );
    });

    it('should handle service error', async () => {
      mockEventService.getEventsByOrganizer.mockResolvedValue({
        success: false,
        message: 'Erro interno do servidor',
        error: 'INTERNAL_SERVER_ERROR',
        timestamp: new Date().toISOString(),
      });

      await getMyEvents(req as AuthenticatedRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'INTERNAL_SERVER_ERROR',
        })
      );
    });

    it('should handle exceptions', async () => {
      mockEventService.getEventsByOrganizer.mockRejectedValue(new Error('Database error'));

      await getMyEvents(req as AuthenticatedRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: 'Erro interno do servidor',
          error: 'INTERNAL_ERROR',
        })
      );
    });
  });

  describe('getEventById', () => {
    const eventId = '123e4567-e89b-12d3-a456-426614174000';

    it('should return event by ID successfully', async () => {
      req.params = { eventId };

      const mockEvent = {
        id: eventId,
        name: 'Culto de Jovens',
        date: new Date('2024-12-25T19:00:00.000Z'),
        location: 'Igreja Central',
        description: 'Um culto especial',
        organizerId: userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockEventService.getEventById.mockResolvedValue({
        success: true,
        message: 'Evento encontrado',
        data: mockEvent,
        timestamp: new Date().toISOString(),
      });

      await getEventById(req as Request, res as Response);

      expect(mockEventService.getEventById).toHaveBeenCalledWith(eventId);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: mockEvent,
        })
      );
    });

    it('should return error for missing eventId', async () => {
      req.params = {}; // eventId ausente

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

    it('should handle event not found', async () => {
      req.params = { eventId };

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

    it('should handle exceptions', async () => {
      req.params = { eventId };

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
  });
});