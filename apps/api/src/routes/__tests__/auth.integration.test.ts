import request from 'supertest';
import app from '../../index';
import { pool } from '../../config/database';

// Para testes de integração, vamos mockar apenas algumas partes críticas
// mas usar o banco de dados real (ou um banco de teste)

describe('Auth Routes Integration Tests', () => {
  let testUserId: string;

  beforeAll(async () => {
    // Setup: Aguardar que a aplicação inicialize
    await new Promise(resolve => setTimeout(resolve, 1000));
  });

  afterAll(async () => {
    // Cleanup: Remover usuários de teste
    if (testUserId) {
      try {
        await pool.query('DELETE FROM users WHERE id = $1', [testUserId]);
      } catch (error) {
        console.warn('Cleanup failed:', error);
      }
    }
  });

  describe('POST /api/auth/register', () => {
    const validUserData = {
      email: `test-${Date.now()}@integration-test.com`,
      password: 'IntegrationTest123!',
      name: 'Integration Test User',
      phone: '11987654321'
    };

    it('should register a new user successfully', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send(validUserData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Usuário registrado com sucesso');
      expect(response.body.data).toMatchObject({
        email: validUserData.email,
        name: validUserData.name,
        phone: validUserData.phone
      });
      expect(response.body.data.id).toBeDefined();
      expect(response.body.data.createdAt).toBeDefined();
      expect(response.body.data.updatedAt).toBeDefined();

      // Salvar o ID para limpeza posterior
      testUserId = response.body.data.id;
    });

    it('should reject duplicate email registration', async () => {
      // Tentar registrar com o mesmo email
      const response = await request(app)
        .post('/api/auth/register')
        .send(validUserData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Email já está em uso');
      expect(response.body.error).toBe('EMAIL_EXISTS');
    });

    it('should reject invalid email format', async () => {
      const invalidData = {
        ...validUserData,
        email: 'invalid-email-format'
      };

      const response = await request(app)
        .post('/api/auth/register')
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
    });

    it('should reject weak password', async () => {
      const invalidData = {
        ...validUserData,
        email: `weak-password-${Date.now()}@test.com`,
        password: 'weak'
      };

      const response = await request(app)
        .post('/api/auth/register')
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
    });

    it('should reject missing required fields', async () => {
      const invalidData = {
        email: `missing-fields-${Date.now()}@test.com`
        // missing password and name
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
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
    });
  });

  describe('POST /api/auth/login', () => {
    const loginData = {
      email: `test-${Date.now()}@integration-test.com`,
      password: 'LoginTest123!'
    };

    beforeAll(async () => {
      // Primeiro, registrar um usuário para testar o login
      await request(app)
        .post('/api/auth/register')
        .send({
          ...loginData,
          name: 'Login Test User',
          phone: '11123456789'
        });
    });

    it('should login successfully with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Login realizado com sucesso');
      expect(response.body.data.user).toMatchObject({
        email: loginData.email,
        name: 'Login Test User',
        phone: '11123456789'
      });
      expect(response.body.data.user.id).toBeDefined();
      expect(response.body.data.token).toBeDefined();
      expect(typeof response.body.data.token).toBe('string');
    });

    it('should reject login with invalid email', async () => {
      const invalidData = {
        email: 'nonexistent@test.com',
        password: loginData.password
      };

      const response = await request(app)
        .post('/api/auth/login')
        .send(invalidData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Credenciais inválidas');
      expect(response.body.error).toBe('INVALID_CREDENTIALS');
    });

    it('should reject login with invalid password', async () => {
      const invalidData = {
        email: loginData.email,
        password: 'WrongPassword123!'
      };

      const response = await request(app)
        .post('/api/auth/login')
        .send(invalidData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Credenciais inválidas');
      expect(response.body.error).toBe('INVALID_CREDENTIALS');
    });

    it('should reject invalid email format in login', async () => {
      const invalidData = {
        email: 'invalid-email-format',
        password: loginData.password
      };

      const response = await request(app)
        .post('/api/auth/login')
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
    });

    it('should reject missing credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'email',
            message: 'Email é obrigatório'
          }),
          expect.objectContaining({
            field: 'password',
            message: 'Senha é obrigatória'
          })
        ])
      );
    });
  });

  describe('GET /api/auth/profile', () => {
    let authToken: string;
    const profileTestUser = {
      email: `profile-test-${Date.now()}@integration-test.com`,
      password: 'ProfileTest123!',
      name: 'Profile Test User',
      phone: '11555666777'
    };

    beforeAll(async () => {
      // Registrar usuário de teste
      await request(app)
        .post('/api/auth/register')
        .send(profileTestUser);

      // Fazer login para obter token
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: profileTestUser.email,
          password: profileTestUser.password
        });

      authToken = loginResponse.body.data.token;
    });

    it('should return user profile with valid token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Perfil do usuário obtido com sucesso');
      expect(response.body.data).toMatchObject({
        email: profileTestUser.email,
        name: profileTestUser.name,
        phone: profileTestUser.phone
      });
      expect(response.body.data.id).toBeDefined();
    });

    it('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Token de autenticação necessário');
      expect(response.body.error).toBe('MISSING_TOKEN');
    });

    it('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', 'Bearer invalid-token-here')
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Token de autenticação inválido ou expirado');
      expect(response.body.error).toBe('INVALID_TOKEN');
    });

    it('should reject request with malformed authorization header', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', 'InvalidFormat token-here')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Token de autenticação necessário');
    });
  });

  describe('Full authentication flow', () => {
    it('should complete full registration -> login -> profile flow', async () => {
      const fullFlowUser = {
        email: `full-flow-${Date.now()}@integration-test.com`,
        password: 'FullFlow123!',
        name: 'Full Flow User',
        phone: '11888999000'
      };

      // Step 1: Register
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(fullFlowUser)
        .expect(201);

      expect(registerResponse.body.success).toBe(true);
      const userId = registerResponse.body.data.id;

      // Step 2: Login
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: fullFlowUser.email,
          password: fullFlowUser.password
        })
        .expect(200);

      expect(loginResponse.body.success).toBe(true);
      const token = loginResponse.body.data.token;

      // Step 3: Access Profile
      const profileResponse = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(profileResponse.body.success).toBe(true);
      expect(profileResponse.body.data.id).toBe(userId);
      expect(profileResponse.body.data.email).toBe(fullFlowUser.email);

      // Cleanup: Remove test user
      await pool.query('DELETE FROM users WHERE id = $1', [userId]);
    });
  });
});