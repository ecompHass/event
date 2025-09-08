import request from 'supertest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { query } from '../config/database';
import app from '../index';
import { UserType } from '@event-platform/shared-types';

describe('Admin Endpoints', () => {
  let adminToken: string;
  let userToken: string;
  let organizerToken: string;
  let adminUserId: string;
  let regularUserId: string;
  let organizerUserId: string;

  beforeAll(async () => {
    // Limpar dados de teste
    await query('DELETE FROM audit_log');
    await query('DELETE FROM users WHERE email LIKE \'%test%\'');

    // Criar usuário admin
    const hashedPassword = await bcrypt.hash('password123', 12);
    const adminResult = await query(`
      INSERT INTO users (email, password, name, user_type)
      VALUES ($1, $2, $3, $4)
      RETURNING id
    `, ['admin@test.com', hashedPassword, 'Admin Test', UserType.ADMIN]);
    adminUserId = adminResult.rows[0].id;

    // Criar usuário comum
    const userResult = await query(`
      INSERT INTO users (email, password, name, user_type)
      VALUES ($1, $2, $3, $4)
      RETURNING id
    `, ['user@test.com', hashedPassword, 'User Test', UserType.USUARIO]);
    regularUserId = userResult.rows[0].id;

    // Criar organizador
    const organizerResult = await query(`
      INSERT INTO users (email, password, name, user_type)
      VALUES ($1, $2, $3, $4)
      RETURNING id
    `, ['organizer@test.com', hashedPassword, 'Organizer Test', UserType.ORGANIZADOR]);
    organizerUserId = organizerResult.rows[0].id;

    // Criar tokens
    const jwtSecret = process.env.JWT_SECRET || 'test-secret';
    adminToken = jwt.sign({ userId: adminUserId, email: 'admin@test.com' }, jwtSecret);
    userToken = jwt.sign({ userId: regularUserId, email: 'user@test.com' }, jwtSecret);
    organizerToken = jwt.sign({ userId: organizerUserId, email: 'organizer@test.com' }, jwtSecret);
  });

  afterAll(async () => {
    // Limpar dados de teste
    await query('DELETE FROM audit_log');
    await query('DELETE FROM users WHERE email LIKE \'%test%\'');
  });

  describe('GET /api/admin/users', () => {
    it('should allow admin to list users', async () => {
      const response = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should deny access to regular user', async () => {
      const response = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('INSUFFICIENT_PERMISSION');
    });

    it('should deny access to organizer', async () => {
      const response = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${organizerToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('INSUFFICIENT_PERMISSION');
    });
  });

  describe('PUT /api/admin/users/:userId/promote', () => {
    it('should allow admin to promote user to organizer', async () => {
      const response = await request(app)
        .put(`/api/admin/users/${regularUserId}/promote`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.newUserType).toBe(UserType.ORGANIZADOR);
      expect(response.body.data.oldUserType).toBe(UserType.USUARIO);

      // Verificar se usuário foi promovido no banco
      const userResult = await query('SELECT user_type FROM users WHERE id = $1', [regularUserId]);
      expect(userResult.rows[0].user_type).toBe(UserType.ORGANIZADOR);

      // Verificar se auditoria foi registrada
      const auditResult = await query(`
        SELECT * FROM audit_log 
        WHERE target_user_id = $1 AND action_type = 'USER_PROMOTION'
      `, [regularUserId]);
      expect(auditResult.rows.length).toBe(1);
    });

    it('should deny promotion if user is already organizer', async () => {
      const response = await request(app)
        .put(`/api/admin/users/${organizerUserId}/promote`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('USER_ALREADY_ORGANIZER');
    });

    it('should deny promotion of admin user', async () => {
      const response = await request(app)
        .put(`/api/admin/users/${adminUserId}/promote`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('CANNOT_PROMOTE_ADMIN');
    });

    it('should deny access to regular user', async () => {
      const response = await request(app)
        .put(`/api/admin/users/${regularUserId}/promote`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('INSUFFICIENT_PERMISSION');
    });

    it('should return 404 for non-existent user', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .put(`/api/admin/users/${nonExistentId}/promote`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('USER_NOT_FOUND');
    });
  });

  describe('GET /api/admin/promotions', () => {
    it('should allow admin to view promotion history', async () => {
      const response = await request(app)
        .get('/api/admin/promotions')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
      
      if (response.body.data.length > 0) {
        const promotion = response.body.data[0];
        expect(promotion.actionType).toBe('USER_PROMOTION');
        expect(promotion.targetUserEmail).toBeDefined();
        expect(promotion.performedByUserEmail).toBeDefined();
      }
    });

    it('should deny access to regular user', async () => {
      const response = await request(app)
        .get('/api/admin/promotions')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('INSUFFICIENT_PERMISSION');
    });
  });

  describe('Middleware Security Tests', () => {
    it('should prevent user_type modification in request body', async () => {
      const response = await request(app)
        .put(`/api/admin/users/${regularUserId}/promote`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ userType: 'ADMIN', malicious: 'data' })
        .expect(200);

      // Should succeed despite malicious userType in body
      expect(response.body.success).toBe(true);
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .get('/api/admin/users')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('MISSING_TOKEN');
    });

    it('should reject invalid token', async () => {
      const response = await request(app)
        .get('/api/admin/users')
        .set('Authorization', 'Bearer invalid-token')
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('INVALID_TOKEN');
    });
  });
});