import request from 'supertest';
import express from 'express';
import { register, login, getProfile } from '../auth';

// Create the mock instance that will be reused
const mockAuthService = {
  registerUser: jest.fn(),
  loginUser: jest.fn(),
  getUserById: jest.fn(),
  verifyToken: jest.fn(),
  generateMagicLinkToken: jest.fn(),
  requestMagicLink: jest.fn(),
  verifyMagicLink: jest.fn(),
};

// Mock the AuthService to always return the same instance
jest.mock('../../services/auth', () => ({
  AuthService: jest.fn().mockImplementation(() => mockAuthService)
}));

const app = express();
app.use(express.json());

// Middleware para simular autenticação nos testes
app.use('/profile', (req, _res, next) => {
  const userId = req.get('userId');
  if (userId) {
    (req as any).userId = userId;
  }
  next();
});

// Setup routes for testing
app.post('/register', register);
app.post('/login', login);
app.get('/profile', getProfile);

describe('Auth Controllers', () => {
  beforeEach(() => {
    // Clear all mock calls but keep the implementation
    jest.clearAllMocks();
  });

  describe('POST /register', () => {
    const validUserData = {
      email: 'test@example.com',
      password: 'TestPassword123!',
      name: 'Test User',
      phone: '11999999999'
    };

    it('should register user successfully with valid data', async () => {
      const mockResponse = {
        success: true,
        message: 'Usuário registrado com sucesso',
        data: {
          id: '123e4567-e89b-12d3-a456-426614174000',
          email: 'test@example.com',
          name: 'Test User',
          phone: '11999999999',
          createdAt: new Date('2023-01-01'),
          updatedAt: new Date('2023-01-01')
        },
        timestamp: '2023-01-01T00:00:00.000Z'
      };

      mockAuthService.registerUser.mockResolvedValue(mockResponse);

      const response = await request(app)
        .post('/register')
        .send(validUserData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Usuário registrado com sucesso');
      expect(response.body.data.email).toBe(validUserData.email);
      expect(mockAuthService.registerUser).toHaveBeenCalledWith(validUserData);
    });

    it('should return 400 for invalid email format', async () => {
      const invalidData = {
        ...validUserData,
        email: 'invalid-email'
      };

      const response = await request(app)
        .post('/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Dados de entrada inválidos');
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'email',
            message: 'Email deve ter um formato válido'
          })
        ])
      );
      expect(mockAuthService.registerUser).not.toHaveBeenCalled();
    });

    it('should return 400 for weak password', async () => {
      const invalidData = {
        ...validUserData,
        password: '123'
      };

      const response = await request(app)
        .post('/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Dados de entrada inválidos');
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'password',
            message: expect.stringContaining('Senha deve ter pelo menos 8 caracteres')
          })
        ])
      );
      expect(mockAuthService.registerUser).not.toHaveBeenCalled();
    });

    it('should return 400 for missing required fields', async () => {
      const invalidData = {
        email: 'test@example.com'
        // missing password and name
      };

      const response = await request(app)
        .post('/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Dados de entrada inválidos');
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'password',
            message: 'Senha é obrigatória'
          }),
          expect.objectContaining({
            field: 'name',
            message: 'Nome é obrigatório'
          })
        ])
      );
      expect(mockAuthService.registerUser).not.toHaveBeenCalled();
    });

    it('should return 409 when email already exists', async () => {
      const mockResponse = {
        success: false,
        message: 'Email já está em uso',
        error: 'EMAIL_EXISTS',
        timestamp: '2023-01-01T00:00:00.000Z'
      };

      mockAuthService.registerUser.mockResolvedValue(mockResponse);

      const response = await request(app)
        .post('/register')
        .send(validUserData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Email já está em uso');
      expect(response.body.error).toBe('EMAIL_EXISTS');
    });

    it('should return 500 for internal server errors', async () => {
      const mockResponse = {
        success: false,
        message: 'Erro interno do servidor',
        error: 'INTERNAL_ERROR',
        timestamp: '2023-01-01T00:00:00.000Z'
      };

      mockAuthService.registerUser.mockResolvedValue(mockResponse);

      const response = await request(app)
        .post('/register')
        .send(validUserData)
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Erro interno do servidor');
    });
  });

  describe('POST /login', () => {
    const validLoginData = {
      email: 'test@example.com',
      password: 'TestPassword123!'
    };

    it('should login user successfully with valid credentials', async () => {
      const mockResponse = {
        success: true,
        message: 'Login realizado com sucesso',
        data: {
          user: {
            id: '123e4567-e89b-12d3-a456-426614174000',
            email: 'test@example.com',
            name: 'Test User',
            phone: '11999999999',
            createdAt: new Date('2023-01-01'),
            updatedAt: new Date('2023-01-01')
          },
          token: 'jwt-token-here'
        },
        timestamp: '2023-01-01T00:00:00.000Z'
      };

      mockAuthService.loginUser.mockResolvedValue(mockResponse);

      const response = await request(app)
        .post('/login')
        .send(validLoginData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Login realizado com sucesso');
      expect(response.body.data.user.email).toBe(validLoginData.email);
      expect(response.body.data.token).toBeDefined();
      expect(mockAuthService.loginUser).toHaveBeenCalledWith(validLoginData);
    });

    it('should return 400 for invalid email format', async () => {
      const invalidData = {
        email: 'invalid-email',
        password: 'TestPassword123!'
      };

      const response = await request(app)
        .post('/login')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Dados de entrada inválidos');
      expect(mockAuthService.loginUser).not.toHaveBeenCalled();
    });

    it('should return 400 for missing password', async () => {
      const invalidData = {
        email: 'test@example.com'
        // missing password
      };

      const response = await request(app)
        .post('/login')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Dados de entrada inválidos');
      expect(mockAuthService.loginUser).not.toHaveBeenCalled();
    });

    it('should return 401 for invalid credentials', async () => {
      const mockResponse = {
        success: false,
        message: 'Credenciais inválidas',
        error: 'INVALID_CREDENTIALS',
        timestamp: '2023-01-01T00:00:00.000Z'
      };

      mockAuthService.loginUser.mockResolvedValue(mockResponse);

      const response = await request(app)
        .post('/login')
        .send(validLoginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Credenciais inválidas');
    });

    it('should return 500 for internal server errors', async () => {
      const mockResponse = {
        success: false,
        message: 'Erro interno do servidor',
        error: 'INTERNAL_ERROR',
        timestamp: '2023-01-01T00:00:00.000Z'
      };

      mockAuthService.loginUser.mockResolvedValue(mockResponse);

      const response = await request(app)
        .post('/login')
        .send(validLoginData)
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Erro interno do servidor');
    });
  });

  describe('GET /profile', () => {
    it('should return user profile when authenticated', async () => {
      const mockUser = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'test@example.com',
        name: 'Test User',
        phone: '11999999999',
        createdAt: new Date('2023-01-01'),
        updatedAt: new Date('2023-01-01')
      };

      mockAuthService.getUserById.mockResolvedValue(mockUser);

      // Simulate authenticated request by adding userId to request
      const response = await request(app)
        .get('/profile')
        .set('userId', '123e4567-e89b-12d3-a456-426614174000') // Simulate middleware
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Perfil do usuário obtido com sucesso');
      expect(response.body.data.email).toBe(mockUser.email);
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .get('/profile')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Token de autenticação necessário');
      expect(mockAuthService.getUserById).not.toHaveBeenCalled();
    });

    it('should return 404 when user not found', async () => {
      mockAuthService.getUserById.mockResolvedValue(null);

      const response = await request(app)
        .get('/profile')
        .set('userId', 'nonexistent-id')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Usuário não encontrado');
    });
  });
});