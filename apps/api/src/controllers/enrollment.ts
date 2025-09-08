import { Response } from 'express';
import { EnrollmentService } from '../services/enrollment';
import { logger } from '../config/logger';
import { AuthenticatedRequest } from '../middleware/auth';
import { isValidUUID } from '../utils/validators';

/**
 * Controller para criar nova inscrição em evento
 */
export const createEnrollment = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { eventId } = req.params;
    const userId = req.userId!; // Garantido pelo middleware de autenticação

    // Validação básica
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

    // Criar inscrição
    const enrollmentService = new EnrollmentService();
    const result = await enrollmentService.createEnrollment(eventId, userId);

    if (!result.success) {
      let statusCode = 500;
      if (result.error === 'EVENT_NOT_FOUND') statusCode = 404;
      if (result.error === 'ALREADY_ENROLLED') statusCode = 409;
      if (result.error === 'INVALID_UUID') statusCode = 400;
      
      res.status(statusCode).json(result);
      return;
    }

    res.status(201).json(result);

  } catch (error) {
    logger.error('Erro no controller de criação de inscrição', { 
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
 * Controller para listar inscritos de um evento (apenas para organizador)
 */
export const getEventEnrollments = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { eventId } = req.params;
    const organizerId = req.userId!; // Garantido pelo middleware de autenticação
    const { search, page = '1', limit = '50' } = req.query;

    // Validação básica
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

    // Validar parâmetros de paginação
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);

    if (isNaN(pageNum) || pageNum < 1) {
      res.status(400).json({
        success: false,
        message: 'Número da página deve ser um inteiro positivo',
        error: 'INVALID_PAGE',
        timestamp: new Date().toISOString()
      });
      return;
    }

    if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      res.status(400).json({
        success: false,
        message: 'Limite deve ser um inteiro entre 1 e 100',
        error: 'INVALID_LIMIT',
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Buscar inscritos
    const enrollmentService = new EnrollmentService();
    const result = await enrollmentService.getEventEnrollments(
      eventId, 
      organizerId, 
      search as string | undefined, 
      pageNum, 
      limitNum
    );

    if (!result.success) {
      let statusCode = 500;
      if (result.error === 'EVENT_NOT_FOUND') statusCode = 404;
      if (result.error === 'UNAUTHORIZED_ORGANIZER') statusCode = 403;
      if (result.error === 'INVALID_UUID') statusCode = 400;
      
      res.status(statusCode).json(result);
      return;
    }

    res.status(200).json(result);

  } catch (error) {
    logger.error('Erro no controller de listagem de inscritos', { 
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