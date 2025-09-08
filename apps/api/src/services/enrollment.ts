import { pool } from '../config/database';
import { CreateEnrollmentResponse, GetEnrollmentsResponse, Event, User, Enrollment, EnrollmentWithUser } from '@event-platform/shared-types';
import { logger } from '../config/logger';
import { isValidUUID } from '../utils/validators';
import { QRCodeService } from './qr-code';
import { TemplateService } from './template';
import { emailService } from './email';

export class EnrollmentService {
  /**
   * Criar uma nova inscrição
   */
  async createEnrollment(eventId: string, userId: string): Promise<CreateEnrollmentResponse> {
    try {
      // Validar UUIDs
      if (!isValidUUID(eventId) || !isValidUUID(userId)) {
        return {
          success: false,
          message: 'IDs inválidos fornecidos',
          error: 'INVALID_UUID',
          timestamp: new Date().toISOString()
        };
      }

      // Verificar se o evento existe
      const eventCheck = await pool.query(
        'SELECT id FROM events WHERE id = $1',
        [eventId]
      );

      if (eventCheck.rows.length === 0) {
        return {
          success: false,
          message: 'Evento não encontrado',
          error: 'EVENT_NOT_FOUND',
          timestamp: new Date().toISOString()
        };
      }

      // Verificar se o usuário já está inscrito
      const existingEnrollment = await pool.query(
        'SELECT id FROM enrollments WHERE event_id = $1 AND user_id = $2',
        [eventId, userId]
      );

      if (existingEnrollment.rows.length > 0) {
        return {
          success: false,
          message: 'Usuário já está inscrito neste evento',
          error: 'ALREADY_ENROLLED',
          timestamp: new Date().toISOString()
        };
      }

      // Criar a inscrição
      const result = await pool.query(
        `INSERT INTO enrollments (event_id, user_id, status, created_at, updated_at) 
         VALUES ($1, $2, 'confirmed', NOW(), NOW()) 
         RETURNING id, event_id as "eventId", user_id as "userId", status, created_at`,
        [eventId, userId]
      );

      const enrollment = result.rows[0];

      // Gerar QR Code e enviar e-mail em background (não deve bloquear a resposta)
      this.processTicketEmail(enrollment.id, eventId, userId).catch((error) => {
        logger.error('Falha no processamento do ticket por e-mail', {
          enrollmentId: enrollment.id,
          eventId,
          userId,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      });

      logger.info('Inscrição criada com sucesso', {
        enrollmentId: enrollment.id,
        eventId,
        userId
      });

      return {
        success: true,
        message: 'Inscrição realizada com sucesso',
        data: {
          id: enrollment.id,
          eventId: enrollment.eventId,
          userId: enrollment.userId,
          status: enrollment.status,
          createdAt: enrollment.created_at.toISOString()
        },
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Erro ao criar inscrição', {
        error: error instanceof Error ? error.message : 'Unknown error',
        eventId,
        userId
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
   * Processar geração de QR Code e envio de e-mail com ticket
   */
  private async processTicketEmail(enrollmentId: string, eventId: string, userId: string): Promise<void> {
    try {
      // Buscar dados completos do enrollment, evento e usuário
      const query = `
        SELECT 
          e.id, e.event_id, e.user_id, e.status, e.created_at, e.updated_at,
          ev.name as event_name, ev.date as event_date, ev.location as event_location, ev.description as event_description,
          u.name as user_name, u.email as user_email, u.user_type
        FROM enrollments e
        JOIN events ev ON e.event_id = ev.id
        JOIN users u ON e.user_id = u.id
        WHERE e.id = $1
      `;
      
      const result = await pool.query(query, [enrollmentId]);
      
      if (result.rows.length === 0) {
        throw new Error('Enrollment not found');
      }
      
      const row = result.rows[0];
      
      const enrollment: Enrollment = {
        id: row.id,
        eventId: row.event_id,
        userId: row.user_id,
        status: row.status,
        createdAt: row.created_at,
        updatedAt: row.updated_at
      };
      
      const event: Event = {
        id: row.event_id,
        name: row.event_name,
        date: row.event_date,
        location: row.event_location,
        description: row.event_description,
        organizerId: '', // Não usado neste contexto
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const user: User = {
        id: row.user_id,
        name: row.user_name,
        email: row.user_email,
        userType: row.user_type || 'USUARIO', // Fallback para compatibilidade
        createdAt: new Date(),
        updatedAt: new Date(),
        forcePasswordChange: false,
        passwordChangedAt: undefined
      };

      // Gerar dados do QR Code
      const qrCodeData = QRCodeService.generateQRCodeData(enrollmentId, eventId, userId);
      
      // Gerar imagem do QR Code
      const qrCodeDataURL = await QRCodeService.generateQRCode(qrCodeData);
      
      // Gerar hash do QR Code para armazenamento
      const qrCodeHash = QRCodeService.generateQRCodeHash(qrCodeData);

      // Gerar e-mail com template
      const ticketEmail = await TemplateService.generateTicketEmail(event, user, enrollment, qrCodeDataURL);
      
      // Enviar e-mail
      await emailService.sendTicketEmail(ticketEmail);
      
      // Atualizar enrollment com hash do QR Code e timestamp de envio
      await pool.query(
        'UPDATE enrollments SET qr_code_hash = $1, ticket_sent_at = NOW() WHERE id = $2',
        [qrCodeHash, enrollmentId]
      );
      
      logger.info('Ticket enviado por e-mail com sucesso', {
        enrollmentId,
        eventId,
        userId,
        userEmail: user.email
      });

    } catch (error) {
      logger.error('Erro no processamento de ticket por e-mail', {
        enrollmentId,
        eventId,
        userId,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    }
  }

  /**
   * Listar inscritos de um evento (apenas para organizador)
   */
  async getEventEnrollments(
    eventId: string, 
    organizerId: string, 
    searchTerm?: string, 
    page: number = 1, 
    limit: number = 50
  ): Promise<GetEnrollmentsResponse> {
    try {
      // Validar UUIDs
      if (!isValidUUID(eventId) || !isValidUUID(organizerId)) {
        return {
          success: false,
          message: 'IDs inválidos fornecidos',
          error: 'INVALID_UUID',
          timestamp: new Date().toISOString()
        };
      }

      // Verificar se o evento existe e se o usuário é o organizador
      const eventCheck = await pool.query(
        'SELECT id, organizer_id FROM events WHERE id = $1',
        [eventId]
      );

      if (eventCheck.rows.length === 0) {
        return {
          success: false,
          message: 'Evento não encontrado',
          error: 'EVENT_NOT_FOUND',
          timestamp: new Date().toISOString()
        };
      }

      if (eventCheck.rows[0].organizer_id !== organizerId) {
        return {
          success: false,
          message: 'Acesso negado: apenas organizadores podem ver a lista',
          error: 'UNAUTHORIZED_ORGANIZER',
          timestamp: new Date().toISOString()
        };
      }

      // Preparar query base com JOIN
      let baseQuery = `
        SELECT 
          e.id, 
          e.user_id as "userId", 
          u.name as "userName", 
          u.email as "userEmail",
          e.status,
          COALESCE(e.checked_in, false) as "checkedIn",
          e.created_at as "enrolledAt"
        FROM enrollments e
        JOIN users u ON e.user_id = u.id
        WHERE e.event_id = $1
      `;

      let countQuery = `
        SELECT COUNT(*)
        FROM enrollments e
        JOIN users u ON e.user_id = u.id
        WHERE e.event_id = $1
      `;

      const queryParams: any[] = [eventId];
      let paramIndex = 2;

      // Adicionar filtro de busca se fornecido
      if (searchTerm && searchTerm.trim() !== '') {
        const searchCondition = `AND (LOWER(u.name) LIKE LOWER($${paramIndex}) OR LOWER(u.email) LIKE LOWER($${paramIndex}))`;
        baseQuery += ` ${searchCondition}`;
        countQuery += ` ${searchCondition}`;
        queryParams.push(`%${searchTerm.trim()}%`);
        paramIndex++;
      }

      // Adicionar ordenação e paginação
      const offset = (page - 1) * limit;
      baseQuery += ` ORDER BY u.name ASC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      queryParams.push(limit, offset);

      // Executar queries em paralelo
      const [enrollmentsResult, countResult] = await Promise.all([
        pool.query(baseQuery, queryParams),
        pool.query(countQuery, queryParams.slice(0, paramIndex - 1))
      ]);

      const enrollments: EnrollmentWithUser[] = enrollmentsResult.rows.map(row => ({
        id: row.id,
        userId: row.userId,
        userName: row.userName,
        userEmail: row.userEmail,
        status: row.status,
        checkedIn: row.checkedIn,
        enrolledAt: row.enrolledAt
      }));

      const total = parseInt(countResult.rows[0].count);

      logger.info('Lista de inscritos recuperada com sucesso', {
        eventId,
        organizerId,
        total,
        page,
        limit,
        searchTerm: searchTerm || 'none'
      });

      return {
        success: true,
        message: 'Lista de inscritos recuperada com sucesso',
        data: {
          enrollments,
          total,
          page,
          limit
        },
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Erro ao buscar lista de inscritos', {
        error: error instanceof Error ? error.message : 'Unknown error',
        eventId,
        organizerId
      });

      return {
        success: false,
        message: 'Erro interno do servidor',
        error: 'INTERNAL_ERROR',
        timestamp: new Date().toISOString()
      };
    }
  }
}