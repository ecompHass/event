import { query } from '../config/database';
import { logger } from '../config/logger';
import { UserType } from '@event-platform/shared-types';

export class AdminService {
  /**
   * Obter lista de todos os usuários
   */
  async getAllUsers() {
    try {
      const result = await query(`
        SELECT 
          id, 
          email, 
          name, 
          user_type as "userType", 
          created_at as "createdAt",
          updated_at as "updatedAt",
          force_password_change as "forcePasswordChange"
        FROM users 
        ORDER BY created_at DESC
      `);

      return {
        success: true,
        message: 'Lista de usuários obtida com sucesso',
        data: result.rows,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Erro ao obter lista de usuários', { 
        error: error instanceof Error ? error.message : 'Unknown error'
      });

      return {
        success: false,
        message: 'Erro ao obter lista de usuários',
        error: 'DATABASE_ERROR',
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Promover usuário USUARIO para ORGANIZADOR
   */
  async promoteUserToOrganizer(targetUserId: string, adminUserId: string) {
    try {
      // Verificar se usuário alvo existe e é USUARIO
      const userResult = await query(
        'SELECT id, email, user_type FROM users WHERE id = $1',
        [targetUserId]
      );

      if (userResult.rows.length === 0) {
        return {
          success: false,
          message: 'Usuário não encontrado',
          error: 'USER_NOT_FOUND',
          timestamp: new Date().toISOString()
        };
      }

      const targetUser = userResult.rows[0];

      if (targetUser.user_type === UserType.ADMIN) {
        return {
          success: false,
          message: 'Não é possível promover um administrador',
          error: 'CANNOT_PROMOTE_ADMIN',
          timestamp: new Date().toISOString()
        };
      }

      if (targetUser.user_type === UserType.ORGANIZADOR) {
        return {
          success: false,
          message: 'Usuário já é organizador',
          error: 'USER_ALREADY_ORGANIZER',
          timestamp: new Date().toISOString()
        };
      }

      // Verificar se admin existe
      const adminResult = await query(
        'SELECT id, email, user_type FROM users WHERE id = $1',
        [adminUserId]
      );

      if (adminResult.rows.length === 0 || adminResult.rows[0].user_type !== UserType.ADMIN) {
        return {
          success: false,
          message: 'Admin não encontrado ou sem permissões',
          error: 'ADMIN_NOT_FOUND',
          timestamp: new Date().toISOString()
        };
      }

      // Iniciar transação
      await query('BEGIN');

      try {
        // Promover usuário
        await query(
          'UPDATE users SET user_type = $1, updated_at = NOW() WHERE id = $2',
          [UserType.ORGANIZADOR, targetUserId]
        );

        // Registrar na auditoria
        await query(`
          INSERT INTO audit_log (
            action_type, 
            target_user_id, 
            performed_by_user_id, 
            old_value, 
            new_value,
            details
          ) VALUES ($1, $2, $3, $4, $5, $6)
        `, [
          'USER_PROMOTION',
          targetUserId,
          adminUserId,
          UserType.USUARIO,
          UserType.ORGANIZADOR,
          {
            targetUserEmail: targetUser.email,
            adminUserEmail: adminResult.rows[0].email,
            reason: 'Admin promotion'
          }
        ]);

        await query('COMMIT');

        logger.info('Usuário promovido com sucesso', {
          targetUserId,
          targetUserEmail: targetUser.email,
          adminUserId,
          adminUserEmail: adminResult.rows[0].email,
          oldType: UserType.USUARIO,
          newType: UserType.ORGANIZADOR
        });

        return {
          success: true,
          message: `Usuário ${targetUser.email} promovido para organizador com sucesso`,
          data: {
            userId: targetUserId,
            email: targetUser.email,
            oldUserType: UserType.USUARIO,
            newUserType: UserType.ORGANIZADOR,
            promotedBy: adminResult.rows[0].email
          },
          timestamp: new Date().toISOString()
        };

      } catch (transactionError) {
        await query('ROLLBACK');
        throw transactionError;
      }

    } catch (error) {
      logger.error('Erro ao promover usuário', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        targetUserId,
        adminUserId
      });

      return {
        success: false,
        message: 'Erro ao promover usuário',
        error: 'DATABASE_ERROR',
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Obter histórico de promoções
   */
  async getPromotionHistory() {
    try {
      const result = await query(`
        SELECT 
          al.id,
          al.action_type as "actionType",
          al.target_user_id as "targetUserId",
          al.performed_by_user_id as "performedByUserId",
          al.old_value as "oldValue",
          al.new_value as "newValue",
          al.details,
          al.created_at as "createdAt",
          target_user.email as "targetUserEmail",
          performed_by_user.email as "performedByUserEmail"
        FROM audit_log al
        LEFT JOIN users target_user ON al.target_user_id = target_user.id
        LEFT JOIN users performed_by_user ON al.performed_by_user_id = performed_by_user.id
        WHERE al.action_type = 'USER_PROMOTION'
        ORDER BY al.created_at DESC
        LIMIT 100
      `);

      return {
        success: true,
        message: 'Histórico de promoções obtido com sucesso',
        data: result.rows,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Erro ao obter histórico de promoções', { 
        error: error instanceof Error ? error.message : 'Unknown error'
      });

      return {
        success: false,
        message: 'Erro ao obter histórico de promoções',
        error: 'DATABASE_ERROR',
        timestamp: new Date().toISOString()
      };
    }
  }
}