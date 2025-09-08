import { Pool } from 'pg';
import { Event, CreateEventRequest, CreateEventResponse, ApiResponse } from '@event-platform/shared-types';
import { pool } from '../config/database';
import { logger } from '../config/logger';

export class EventService {
  private pool: Pool;

  constructor() {
    this.pool = pool;
  }

  /**
   * Cria um novo evento no sistema
   */
  async createEvent(eventData: CreateEventRequest, organizerId: string): Promise<CreateEventResponse> {
    const { name, date, location, description } = eventData;

    try {
      // Validar data do evento
      const eventDate = new Date(date);
      if (eventDate <= new Date()) {
        return {
          success: false,
          message: 'A data do evento deve ser no futuro',
          error: 'INVALID_DATE',
          timestamp: new Date().toISOString()
        };
      }

      // Inserir evento no banco de dados
      const query = `
        INSERT INTO events (name, date, location, description, organizer_id)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, name, date, location, description, organizer_id, created_at, updated_at
      `;

      const values = [name, eventDate, location, description, organizerId];
      const result = await this.pool.query(query, values);
      
      if (result.rows.length === 0) {
        logger.error('Falha ao criar evento: nenhuma linha retornada', { organizerId, eventData });
        return {
          success: false,
          message: 'Falha ao criar evento',
          error: 'INSERT_FAILED',
          timestamp: new Date().toISOString()
        };
      }

      const eventRow = result.rows[0];
      const event: Event = {
        id: eventRow.id,
        name: eventRow.name,
        date: eventRow.date,
        location: eventRow.location,
        description: eventRow.description,
        organizerId: eventRow.organizer_id,
        createdAt: eventRow.created_at,
        updatedAt: eventRow.updated_at
      };

      logger.info('Evento criado com sucesso', { 
        eventId: event.id, 
        organizerId, 
        eventName: event.name 
      });

      return {
        success: true,
        message: 'Evento criado com sucesso',
        data: event,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Erro ao criar evento', { error, organizerId, eventData });
      
      if (error instanceof Error) {
        // Verificar se é erro de constraint (organizer não existe)
        if (error.message.includes('foreign key constraint')) {
          return {
            success: false,
            message: 'Organizador não encontrado',
            error: 'ORGANIZER_NOT_FOUND',
            timestamp: new Date().toISOString()
          };
        }
      }

      return {
        success: false,
        message: 'Erro interno do servidor',
        error: 'INTERNAL_SERVER_ERROR',
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Busca eventos de um organizador específico
   */
  async getEventsByOrganizer(organizerId: string): Promise<ApiResponse<Event[]>> {
    try {
      const query = `
        SELECT id, name, date, location, description, organizer_id, created_at, updated_at
        FROM events 
        WHERE organizer_id = $1 
        ORDER BY created_at DESC
      `;

      const result = await this.pool.query(query, [organizerId]);
      
      const events: Event[] = result.rows.map(row => ({
        id: row.id,
        name: row.name,
        date: row.date,
        location: row.location,
        description: row.description,
        organizerId: row.organizer_id,
        createdAt: row.created_at,
        updatedAt: row.updated_at
      }));

      logger.info('Eventos buscados com sucesso', { organizerId, count: events.length });

      return {
        success: true,
        message: 'Eventos encontrados',
        data: events,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Erro ao buscar eventos do organizador', { error, organizerId });
      
      return {
        success: false,
        message: 'Erro interno do servidor',
        error: 'INTERNAL_SERVER_ERROR',
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Busca um evento específico por ID
   */
  async getEventById(eventId: string): Promise<ApiResponse<Event>> {
    try {
      const query = `
        SELECT id, name, date, location, description, organizer_id, created_at, updated_at
        FROM events 
        WHERE id = $1
      `;

      const result = await this.pool.query(query, [eventId]);
      
      if (result.rows.length === 0) {
        return {
          success: false,
          message: 'Evento não encontrado',
          error: 'EVENT_NOT_FOUND',
          timestamp: new Date().toISOString()
        };
      }

      const row = result.rows[0];
      const event: Event = {
        id: row.id,
        name: row.name,
        date: row.date,
        location: row.location,
        description: row.description,
        organizerId: row.organizer_id,
        createdAt: row.created_at,
        updatedAt: row.updated_at
      };

      logger.info('Evento encontrado com sucesso', { eventId });

      return {
        success: true,
        message: 'Evento encontrado',
        data: event,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Erro ao buscar evento por ID', { error, eventId });
      
      return {
        success: false,
        message: 'Erro interno do servidor',
        error: 'INTERNAL_SERVER_ERROR',
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Atualiza um evento existente
   */
  async updateEvent(eventId: string, eventData: CreateEventRequest): Promise<ApiResponse<Event>> {
    const { name, date, location, description } = eventData;

    try {
      // Validar data do evento
      const eventDate = new Date(date);
      if (eventDate <= new Date()) {
        return {
          success: false,
          message: 'A data do evento deve ser no futuro',
          error: 'INVALID_DATE',
          timestamp: new Date().toISOString()
        };
      }

      // Atualizar evento no banco de dados
      const query = `
        UPDATE events 
        SET name = $1, date = $2, location = $3, description = $4, updated_at = CURRENT_TIMESTAMP
        WHERE id = $5
        RETURNING id, name, date, location, description, organizer_id, created_at, updated_at
      `;

      const values = [name, eventDate, location, description, eventId];
      const result = await this.pool.query(query, values);
      
      if (result.rows.length === 0) {
        return {
          success: false,
          message: 'Evento não encontrado',
          error: 'EVENT_NOT_FOUND',
          timestamp: new Date().toISOString()
        };
      }

      const eventRow = result.rows[0];
      const event: Event = {
        id: eventRow.id,
        name: eventRow.name,
        date: eventRow.date,
        location: eventRow.location,
        description: eventRow.description,
        organizerId: eventRow.organizer_id,
        createdAt: eventRow.created_at,
        updatedAt: eventRow.updated_at
      };

      logger.info('Evento atualizado com sucesso', { 
        eventId: event.id, 
        organizerId: event.organizerId, 
        eventName: event.name 
      });

      return {
        success: true,
        message: 'Evento atualizado com sucesso',
        data: event,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Erro ao atualizar evento', { error, eventId, eventData });
      
      return {
        success: false,
        message: 'Erro interno do servidor',
        error: 'INTERNAL_SERVER_ERROR',
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Remove um evento existente
   */
  async deleteEvent(eventId: string): Promise<ApiResponse<{ deleted: boolean }>> {
    try {
      // Primeiro verificar se há inscrições no evento
      const enrollmentQuery = 'SELECT COUNT(*) as count FROM enrollments WHERE event_id = $1';
      const enrollmentResult = await this.pool.query(enrollmentQuery, [eventId]);
      const enrollmentCount = parseInt(enrollmentResult.rows[0].count);

      if (enrollmentCount > 0) {
        return {
          success: false,
          message: 'Não é possível excluir evento com inscrições existentes',
          error: 'EVENT_HAS_ENROLLMENTS',
          timestamp: new Date().toISOString()
        };
      }

      // Deletar evento do banco de dados
      const query = 'DELETE FROM events WHERE id = $1 RETURNING id';
      const result = await this.pool.query(query, [eventId]);
      
      if (result.rows.length === 0) {
        return {
          success: false,
          message: 'Evento não encontrado',
          error: 'EVENT_NOT_FOUND',
          timestamp: new Date().toISOString()
        };
      }

      logger.info('Evento deletado com sucesso', { eventId });

      return {
        success: true,
        message: 'Evento deletado com sucesso',
        data: { deleted: true },
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Erro ao deletar evento', { error, eventId });
      
      return {
        success: false,
        message: 'Erro interno do servidor',
        error: 'INTERNAL_SERVER_ERROR',
        timestamp: new Date().toISOString()
      };
    }
  }
}

export const eventService = new EventService();