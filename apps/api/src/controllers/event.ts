import { Request, Response } from 'express';
import { EventService } from '../services/event';
import { CreateEventRequest } from '@event-platform/shared-types';
import { validateEventData, isValidUUID } from '../utils/validators';
import { logger } from '../config/logger';
import { AuthenticatedRequest } from '../middleware/auth';

/**
 * Controller para criar novos eventos
 */
export const createEvent = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const eventData: CreateEventRequest = req.body;
    const organizerId = req.userId!; // Garantido pelo middleware de autenticação

    // Validação dos dados de entrada
    const validation = validateEventData(eventData);
    if (!validation.isValid) {
      res.status(400).json({
        success: false,
        message: 'Dados de entrada inválidos',
        errors: validation.errors,
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Cria o evento
    const eventService = new EventService();
    const result = await eventService.createEvent(eventData, organizerId);

    if (!result.success) {
      let statusCode = 500;
      if (result.error === 'INVALID_DATE') statusCode = 400;
      if (result.error === 'ORGANIZER_NOT_FOUND') statusCode = 404;
      
      res.status(statusCode).json(result);
      return;
    }

    res.status(201).json(result);

  } catch (error) {
    logger.error('Erro no controller de criação de evento', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.userId
    });

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: 'INTERNAL_ERROR',
      timestamp: new Date().toISOString()
    });
  }
};

/**
 * Controller para buscar eventos do organizador autenticado
 */
export const getMyEvents = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const organizerId = req.userId!; // Garantido pelo middleware de autenticação

    const eventService = new EventService();
    const result = await eventService.getEventsByOrganizer(organizerId);

    if (!result.success) {
      res.status(500).json(result);
      return;
    }

    res.status(200).json(result);

  } catch (error) {
    logger.error('Erro no controller de busca de eventos do organizador', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.userId
    });

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: 'INTERNAL_ERROR',
      timestamp: new Date().toISOString()
    });
  }
};

/**
 * Controller para buscar evento específico por ID
 */
export const getEventById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { eventId } = req.params;

    if (!eventId) {
      res.status(400).json({
        success: false,
        message: 'ID do evento é obrigatório',
        error: 'MISSING_EVENT_ID',
        timestamp: new Date().toISOString()
      });
      return;
    }

    if (!isValidUUID(eventId)) {
      res.status(400).json({
        success: false,
        message: 'ID do evento deve ser um UUID válido',
        error: 'INVALID_EVENT_ID',
        timestamp: new Date().toISOString()
      });
      return;
    }

    const eventService = new EventService();
    const result = await eventService.getEventById(eventId);

    if (!result.success) {
      const statusCode = result.error === 'EVENT_NOT_FOUND' ? 404 : 500;
      res.status(statusCode).json(result);
      return;
    }

    res.status(200).json(result);

  } catch (error) {
    logger.error('Erro no controller de busca de evento por ID', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      eventId: req.params.eventId
    });

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: 'INTERNAL_ERROR',
      timestamp: new Date().toISOString()
    });
  }
};