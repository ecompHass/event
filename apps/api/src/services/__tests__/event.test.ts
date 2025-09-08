import { EventService } from '../event';
import { CreateEventRequest } from '@event-platform/shared-types';

// Mock the database pool
jest.mock('../../config/database', () => ({
  pool: {
    query: jest.fn(),
  },
}));

import { pool } from '../../config/database';
const mockQuery = pool.query as jest.MockedFunction<any>;

describe('EventService', () => {
  let eventService: EventService;
  
  // Usar uma data definitivamente no futuro
  const futureDate = new Date();
  futureDate.setFullYear(futureDate.getFullYear() + 1);

  const mockEventData: CreateEventRequest = {
    name: 'Culto de Jovens',
    date: futureDate.toISOString(),
    location: 'Igreja Central, Rua das Flores, 123',
    description: 'Um culto especial para os jovens da comunidade.'
  };

  const mockEventResponse = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    name: 'Culto de Jovens',
    date: futureDate,
    location: 'Igreja Central, Rua das Flores, 123',
    description: 'Um culto especial para os jovens da comunidade.',
    organizer_id: '456e7890-e89b-12d3-a456-426614174001',
    created_at: new Date('2023-09-03T10:00:00.000Z'),
    updated_at: new Date('2023-09-03T10:00:00.000Z')
  };

  const organizerId = '456e7890-e89b-12d3-a456-426614174001';

  beforeEach(() => {
    eventService = new EventService();
    jest.clearAllMocks();
  });

  describe('createEvent', () => {
    it('should create event successfully', async () => {
      mockQuery.mockResolvedValueOnce({
        rows: [mockEventResponse],
      });

      const result = await eventService.createEvent(mockEventData, organizerId);

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data?.name).toBe(mockEventData.name);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO events'),
        expect.arrayContaining([
          mockEventData.name,
          expect.any(Date),
          mockEventData.location,
          mockEventData.description,
          organizerId
        ])
      );
    });

    it('should reject event with past date', async () => {
      const pastEventData: CreateEventRequest = {
        ...mockEventData,
        date: '2022-12-25T19:00:00.000Z' // Data no passado
      };

      const result = await eventService.createEvent(pastEventData, organizerId);

      expect(result.success).toBe(false);
      expect(result.error).toBe('INVALID_DATE');
      expect(result.message).toBe('A data do evento deve ser no futuro');
      expect(mockQuery).not.toHaveBeenCalled();
    });

    it('should handle database insert failure', async () => {
      mockQuery.mockResolvedValueOnce({
        rows: [], // Nenhuma linha retornada
      });

      const result = await eventService.createEvent(mockEventData, organizerId);

      expect(result.success).toBe(false);
      expect(result.error).toBe('INSERT_FAILED');
      expect(result.message).toBe('Falha ao criar evento');
    });

    it('should handle foreign key constraint error', async () => {
      mockQuery.mockRejectedValueOnce(
        new Error('foreign key constraint fails')
      );

      const result = await eventService.createEvent(mockEventData, organizerId);

      expect(result.success).toBe(false);
      expect(result.error).toBe('ORGANIZER_NOT_FOUND');
      expect(result.message).toBe('Organizador não encontrado');
    });

    it('should handle general database errors', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Database connection failed'));

      const result = await eventService.createEvent(mockEventData, organizerId);

      expect(result.success).toBe(false);
      expect(result.error).toBe('INTERNAL_SERVER_ERROR');
      expect(result.message).toBe('Erro interno do servidor');
    });
  });

  describe('getEventsByOrganizer', () => {
    it('should return events for organizer', async () => {
      const mockEvents = [mockEventResponse];
      mockQuery.mockResolvedValueOnce({
        rows: mockEvents,
      });

      const result = await eventService.getEventsByOrganizer(organizerId);

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.data![0].organizerId).toBe(organizerId);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('SELECT'),
        [organizerId]
      );
    });

    it('should return empty array when organizer has no events', async () => {
      mockQuery.mockResolvedValueOnce({
        rows: [],
      });

      const result = await eventService.getEventsByOrganizer(organizerId);

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(0);
    });

    it('should handle database errors', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Database error'));

      const result = await eventService.getEventsByOrganizer(organizerId);

      expect(result.success).toBe(false);
      expect(result.error).toBe('INTERNAL_SERVER_ERROR');
      expect(result.message).toBe('Erro interno do servidor');
    });
  });

  describe('getEventById', () => {
    const eventId = '123e4567-e89b-12d3-a456-426614174000';

    it('should return event by ID', async () => {
      mockQuery.mockResolvedValueOnce({
        rows: [mockEventResponse],
      });

      const result = await eventService.getEventById(eventId);

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data!.id).toBe(eventId);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('SELECT'),
        [eventId]
      );
    });

    it('should return error when event not found', async () => {
      mockQuery.mockResolvedValueOnce({
        rows: [],
      });

      const result = await eventService.getEventById(eventId);

      expect(result.success).toBe(false);
      expect(result.error).toBe('EVENT_NOT_FOUND');
      expect(result.message).toBe('Evento não encontrado');
    });

    it('should handle database errors', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Database error'));

      const result = await eventService.getEventById(eventId);

      expect(result.success).toBe(false);
      expect(result.error).toBe('INTERNAL_SERVER_ERROR');
      expect(result.message).toBe('Erro interno do servidor');
    });
  });
});