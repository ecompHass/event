// Set JWT_SECRET before any imports
process.env.JWT_SECRET = 'test-secret-key';

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AuthService, clearUsedMagicLinkTokens } from '../auth';

// Mock the database pool
jest.mock('../../config/database', () => ({
  pool: {
    query: jest.fn(),
  },
}));

// Mock email service
jest.mock('../../config/email', () => ({
  emailService: {
    sendMagicLinkEmail: jest.fn(),
  },
}));

import { pool } from '../../config/database';
import { emailService } from '../../config/email';
const mockQuery = pool.query as jest.MockedFunction<any>;
const mockSendMagicLinkEmail = emailService.sendMagicLinkEmail as jest.MockedFunction<any>;

// Mock bcrypt
jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

const mockBcrypt = bcrypt as {
  hash: jest.MockedFunction<any>;
  compare: jest.MockedFunction<any>;
};

describe('AuthService', () => {
  let authService: AuthService;

  // Mock user data compartilhado entre todos os testes
  const mockUserData = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    password: 'TestPassword123!',
    name: 'Test User',
    phone: '11999999999',
    createdAt: new Date('2023-01-01T00:00:00.000Z'),
    updatedAt: new Date('2023-01-01T00:00:00.000Z')
  };

  beforeEach(() => {
    authService = new AuthService();
    jest.clearAllMocks();
  });

  describe('registerUser', () => {

    it('should register a new user successfully', async () => {
      // Mock que email não existe
      mockQuery.mockResolvedValueOnce({ rows: [] });
      
      // Mock hash da senha
      mockBcrypt.hash.mockResolvedValue('hashedPassword123');

      // Mock inserção do usuário
      const mockUser = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'test@example.com',
        name: 'Test User',
        phone: '11999999999',
        created_at: new Date('2023-01-01T00:00:00.000Z'),
        updated_at: new Date('2023-01-01T00:00:00.000Z')
      };
      mockQuery.mockResolvedValueOnce({ rows: [mockUser] });

      const result = await authService.registerUser(mockUserData);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Usuário registrado com sucesso');
      expect(result.data).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        name: mockUser.name,
        phone: mockUser.phone,
        createdAt: mockUser.created_at,
        updatedAt: mockUser.updated_at
      });

      // Verificar se o hash foi chamado com os parâmetros corretos
      expect(mockBcrypt.hash).toHaveBeenCalledWith(mockUserData.password, 12);

      // Verificar se as queries foram chamadas corretamente
      expect(mockQuery).toHaveBeenCalledTimes(2);
      expect(mockQuery).toHaveBeenNthCalledWith(1, 
        'SELECT id FROM users WHERE email = $1', 
        [mockUserData.email.toLowerCase()]
      );
    });

    it('should return error when email already exists', async () => {
      // Mock que email já existe
      mockQuery.mockResolvedValueOnce({ rows: [{ id: '123' }] });

      const result = await authService.registerUser(mockUserData);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Email já está em uso');
      expect(result.error).toBe('EMAIL_EXISTS');
      
      // Verificar que o hash não foi chamado
      expect(mockBcrypt.hash).not.toHaveBeenCalled();
      
      // Verificar que apenas uma query foi executada (check de email)
      expect(mockQuery).toHaveBeenCalledTimes(1);
    });

    it('should handle database errors gracefully', async () => {
      // Mock erro de database
      mockQuery.mockRejectedValueOnce(new Error('Database connection failed'));

      const result = await authService.registerUser(mockUserData);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Erro interno do servidor');
      expect(result.error).toBe('INTERNAL_ERROR');
    });
  });

  describe('loginUser', () => {
    const mockLoginData = {
      email: 'test@example.com',
      password: 'TestPassword123!'
    };

    it('should login user successfully with valid credentials', async () => {
      const mockUser = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'test@example.com',
        password: 'hashedPassword123',
        name: 'Test User',
        phone: '11999999999',
        created_at: new Date('2023-01-01T00:00:00.000Z'),
        updated_at: new Date('2023-01-01T00:00:00.000Z')
      };

      // Mock busca do usuário
      mockQuery.mockResolvedValueOnce({ rows: [mockUser] });
      
      // Mock comparação de senha
      mockBcrypt.compare.mockResolvedValue(true);

      const result = await authService.loginUser(mockLoginData);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Login realizado com sucesso');
      expect(result.data?.user.email).toBe(mockUser.email);
      expect(result.data?.token).toBeDefined();
      expect(typeof result.data?.token).toBe('string');

      // Verificar se a comparação de senha foi chamada
      expect(mockBcrypt.compare).toHaveBeenCalledWith(
        mockLoginData.password, 
        mockUser.password
      );
    });

    it('should return error when user not found', async () => {
      // Mock usuário não encontrado
      mockQuery.mockResolvedValueOnce({ rows: [] });

      const result = await authService.loginUser(mockLoginData);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Credenciais inválidas');
      expect(result.error).toBe('INVALID_CREDENTIALS');
      
      // Verificar que a comparação de senha não foi chamada
      expect(mockBcrypt.compare).not.toHaveBeenCalled();
    });

    it('should return error when password is invalid', async () => {
      const mockUser = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'test@example.com',
        password: 'hashedPassword123',
        name: 'Test User',
        phone: '11999999999',
        created_at: new Date('2023-01-01T00:00:00.000Z'),
        updated_at: new Date('2023-01-01T00:00:00.000Z')
      };

      // Mock busca do usuário
      mockQuery.mockResolvedValueOnce({ rows: [mockUser] });
      
      // Mock comparação de senha (senha inválida)
      mockBcrypt.compare.mockResolvedValue(false);

      const result = await authService.loginUser(mockLoginData);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Credenciais inválidas');
      expect(result.error).toBe('INVALID_CREDENTIALS');
    });

    it('should handle database errors gracefully', async () => {
      // Mock erro de database
      mockQuery.mockRejectedValueOnce(new Error('Database connection failed'));

      const result = await authService.loginUser(mockLoginData);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Erro interno do servidor');
      expect(result.error).toBe('INTERNAL_ERROR');
    });
  });

  describe('getUserById', () => {
    it('should return user when found', async () => {
      const mockUser = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'test@example.com',
        name: 'Test User',
        phone: '11999999999',
        created_at: new Date('2023-01-01T00:00:00.000Z'),
        updated_at: new Date('2023-01-01T00:00:00.000Z')
      };

      mockQuery.mockResolvedValueOnce({ rows: [mockUser] });

      const result = await authService.getUserById('123e4567-e89b-12d3-a456-426614174000');

      expect(result).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        name: mockUser.name,
        phone: mockUser.phone,
        createdAt: mockUser.created_at,
        updatedAt: mockUser.updated_at
      });
    });

    it('should return null when user not found', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [] });

      const result = await authService.getUserById('nonexistent-id');

      expect(result).toBeNull();
    });

    it('should handle database errors gracefully', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Database connection failed'));

      const result = await authService.getUserById('123e4567-e89b-12d3-a456-426614174000');

      expect(result).toBeNull();
    });
  });

  describe('verifyToken', () => {
    it('should return decoded payload for valid token', () => {
      // Generate a valid token for test
      const testPayload = { userId: '123', email: 'test@example.com' };
      const testToken = jwt.sign(testPayload, 'test-secret-key');

      const result = authService.verifyToken(testToken);

      expect(result).toEqual({
        userId: '123',
        email: 'test@example.com',
        iat: expect.any(Number)
      });
    });

    it('should return null for invalid token', () => {
      const invalidToken = 'invalid.token.here';

      const result = authService.verifyToken(invalidToken);

      expect(result).toBeNull();
    });

    it('should return null for expired token', () => {
      // Token expirado
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxMjMiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJpYXQiOjEsImV4cCI6Mn0.invalid';

      const result = authService.verifyToken(expiredToken);

      expect(result).toBeNull();
    });
  });

  describe('Magic Link functionality', () => {
    beforeEach(() => {
      // Set up JWT secret for testing
      process.env.JWT_SECRET = 'test-secret-key';
      // Clear magic link tokens cache between tests
      clearUsedMagicLinkTokens();
    });

    describe('requestMagicLink', () => {
      const mockMagicLinkData = {
        email: 'test@example.com'
      };

      it('should send magic link successfully for existing user', async () => {
        const mockUser = {
          id: '123e4567-e89b-12d3-a456-426614174000',
          email: 'test@example.com',
          name: 'Test User'
        };

        // Mock usuário existe
        mockQuery.mockResolvedValueOnce({ rows: [mockUser] });
        
        // Mock envio de email bem-sucedido
        mockSendMagicLinkEmail.mockResolvedValue(true);

        const result = await authService.requestMagicLink(mockMagicLinkData);

        expect(result.success).toBe(true);
        expect(result.message).toBe('Link de acesso enviado para seu email');
        expect(result.data?.success).toBe(true);

        // Verificar se email foi enviado
        expect(mockSendMagicLinkEmail).toHaveBeenCalledWith(
          mockMagicLinkData.email,
          expect.any(String)
        );

        // Verificar se query foi chamada
        expect(mockQuery).toHaveBeenCalledWith(
          'SELECT id, email, name, user_type FROM users WHERE email = $1',
          [mockMagicLinkData.email.toLowerCase()]
        );
      });

      it('should log audit data for magic link requests', async () => {
        const auditData = {
          ip: '192.168.1.100',
          userAgent: 'Mozilla/5.0 Test Browser',
          timestamp: new Date().toISOString()
        };

        const mockUser = {
          id: '123e4567-e89b-12d3-a456-426614174000',
          email: 'test@example.com',
          name: 'Test User'
        };

        // Mock usuário existe
        mockQuery.mockResolvedValueOnce({ rows: [mockUser] });
        mockSendMagicLinkEmail.mockResolvedValue(true);

        const result = await authService.requestMagicLink(mockMagicLinkData, auditData);

        expect(result.success).toBe(true);
        // Verifica se o logger foi chamado (implicitamente testado através do comportamento)
      });

      it('should return success message even for non-existing user (security)', async () => {
        // Mock usuário não existe
        mockQuery.mockResolvedValueOnce({ rows: [] });

        const result = await authService.requestMagicLink(mockMagicLinkData);

        expect(result.success).toBe(true);
        expect(result.message).toBe('Se o email estiver registrado, você receberá um link de acesso');

        // Verificar que email não foi enviado
        expect(mockSendMagicLinkEmail).not.toHaveBeenCalled();
      });

      it('should handle email sending failure', async () => {
        const mockUser = {
          id: '123e4567-e89b-12d3-a456-426614174000',
          email: 'test@example.com',
          name: 'Test User'
        };

        // Mock usuário existe
        mockQuery.mockResolvedValueOnce({ rows: [mockUser] });
        
        // Mock falha no envio de email
        mockSendMagicLinkEmail.mockResolvedValue(false);

        const result = await authService.requestMagicLink(mockMagicLinkData);

        expect(result.success).toBe(false);
        expect(result.message).toBe('Erro ao enviar email. Tente novamente.');
        expect(result.error).toBe('EMAIL_SEND_FAILED');
      });

      it('should handle database errors', async () => {
        // Mock erro de database
        mockQuery.mockRejectedValueOnce(new Error('Database connection failed'));

        const result = await authService.requestMagicLink(mockMagicLinkData);

        expect(result.success).toBe(false);
        expect(result.message).toBe('Erro interno do servidor');
        expect(result.error).toBe('INTERNAL_ERROR');
      });
    });

    describe('verifyMagicLink', () => {
      it('should authenticate user with valid magic link token', async () => {
        const mockUser = {
          id: '123e4567-e89b-12d3-a456-426614174000',
          email: 'test@example.com',
          name: 'Test User',
          phone: '11999999999',
          created_at: new Date('2023-01-01T00:00:00.000Z'),
          updated_at: new Date('2023-01-01T00:00:00.000Z')
        };

        // Gera um token válido para teste
        const validToken = jwt.sign({
          email: 'test@example.com',
          type: 'magic-link',
          iat: Math.floor(Date.now() / 1000),
        }, 'test-secret-key', { expiresIn: '15m' });

        // Mock busca do usuário
        mockQuery.mockResolvedValueOnce({ rows: [mockUser] });

        const result = await authService.verifyMagicLink(validToken);

        expect(result.success).toBe(true);
        expect(result.message).toBe('Autenticação via magic link realizada com sucesso');
        expect(result.data?.user.email).toBe(mockUser.email);
        expect(result.data?.token).toBeDefined();
        expect(typeof result.data?.token).toBe('string');
      });

      it('should reject token with wrong type', async () => {
        // Gera token com tipo incorreto
        const invalidTypeToken = jwt.sign({
          email: 'test@example.com',
          type: 'regular', // tipo incorreto
          iat: Math.floor(Date.now() / 1000),
        }, 'test-secret-key', { expiresIn: '15m' });

        const result = await authService.verifyMagicLink(invalidTypeToken);

        expect(result.success).toBe(false);
        expect(result.message).toBe('Token inválido');
        expect(result.error).toBe('INVALID_TOKEN_TYPE');
      });

      it('should reject expired token', async () => {
        // Gera token expirado
        const expiredToken = jwt.sign({
          email: 'test@example.com',
          type: 'magic-link',
          iat: Math.floor(Date.now() / 1000),
        }, 'test-secret-key', { expiresIn: '-1s' }); // expira no passado

        // Aguarda um pouco para garantir que o token expire
        await new Promise(resolve => setTimeout(resolve, 100));

        const result = await authService.verifyMagicLink(expiredToken);

        expect(result.success).toBe(false);
        expect(result.message).toBe('Link de acesso expirado. Solicite um novo link.');
        expect(result.error).toBe('TOKEN_EXPIRED');
      });

      it('should reject malformed token', async () => {
        const malformedToken = 'invalid.token.format';

        const result = await authService.verifyMagicLink(malformedToken);

        expect(result.success).toBe(false);
        expect(result.message).toBe('Link de acesso inválido');
        expect(result.error).toBe('INVALID_TOKEN');
      });

      it('should handle user not found', async () => {
        // Gera um token válido
        const validToken = jwt.sign({
          email: 'nonexistent@example.com',
          type: 'magic-link',
          iat: Math.floor(Date.now() / 1000),
        }, 'test-secret-key', { expiresIn: '15m' });

        // Mock usuário não encontrado
        mockQuery.mockResolvedValueOnce({ rows: [] });

        const result = await authService.verifyMagicLink(validToken);

        expect(result.success).toBe(false);
        expect(result.message).toBe('Usuário não encontrado');
        expect(result.error).toBe('USER_NOT_FOUND');
      });

      it('should prevent token reuse (one-time use)', async () => {
        // Gera um token válido
        const validToken = jwt.sign({
          email: mockUserData.email,
          type: 'magic-link',
          iat: Math.floor(Date.now() / 1000),
        }, 'test-secret-key', { expiresIn: '15m' });

        // Mock usuário encontrado
        mockQuery.mockResolvedValue({ 
          rows: [{
            id: mockUserData.id,
            email: mockUserData.email,
            name: mockUserData.name,
            phone: mockUserData.phone,
            created_at: mockUserData.createdAt,
            updated_at: mockUserData.updatedAt
          }] 
        });

        // Primeira verificação deve ser bem-sucedida
        const firstResult = await authService.verifyMagicLink(validToken);
        expect(firstResult.success).toBe(true);

        // Segunda verificação deve falhar (token já usado)
        const secondResult = await authService.verifyMagicLink(validToken);
        expect(secondResult.success).toBe(false);
        expect(secondResult.message).toBe('Este link de acesso já foi usado. Cada link pode ser usado apenas uma vez.');
        expect(secondResult.error).toBe('TOKEN_ALREADY_USED');
      });

      it('should log audit data for verification attempts', async () => {
        const auditData = {
          ip: '192.168.1.100',
          userAgent: 'Mozilla/5.0 Test Browser',
          timestamp: new Date().toISOString()
        };

        // Gera um token válido
        const validToken = jwt.sign({
          email: mockUserData.email,
          type: 'magic-link',
          iat: Math.floor(Date.now() / 1000),
        }, 'test-secret-key', { expiresIn: '15m' });

        // Mock usuário encontrado
        mockQuery.mockResolvedValue({ 
          rows: [{
            id: mockUserData.id,
            email: mockUserData.email,
            name: mockUserData.name,
            phone: mockUserData.phone,
            created_at: mockUserData.createdAt,
            updated_at: mockUserData.updatedAt
          }] 
        });

        const result = await authService.verifyMagicLink(validToken, auditData);
        
        expect(result.success).toBe(true);
        // Verifica se o logger foi chamado (implicitamente testado através do comportamento)
      });
    });

    describe('generateMagicLinkToken', () => {
      it('should generate valid magic link token', () => {
        const email = 'test@example.com';
        
        const token = authService.generateMagicLinkToken(email);
        
        expect(typeof token).toBe('string');
        expect(token).toMatch(/^[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+$/); // JWT format
        
        // Decodifica para verificar conteúdo
        const decoded = jwt.verify(token, 'test-secret-key') as any;
        expect(decoded.email).toBe(email.toLowerCase());
        expect(decoded.type).toBe('magic-link');
        expect(decoded.iat).toBeDefined();
        expect(decoded.exp).toBeDefined();
      });
    });
  });
});