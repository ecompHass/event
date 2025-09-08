import { Request, Response } from 'express';
import { AuthService } from '../services/auth';
import { CreateUserRequest, LoginRequest, MagicLinkRequest, ChangePasswordRequest } from '@event-platform/shared-types';
import { validateRegistrationData, validateLoginData, validateMagicLinkData } from '../utils/validators';
import { logger } from '../config/logger';
import { AuthenticatedRequest } from '../middleware/auth';

/**
 * Controller para registro de novos usuários
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const userData: CreateUserRequest = req.body;

    // Validação dos dados de entrada
    const validation = validateRegistrationData(userData);
    if (!validation.isValid) {
      res.status(400).json({
        success: false,
        message: 'Dados de entrada inválidos',
        errors: validation.errors,
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Registra o usuário
    const authService = new AuthService();
    const result = await authService.registerUser(userData);

    if (!result.success) {
      const statusCode = result.error === 'EMAIL_EXISTS' ? 409 : 500;
      res.status(statusCode).json(result);
      return;
    }

    res.status(201).json(result);

  } catch (error) {
    logger.error('Erro no controller de registro', { 
      error: error instanceof Error ? error.message : 'Unknown error'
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
 * Controller para login de usuários
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const loginData: LoginRequest = req.body;

    // Validação dos dados de entrada
    const validation = validateLoginData(loginData);
    if (!validation.isValid) {
      res.status(400).json({
        success: false,
        message: 'Dados de entrada inválidos',
        errors: validation.errors,
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Autentica o usuário
    const authService = new AuthService();
    const result = await authService.loginUser(loginData);

    if (!result.success) {
      const statusCode = result.error === 'INVALID_CREDENTIALS' ? 401 : 500;
      res.status(statusCode).json(result);
      return;
    }

    res.status(200).json(result);

  } catch (error) {
    logger.error('Erro no controller de login', { 
      error: error instanceof Error ? error.message : 'Unknown error'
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
 * Controller para obter informações do usuário autenticado
 */
export const getProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    // O middleware de autenticação deve adicionar o userId ao request
    const userId = (req as any).userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Token de autenticação necessário',
        error: 'UNAUTHORIZED',
        timestamp: new Date().toISOString()
      });
      return;
    }

    const authService = new AuthService();
    const user = await authService.getUserById(userId);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'Usuário não encontrado',
        error: 'USER_NOT_FOUND',
        timestamp: new Date().toISOString()
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Perfil do usuário obtido com sucesso',
      data: user,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('Erro no controller de perfil', { 
      error: error instanceof Error ? error.message : 'Unknown error'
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
 * Controller para solicitar magic link
 */
export const requestMagicLink = async (req: Request, res: Response): Promise<void> => {
  try {
    const magicLinkData: MagicLinkRequest = req.body;

    // Validação dos dados de entrada
    const validation = validateMagicLinkData(magicLinkData);
    if (!validation.isValid) {
      res.status(400).json({
        success: false,
        message: 'Dados de entrada inválidos',
        errors: validation.errors,
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Captura dados de auditoria
    const auditData = {
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent'),
      timestamp: new Date().toISOString()
    };

    // Solicita magic link
    const authService = new AuthService();
    const result = await authService.requestMagicLink(magicLinkData, auditData);

    // Sempre retorna sucesso para não revelar se email existe ou não
    res.status(200).json(result);

  } catch (error) {
    logger.error('Erro no controller de magic link', { 
      error: error instanceof Error ? error.message : 'Unknown error'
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
 * Controller para verificar e autenticar via magic link
 */
export const verifyMagicLink = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token } = req.params;

    if (!token) {
      res.status(400).json({
        success: false,
        message: 'Token é obrigatório',
        error: 'TOKEN_REQUIRED',
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Captura dados de auditoria
    const auditData = {
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent'),
      timestamp: new Date().toISOString()
    };

    // Verifica o magic link token
    const authService = new AuthService();
    const result = await authService.verifyMagicLink(token, auditData);

    if (!result.success) {
      const statusCode = ['TOKEN_EXPIRED', 'INVALID_TOKEN', 'INVALID_TOKEN_TYPE', 'TOKEN_ALREADY_USED'].includes(result.error || '') ? 401 :
                        result.error === 'USER_NOT_FOUND' ? 404 : 500;
      res.status(statusCode).json(result);
      return;
    }

    res.status(200).json(result);

  } catch (error) {
    logger.error('Erro no controller de verificação de magic link', { 
      error: error instanceof Error ? error.message : 'Unknown error'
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
 * Controller para mudança de senha
 */
export const changePassword = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        message: 'Usuário não autenticado',
        error: 'USER_NOT_AUTHENTICATED',
        timestamp: new Date().toISOString()
      });
      return;
    }

    const passwordData: ChangePasswordRequest = req.body;

    // Validação básica dos dados
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      res.status(400).json({
        success: false,
        message: 'Senha atual e nova senha são obrigatórias',
        error: 'INVALID_INPUT',
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Validação da nova senha (mínimo 8 caracteres, com letras e números)
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(passwordData.newPassword)) {
      res.status(400).json({
        success: false,
        message: 'Nova senha deve ter pelo menos 8 caracteres, incluindo letras e números',
        error: 'INVALID_PASSWORD_FORMAT',
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Verifica se não está tentando usar a mesma senha
    if (passwordData.currentPassword === passwordData.newPassword) {
      res.status(400).json({
        success: false,
        message: 'A nova senha deve ser diferente da senha atual',
        error: 'SAME_PASSWORD',
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Altera a senha
    const authService = new AuthService();
    const result = await authService.changePassword(req.userId, passwordData);

    if (!result.success) {
      const statusCode = result.error === 'INVALID_CURRENT_PASSWORD' ? 401 :
                         result.error === 'USER_NOT_FOUND' ? 404 : 500;
      res.status(statusCode).json(result);
      return;
    }

    res.status(200).json(result);

  } catch (error) {
    logger.error('Erro no controller de mudança de senha', { 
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