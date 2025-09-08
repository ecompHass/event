import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { Pool } from 'pg';
import { User, CreateUserRequest, LoginRequest, LoginResponse, ApiResponse, MagicLinkRequest, MagicLinkResponse, UserType, ChangePasswordRequest } from '@event-platform/shared-types';
import { pool } from '../config/database';
import { logger } from '../config/logger';
import { emailService } from '../config/email';

// Interface para dados de auditoria de magic link
interface MagicLinkAuditData {
  ip?: string;
  userAgent?: string;
  timestamp: string;
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key';
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || '24h') as string;
const SALT_ROUNDS = 12;

// Cache em memória para tokens de magic link utilizados
// Em produção, usar Redis ou tabela no banco
const usedMagicLinkTokens = new Set<string>();

// Função para limpar o cache (usado principalmente em testes)
export const clearUsedMagicLinkTokens = () => {
  usedMagicLinkTokens.clear();
};

// Limpeza automática de tokens expirados do cache (executado a cada 15 minutos)
const cleanupInterval = setInterval(() => {
  usedMagicLinkTokens.clear(); // Limpa todos os tokens, já que têm expiração de 15min
}, 15 * 60 * 1000);

// Permite que o processo termine mesmo com o timer ativo
cleanupInterval.unref();

export class AuthService {
  private pool: Pool;

  constructor() {
    this.pool = pool;
  }

  /**
   * Registra um novo usuário no sistema
   */
  async registerUser(userData: CreateUserRequest): Promise<ApiResponse<Omit<User, 'password'>>> {
    const { email, password, name, phone, userType = UserType.USUARIO } = userData;

    try {
      // Verifica se o email já existe
      const existingUser = await this.pool.query(
        'SELECT id FROM users WHERE email = $1',
        [email.toLowerCase()]
      );

      if (existingUser.rows.length > 0) {
        return {
          success: false,
          message: 'Email já está em uso',
          error: 'EMAIL_EXISTS',
          timestamp: new Date().toISOString()
        };
      }

      // Hash da senha
      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

      // Insere o novo usuário
      const query = `
        INSERT INTO users (email, password, name, phone, user_type, force_password_change, password_changed_at, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
        RETURNING id, email, name, phone, user_type, force_password_change, password_changed_at, created_at, updated_at
      `;
      
      // Novos usuários não precisam forçar mudança de senha (apenas para senhas padrão)
      const forcePasswordChange = false;
      const passwordChangedAt = new Date(); // Marca como senha já alterada para usuários normais
      
      const values = [email.toLowerCase(), hashedPassword, name, phone || null, userType, forcePasswordChange, passwordChangedAt];
      const result = await this.pool.query(query, values);

      const user = result.rows[0];

      logger.info('Usuário registrado com sucesso', { 
        userId: user.id, 
        email: user.email 
      });

      return {
        success: true,
        message: 'Usuário registrado com sucesso',
        data: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          userType: user.user_type,
          forcePasswordChange: user.force_password_change,
          passwordChangedAt: user.password_changed_at,
          createdAt: user.created_at,
          updatedAt: user.updated_at
        },
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Erro ao registrar usuário', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        email 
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
   * Autentica um usuário e retorna um token JWT
   */
  async loginUser(loginData: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    const { email, password } = loginData;

    try {
      // Busca o usuário pelo email
      const query = `
        SELECT id, email, password, name, phone, user_type, force_password_change, password_changed_at, created_at, updated_at
        FROM users 
        WHERE email = $1
      `;
      
      const result = await this.pool.query(query, [email.toLowerCase()]);

      if (result.rows.length === 0) {
        return {
          success: false,
          message: 'Credenciais inválidas',
          error: 'INVALID_CREDENTIALS',
          timestamp: new Date().toISOString()
        };
      }

      const user = result.rows[0];

      // Verifica a senha
      const isPasswordValid = await bcrypt.compare(password, user.password);
      
      if (!isPasswordValid) {
        return {
          success: false,
          message: 'Credenciais inválidas',
          error: 'INVALID_CREDENTIALS',
          timestamp: new Date().toISOString()
        };
      }

      // Gera o token JWT
      const payload = { 
        userId: user.id, 
        email: user.email 
      };
      const token = jwt.sign(payload, JWT_SECRET, { 
        expiresIn: JWT_EXPIRES_IN 
      } as SignOptions);

      logger.info('Usuário autenticado com sucesso', { 
        userId: user.id, 
        email: user.email 
      });

      return {
        success: true,
        message: 'Login realizado com sucesso',
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            phone: user.phone,
            userType: user.user_type,
            forcePasswordChange: user.force_password_change,
            passwordChangedAt: user.password_changed_at,
            createdAt: user.created_at,
            updatedAt: user.updated_at
          },
          token,
          forcePasswordChange: user.force_password_change
        },
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Erro ao autenticar usuário', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        email 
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
   * Verifica se um token JWT é válido
   */
  verifyToken(token: string): { userId: string; email: string } | null {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; email: string };
      return decoded;
    } catch (error) {
      logger.warn('Token inválido', { error: error instanceof Error ? error.message : 'Unknown error' });
      return null;
    }
  }

  /**
   * Busca um usuário pelo ID
   */
  async getUserById(userId: string): Promise<User | null> {
    try {
      const query = `
        SELECT id, email, name, phone, user_type, force_password_change, password_changed_at, created_at, updated_at
        FROM users 
        WHERE id = $1
      `;
      
      const result = await this.pool.query(query, [userId]);

      if (result.rows.length === 0) {
        return null;
      }

      const user = result.rows[0];
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        userType: user.user_type,
        forcePasswordChange: user.force_password_change,
        passwordChangedAt: user.password_changed_at,
        createdAt: user.created_at,
        updatedAt: user.updated_at
      };

    } catch (error) {
      logger.error('Erro ao buscar usuário', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        userId 
      });
      return null;
    }
  }

  /**
   * Gera um magic link token temporário (15 minutos)
   */
  generateMagicLinkToken(email: string): string {
    const payload = {
      email: email.toLowerCase(),
      type: 'magic-link',
      iat: Math.floor(Date.now() / 1000),
    };

    return jwt.sign(payload, JWT_SECRET, {
      expiresIn: '15m',
    } as SignOptions);
  }

  /**
   * Solicita um magic link por email
   */
  async requestMagicLink(magicLinkData: MagicLinkRequest, auditData?: MagicLinkAuditData): Promise<ApiResponse<MagicLinkResponse>> {
    const { email } = magicLinkData;

    try {
      // Verifica se o usuário existe
      const existingUser = await this.pool.query(
        'SELECT id, email, name, user_type FROM users WHERE email = $1',
        [email.toLowerCase()]
      );

      if (existingUser.rows.length === 0) {
        // Log de tentativa para email não existente (auditoria de segurança)
        logger.warn('Tentativa de magic link para email não registrado', {
          email,
          ip: auditData?.ip,
          userAgent: auditData?.userAgent,
          timestamp: auditData?.timestamp || new Date().toISOString(),
          result: 'EMAIL_NOT_FOUND'
        });

        // Por segurança, não revelamos se o email existe ou não
        return {
          success: true,
          message: 'Se o email estiver registrado, você receberá um link de acesso',
          data: { success: true, message: 'Magic link enviado' },
          timestamp: new Date().toISOString()
        };
      }

      const user = existingUser.rows[0];

      // Gera token temporário
      const token = this.generateMagicLinkToken(email);

      // Envia email com magic link
      const emailSent = await emailService.sendMagicLinkEmail(email, token);

      if (!emailSent) {
        logger.error('Falha ao enviar magic link email', { 
          email,
          userId: user.id,
          ip: auditData?.ip,
          userAgent: auditData?.userAgent,
          timestamp: auditData?.timestamp || new Date().toISOString(),
          result: 'EMAIL_SEND_FAILED'
        });
        return {
          success: false,
          message: 'Erro ao enviar email. Tente novamente.',
          error: 'EMAIL_SEND_FAILED',
          timestamp: new Date().toISOString()
        };
      }

      logger.info('Magic link enviado com sucesso', {
        email,
        userId: user.id,
        ip: auditData?.ip,
        userAgent: auditData?.userAgent,
        timestamp: auditData?.timestamp || new Date().toISOString(),
        result: 'SUCCESS'
      });

      return {
        success: true,
        message: 'Link de acesso enviado para seu email',
        data: { success: true, message: 'Magic link enviado' },
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Erro ao processar magic link', {
        error: error instanceof Error ? error.message : 'Unknown error',
        email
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
   * Verifica e autentica um magic link token
   */
  async verifyMagicLink(token: string, auditData?: MagicLinkAuditData): Promise<ApiResponse<LoginResponse>> {
    try {
      // Verifica se o token já foi usado (one-time use)
      if (usedMagicLinkTokens.has(token)) {
        logger.warn('Tentativa de reutilização de magic link token', {
          tokenHash: token.substring(0, 10) + '...',
          ip: auditData?.ip,
          userAgent: auditData?.userAgent,
          timestamp: auditData?.timestamp || new Date().toISOString(),
          result: 'TOKEN_ALREADY_USED'
        });
        return {
          success: false,
          message: 'Este link de acesso já foi usado. Cada link pode ser usado apenas uma vez.',
          error: 'TOKEN_ALREADY_USED',
          timestamp: new Date().toISOString()
        };
      }

      // Verifica o token
      const decoded = jwt.verify(token, JWT_SECRET) as {
        email: string;
        type: string;
        iat: number;
        exp: number;
      };

      // Verifica se é um token de magic link
      if (decoded.type !== 'magic-link') {
        logger.warn('Token com tipo inválido para magic link', {
          tokenType: decoded.type,
          email: decoded.email,
          ip: auditData?.ip,
          userAgent: auditData?.userAgent,
          timestamp: auditData?.timestamp || new Date().toISOString(),
          result: 'INVALID_TOKEN_TYPE'
        });
        return {
          success: false,
          message: 'Token inválido',
          error: 'INVALID_TOKEN_TYPE',
          timestamp: new Date().toISOString()
        };
      }

      const email = decoded.email;

      // Busca o usuário
      const query = `
        SELECT id, email, name, phone, user_type, created_at, updated_at
        FROM users 
        WHERE email = $1
      `;
      
      const result = await this.pool.query(query, [email]);

      if (result.rows.length === 0) {
        logger.warn('Magic link token para usuário não encontrado', {
          email,
          tokenHash: token.substring(0, 10) + '...',
          ip: auditData?.ip,
          userAgent: auditData?.userAgent,
          timestamp: auditData?.timestamp || new Date().toISOString(),
          result: 'USER_NOT_FOUND'
        });
        return {
          success: false,
          message: 'Usuário não encontrado',
          error: 'USER_NOT_FOUND',
          timestamp: new Date().toISOString()
        };
      }

      const user = result.rows[0];

      // Marca o token como usado ANTES de gerar a resposta (one-time use)
      usedMagicLinkTokens.add(token);

      // Gera um token JWT regular para o usuário
      const payload = { 
        userId: user.id, 
        email: user.email 
      };
      const authToken = jwt.sign(payload, JWT_SECRET, { 
        expiresIn: JWT_EXPIRES_IN 
      } as SignOptions);

      logger.info('Magic link verificado com sucesso', {
        userId: user.id,
        email: user.email,
        tokenHash: token.substring(0, 10) + '...',
        ip: auditData?.ip,
        userAgent: auditData?.userAgent,
        timestamp: auditData?.timestamp || new Date().toISOString(),
        result: 'SUCCESS'
      });

      return {
        success: true,
        message: 'Autenticação via magic link realizada com sucesso',
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            phone: user.phone,
            userType: user.user_type,
            createdAt: user.created_at,
            updatedAt: user.updated_at,
            forcePasswordChange: user.force_password_change || false,
            passwordChangedAt: user.password_changed_at
          },
          token: authToken
        },
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        logger.warn('Magic link token expirado', {
          tokenHash: token.substring(0, 10) + '...',
          ip: auditData?.ip,
          userAgent: auditData?.userAgent,
          timestamp: auditData?.timestamp || new Date().toISOString(),
          result: 'TOKEN_EXPIRED'
        });
        return {
          success: false,
          message: 'Link de acesso expirado. Solicite um novo link.',
          error: 'TOKEN_EXPIRED',
          timestamp: new Date().toISOString()
        };
      }

      if (error instanceof jwt.JsonWebTokenError) {
        logger.warn('Magic link token inválido', {
          tokenHash: token.substring(0, 10) + '...',
          ip: auditData?.ip,
          userAgent: auditData?.userAgent,
          timestamp: auditData?.timestamp || new Date().toISOString(),
          result: 'INVALID_TOKEN',
          errorDetail: error.message
        });
        return {
          success: false,
          message: 'Link de acesso inválido',
          error: 'INVALID_TOKEN',
          timestamp: new Date().toISOString()
        };
      }

      logger.error('Erro interno ao verificar magic link', {
        error: error instanceof Error ? error.message : 'Unknown error',
        tokenHash: token.substring(0, 10) + '...',
        ip: auditData?.ip,
        userAgent: auditData?.userAgent,
        timestamp: auditData?.timestamp || new Date().toISOString(),
        result: 'INTERNAL_ERROR'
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
   * Altera a senha do usuário e remove flag de mudança obrigatória
   */
  async changePassword(userId: string, changePasswordData: ChangePasswordRequest): Promise<ApiResponse<any>> {
    const { currentPassword, newPassword } = changePasswordData;

    try {
      // Busca o usuário pelo ID incluindo a senha atual
      const query = `
        SELECT id, email, password, name, user_type, force_password_change
        FROM users 
        WHERE id = $1
      `;
      
      const result = await this.pool.query(query, [userId]);

      if (result.rows.length === 0) {
        return {
          success: false,
          message: 'Usuário não encontrado',
          error: 'USER_NOT_FOUND',
          timestamp: new Date().toISOString()
        };
      }

      const user = result.rows[0];

      // Verifica a senha atual
      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      
      if (!isCurrentPasswordValid) {
        logger.warn('Tentativa de mudança de senha com senha atual inválida', {
          userId,
          email: user.email
        });

        return {
          success: false,
          message: 'Senha atual incorreta',
          error: 'INVALID_CURRENT_PASSWORD',
          timestamp: new Date().toISOString()
        };
      }

      // Hash da nova senha
      const hashedNewPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

      // Atualiza a senha e remove flag de mudança obrigatória
      const updateQuery = `
        UPDATE users 
        SET password = $1, 
            force_password_change = false, 
            password_changed_at = NOW(), 
            updated_at = NOW()
        WHERE id = $2
        RETURNING id, email, name, user_type
      `;
      
      const updateResult = await this.pool.query(updateQuery, [hashedNewPassword, userId]);
      const updatedUser = updateResult.rows[0];

      logger.info('Senha alterada com sucesso', { 
        userId: updatedUser.id, 
        email: updatedUser.email,
        wasForcePasswordChange: user.force_password_change
      });

      return {
        success: true,
        message: 'Senha alterada com sucesso',
        data: {
          id: updatedUser.id,
          email: updatedUser.email,
          name: updatedUser.name,
          userType: updatedUser.user_type
        },
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      logger.error('Erro ao alterar senha', { 
        error: error instanceof Error ? error.message : 'Unknown error',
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
}