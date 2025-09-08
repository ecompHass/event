import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { AdminService } from '../services/admin';
import { logger } from '../config/logger';

const adminService = new AdminService();

/**
 * Controller para listar todos os usuários (admin only)
 */
export const getUsersList = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const result = await adminService.getAllUsers();

    if (!result.success) {
      res.status(500).json(result);
      return;
    }

    res.status(200).json(result);

  } catch (error) {
    logger.error('Erro no controller de listagem de usuários', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      adminUserId: req.userId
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
 * Controller para promover usuário USUARIO para ORGANIZADOR
 */
export const promoteUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;
    const adminUserId = req.userId;

    if (!adminUserId) {
      res.status(401).json({
        success: false,
        message: 'Admin não autenticado',
        error: 'ADMIN_NOT_AUTHENTICATED',
        timestamp: new Date().toISOString()
      });
      return;
    }

    if (!userId) {
      res.status(400).json({
        success: false,
        message: 'ID do usuário é obrigatório',
        error: 'MISSING_USER_ID',
        timestamp: new Date().toISOString()
      });
      return;
    }

    const result = await adminService.promoteUserToOrganizer(userId, adminUserId);

    if (!result.success) {
      const statusCode = result.error === 'USER_NOT_FOUND' ? 404 :
                         result.error === 'USER_ALREADY_ORGANIZER' ? 409 :
                         result.error === 'CANNOT_PROMOTE_ADMIN' ? 400 : 500;
      res.status(statusCode).json(result);
      return;
    }

    res.status(200).json(result);

  } catch (error) {
    logger.error('Erro no controller de promoção de usuário', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      adminUserId: req.userId,
      targetUserId: req.params.userId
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
 * Controller para obter histórico de promoções
 */
export const getPromotionHistory = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const result = await adminService.getPromotionHistory();

    if (!result.success) {
      res.status(500).json(result);
      return;
    }

    res.status(200).json(result);

  } catch (error) {
    logger.error('Erro no controller de histórico de promoções', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      adminUserId: req.userId
    });

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: 'INTERNAL_ERROR',
      timestamp: new Date().toISOString()
    });
  }
};