import request from 'supertest';
import app from '../index';
import { pool } from '../config/database';
import jwt from 'jsonwebtoken';

// Mock do banco de dados
jest.mock('../config/database', () => ({
  pool: {
    query: jest.fn(),
  },
  testConnection: jest.fn().mockResolvedValue(true),
  closeDatabase: jest.fn(),
}));

// Mock do logger
jest.mock('../config/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

const mockQuery = jest.fn();
(pool as any).query = mockQuery;

describe('Enrollment Controller', () => {
  let authToken: string;
  const userId = '550e8400-e29b-41d4-a716-446655440000';
  const eventId = '550e8400-e29b-41d4-a716-446655440001';

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Criar token JWT válido para testes
    authToken = jwt.sign({ userId }, process.env.JWT_SECRET || 'test-secret');
  });

  describe('POST /api/events/:eventId/enrollments', () => {
    it('deve criar inscrição com sucesso', async () => {
      // Mock para verificar se evento existe
      mockQuery
        .mockResolvedValueOnce({
          rows: [{ id: eventId }]
        })
        // Mock para verificar se usuário já está inscrito
        .mockResolvedValueOnce({
          rows: []
        })
        // Mock para criar a inscrição
        .mockResolvedValueOnce({
          rows: [{
            id: 'enrollment123',
            eventId: eventId,
            userId: userId,
            status: 'confirmed',
            created_at: new Date('2025-09-03T10:00:00Z')
          }]
        });

      const response = await request(app)
        .post(`/api/events/${eventId}/enrollments`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Inscrição realizada com sucesso');
      expect(response.body.data).toEqual({
        id: 'enrollment123',
        eventId: eventId,
        userId: userId,
        status: 'confirmed',
        createdAt: '2025-09-03T10:00:00.000Z'
      });
    });

    it('deve retornar erro 404 quando evento não existe', async () => {
      // Mock para evento não encontrado
      mockQuery.mockResolvedValueOnce({
        rows: []
      });

      const response = await request(app)
        .post(`/api/events/${eventId}/enrollments`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('EVENT_NOT_FOUND');
      expect(response.body.message).toBe('Evento não encontrado');
    });

    it('deve retornar erro 409 quando usuário já está inscrito', async () => {
      // Mock para verificar se evento existe
      mockQuery
        .mockResolvedValueOnce({
          rows: [{ id: eventId }]
        })
        // Mock para usuário já inscrito
        .mockResolvedValueOnce({
          rows: [{ id: 'existing-enrollment' }]
        });

      const response = await request(app)
        .post(`/api/events/${eventId}/enrollments`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('ALREADY_ENROLLED');
      expect(response.body.message).toBe('Usuário já está inscrito neste evento');
    });

    it('deve retornar erro 400 para eventId inválido', async () => {
      const invalidEventId = 'invalid-uuid';

      const response = await request(app)
        .post(`/api/events/${invalidEventId}/enrollments`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('INVALID_EVENT_ID');
    });

    it('deve retornar erro 401 sem token de autenticação', async () => {
      const response = await request(app)
        .post(`/api/events/${eventId}/enrollments`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('deve tratar erro interno do servidor', async () => {
      // Mock para simular erro no banco
      mockQuery.mockRejectedValueOnce(new Error('Database connection failed'));

      const response = await request(app)
        .post(`/api/events/${eventId}/enrollments`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('INTERNAL_ERROR');
    });
  });
});