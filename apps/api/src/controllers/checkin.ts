import { Response } from 'express';
import { CheckInService } from '../services/checkin';
import { AuthenticatedRequest } from '../middleware/auth';
import { logger } from '../config/logger';

const checkInService = new CheckInService();

/**
 * @route POST /api/events/:eventId/check-in
 * @desc Validar QR Code e realizar check-in
 * @access Private (organizador autenticado)
 */
export const processCheckIn = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { eventId } = req.params;
    const { qrCodeData } = req.body;
    const organizerId = req.userId!;

    // Validar dados de entrada
    if (!qrCodeData || typeof qrCodeData !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'QR Code data é obrigatório e deve ser uma string',
        error: 'MISSING_QR_CODE_DATA',
        timestamp: new Date().toISOString()
      });
    }

    // Processar check-in
    const result = await checkInService.processCheckIn(eventId, organizerId, { qrCodeData });

    // Determinar status HTTP baseado no resultado
    let statusCode = 200;
    if (!result.success) {
      if (result.data?.status === 'duplicate') {
        statusCode = 409; // Conflict - check-in duplicado
      } else if (result.data?.status === 'invalid' || result.error === 'EVENT_NOT_FOUND') {
        statusCode = 400; // Bad Request - QR Code inválido ou evento não encontrado
      } else if (result.error === 'UNAUTHORIZED_ORGANIZER') {
        statusCode = 403; // Forbidden - não é organizador do evento
      } else {
        statusCode = 500; // Internal Server Error
      }
    }

    logger.info('Check-in request processed', {
      eventId,
      organizerId,
      success: result.success,
      status: result.data?.status || 'unknown',
      statusCode
    });

    return res.status(statusCode).json(result);

  } catch (error) {
    logger.error('Erro no controller de check-in', {
      error: error instanceof Error ? error.message : 'Unknown error',
      eventId: req.params.eventId,
      organizerId: req.userId
    });

    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: 'INTERNAL_ERROR',
      timestamp: new Date().toISOString()
    });
  }
};