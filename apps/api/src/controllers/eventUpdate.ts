import { Response } from 'express';
import { EventService } from '../services/event';
import { CreateEventRequest, UserType } from '@event-platform/shared-types';
import { validateEventData, isValidUUID } from '../utils/validators';
import { logger } from '../config/logger';
import { AuthenticatedRequest } from '../middleware/auth';

/**
 * Controller para atualizar evento existente
 * Apenas organizador dono do evento ou ADMIN pode atualizar
 */
export const updateEvent = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { eventId } = req.params;
    const eventData: CreateEventRequest = req.body;
    const userId = req.userId!;
    const userType = req.userType!;

    if (!eventId || !isValidUUID(eventId)) {
      res.status(400).json({
        success: false,
        message: 'ID do evento deve ser um UUID válido',
        error: 'INVALID_EVENT_ID',
        timestamp: new Date().toISOString()
      });
      return;
    }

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

    const eventService = new EventService();

    // Verifica se o evento existe e se o usuário tem permissão para editá-lo
    const eventResult = await eventService.getEventById(eventId);
    if (!eventResult.success || !eventResult.data) {
      const statusCode = eventResult.error === 'EVENT_NOT_FOUND' ? 404 : 500;
      res.status(statusCode).json(eventResult);
      return;
    }

    // Verificação de ownership: apenas dono do evento ou ADMIN pode atualizar
    if (userType !== UserType.ADMIN && eventResult.data.organizerId !== userId) {
      logger.warn('Tentativa de atualizar evento sem ownership', {
        userId,
        userType,
        eventId,
        eventOrganizerId: eventResult.data.organizerId,
        endpoint: req.originalUrl,
        method: req.method,
        ip: req.ip
      });

      res.status(403).json({
        success: false,
        message: 'Acesso negado: você só pode editar seus próprios eventos',
        error: 'INSUFFICIENT_PERMISSION_OWNERSHIP',
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Atualiza o evento
    const result = await eventService.updateEvent(eventId, eventData);

    if (!result.success) {
      let statusCode = 500;
      if (result.error === 'INVALID_DATE') statusCode = 400;
      if (result.error === 'EVENT_NOT_FOUND') statusCode = 404;
      
      res.status(statusCode).json(result);
      return;
    }

    res.status(200).json(result);

  } catch (error) {
    logger.error('Erro no controller de atualização de evento', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.userId,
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

/**
 * Controller para deletar evento existente
 * Apenas organizador dono do evento ou ADMIN pode deletar
 */
export const deleteEvent = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { eventId } = req.params;
    const userId = req.userId!;
    const userType = req.userType!;

    if (!eventId || !isValidUUID(eventId)) {
      res.status(400).json({
        success: false,
        message: 'ID do evento deve ser um UUID válido',
        error: 'INVALID_EVENT_ID',
        timestamp: new Date().toISOString()
      });
      return;
    }

    const eventService = new EventService();

    // Verifica se o evento existe e se o usuário tem permissão para deletá-lo
    const eventResult = await eventService.getEventById(eventId);
    if (!eventResult.success || !eventResult.data) {
      const statusCode = eventResult.error === 'EVENT_NOT_FOUND' ? 404 : 500;
      res.status(statusCode).json(eventResult);
      return;
    }

    // Verificação de ownership: apenas dono do evento ou ADMIN pode deletar
    if (userType !== UserType.ADMIN && eventResult.data.organizerId !== userId) {
      logger.warn('Tentativa de deletar evento sem ownership', {
        userId,
        userType,
        eventId,
        eventOrganizerId: eventResult.data.organizerId,
        endpoint: req.originalUrl,
        method: req.method,
        ip: req.ip
      });

      res.status(403).json({
        success: false,
        message: 'Acesso negado: você só pode deletar seus próprios eventos',
        error: 'INSUFFICIENT_PERMISSION_OWNERSHIP',
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Deleta o evento
    const result = await eventService.deleteEvent(eventId);

    if (!result.success) {
      const statusCode = result.error === 'EVENT_NOT_FOUND' ? 404 : 500;
      res.status(statusCode).json(result);
      return;
    }

    res.status(200).json(result);

  } catch (error) {
    logger.error('Erro no controller de deleção de evento', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.userId,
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