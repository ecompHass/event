import { pool } from '../config/database';
import { QRCodeData } from '@event-platform/shared-types';
import { logger } from '../config/logger';
import { isValidUUID } from '../utils/validators';
import { QRCodeService } from './qr-code';

// Note: These interfaces are duplicated from shared-types. 
// TODO: Remove when shared-types import is properly configured
interface CheckInRequest {
  qrCodeData: string;
}

interface CheckInResponse {
  success: boolean;
  message: string;
  data?: {
    enrollmentId: string;
    userId: string;
    userName: string;
    status: 'success' | 'duplicate' | 'invalid';
    checkedInAt: string;
  };
  error?: string;
  timestamp: string;
}

export class CheckInService {
  /**
   * Validar QR Code e realizar check-in
   */
  async processCheckIn(eventId: string, organizerId: string, request: CheckInRequest): Promise<CheckInResponse> {
    try {
      // Validar entrada
      const validationResult = this.validateInput(eventId, organizerId);
      if (!validationResult.isValid) {
        return validationResult.errorResponse!;
      }

      // Verificar autorização do organizador
      const authResult = await this.validateOrganizerAuthorization(eventId, organizerId);
      if (!authResult.isValid) {
        return authResult.errorResponse!;
      }

      // Parse e validação do QR Code
      let qrCodeData: QRCodeData;
      try {
        qrCodeData = JSON.parse(request.qrCodeData);
      } catch (error) {
        return {
          success: false,
          message: 'QR Code inválido: formato JSON malformado',
          data: {
            enrollmentId: '',
            userId: '',
            userName: '',
            status: 'invalid',
            checkedInAt: new Date().toISOString()
          },
          timestamp: new Date().toISOString()
        };
      }

      // Validar estrutura do QR Code
      if (!qrCodeData.enrollmentId || !qrCodeData.eventId || !qrCodeData.userId || !qrCodeData.signature) {
        return {
          success: false,
          message: 'QR Code inválido: dados obrigatórios ausentes',
          data: {
            enrollmentId: qrCodeData.enrollmentId || '',
            userId: qrCodeData.userId || '',
            userName: '',
            status: 'invalid',
            checkedInAt: new Date().toISOString()
          },
          timestamp: new Date().toISOString()
        };
      }

      // Validar assinatura do QR Code
      if (!QRCodeService.verifyQRCodeData(qrCodeData)) {
        return {
          success: false,
          message: 'QR Code inválido: assinatura não confere',
          data: {
            enrollmentId: qrCodeData.enrollmentId,
            userId: qrCodeData.userId,
            userName: '',
            status: 'invalid',
            checkedInAt: new Date().toISOString()
          },
          timestamp: new Date().toISOString()
        };
      }

      // Verificar se o QR Code é para este evento
      if (qrCodeData.eventId !== eventId) {
        return {
          success: false,
          message: 'QR Code inválido: pertence a outro evento',
          data: {
            enrollmentId: qrCodeData.enrollmentId,
            userId: qrCodeData.userId,
            userName: '',
            status: 'invalid',
            checkedInAt: new Date().toISOString()
          },
          timestamp: new Date().toISOString()
        };
      }

      // Buscar informações da inscrição com dados do usuário
      const enrollmentQuery = `
        SELECT 
          e.id, e.user_id, e.status, e.checked_in,
          u.name as user_name
        FROM enrollments e
        JOIN users u ON e.user_id = u.id
        WHERE e.id = $1 AND e.event_id = $2
      `;

      const enrollmentResult = await pool.query(enrollmentQuery, [qrCodeData.enrollmentId, eventId]);

      if (enrollmentResult.rows.length === 0) {
        return {
          success: false,
          message: 'Inscrição não encontrada',
          data: {
            enrollmentId: qrCodeData.enrollmentId,
            userId: qrCodeData.userId,
            userName: '',
            status: 'invalid',
            checkedInAt: new Date().toISOString()
          },
          timestamp: new Date().toISOString()
        };
      }

      const enrollment = enrollmentResult.rows[0];
      const checkedInAt = new Date().toISOString();

      // Verificar se já foi realizado o check-in (duplicado)
      if (enrollment.checked_in) {
        return {
          success: false,
          message: 'Check-in já foi realizado anteriormente',
          data: {
            enrollmentId: enrollment.id,
            userId: enrollment.user_id,
            userName: enrollment.user_name,
            status: 'duplicate',
            checkedInAt
          },
          timestamp: new Date().toISOString()
        };
      }

      // Realizar o check-in (atualizar status no banco)
      await pool.query(
        'UPDATE enrollments SET checked_in = true, updated_at = NOW() WHERE id = $1',
        [qrCodeData.enrollmentId]
      );

      logger.info('Check-in realizado com sucesso', {
        enrollmentId: qrCodeData.enrollmentId,
        eventId,
        userId: qrCodeData.userId,
        userName: enrollment.user_name,
        organizerId
      });

      // Retornar sucesso
      return {
        success: true,
        message: 'Check-in realizado com sucesso',
        data: {
          enrollmentId: enrollment.id,
          userId: enrollment.user_id,
          userName: enrollment.user_name,
          status: 'success',
          checkedInAt
        },
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Erro ao processar check-in', {
        error: error instanceof Error ? error.message : 'Unknown error',
        eventId,
        organizerId,
        qrCodeData: request.qrCodeData
      });

      return {
        success: false,
        message: 'Erro interno do servidor',
        error: 'INTERNAL_ERROR',
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Valida entrada básica (UUIDs)
   */
  private validateInput(eventId: string, organizerId: string): { isValid: boolean; errorResponse?: CheckInResponse } {
    if (!isValidUUID(eventId) || !isValidUUID(organizerId)) {
      return {
        isValid: false,
        errorResponse: {
          success: false,
          message: 'IDs inválidos fornecidos',
          error: 'INVALID_UUID',
          timestamp: new Date().toISOString()
        }
      };
    }
    return { isValid: true };
  }

  /**
   * Valida autorização do organizador
   */
  private async validateOrganizerAuthorization(eventId: string, organizerId: string): Promise<{ isValid: boolean; errorResponse?: CheckInResponse }> {
    const eventCheck = await pool.query(
      'SELECT id, organizer_id FROM events WHERE id = $1',
      [eventId]
    );

    if (eventCheck.rows.length === 0) {
      return {
        isValid: false,
        errorResponse: {
          success: false,
          message: 'Evento não encontrado',
          error: 'EVENT_NOT_FOUND',
          timestamp: new Date().toISOString()
        }
      };
    }

    if (eventCheck.rows[0].organizer_id !== organizerId) {
      return {
        isValid: false,
        errorResponse: {
          success: false,
          message: 'Acesso negado: apenas organizadores podem realizar check-in',
          error: 'UNAUTHORIZED_ORGANIZER',
          timestamp: new Date().toISOString()
        }
      };
    }

    return { isValid: true };
  }
}