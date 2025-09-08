// Set JWT_SECRET before any imports
process.env.JWT_SECRET = 'test-secret-key';

import bcrypt from 'bcryptjs';
import { AuthService } from '../auth';
import { UserType } from '@event-platform/shared-types';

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
const mockQuery = pool.query as jest.MockedFunction<any>;

// Mock bcrypt
jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

const mockBcrypt = bcrypt as {
  hash: jest.MockedFunction<any>;
  compare: jest.MockedFunction<any>;
};

describe('AuthService - User Types', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
    jest.clearAllMocks();
  });

  describe('registerUser with userType', () => {
    it('should create user with default USUARIO type when not specified', async () => {
      // Mock que email não existe
      mockQuery.mockResolvedValueOnce({ rows: [] });
      
      // Mock hash da senha
      mockBcrypt.hash.mockResolvedValue('hashedPassword123');

      // Mock inserção do usuário
      const mockUser = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'user@example.com',
        name: 'Regular User',
        phone: '11999999999',
        user_type: 'USUARIO',
        created_at: new Date('2023-01-01T00:00:00.000Z'),
        updated_at: new Date('2023-01-01T00:00:00.000Z')
      };
      mockQuery.mockResolvedValueOnce({ rows: [mockUser] });

      const userData = {
        email: 'user@example.com',
        password: 'Password123!',
        name: 'Regular User',
        phone: '11999999999'
        // userType not specified - should default to USUARIO
      };

      const result = await authService.registerUser(userData);

      expect(result.success).toBe(true);
      expect(result.data?.userType).toBe(UserType.USUARIO);

      // Verify INSERT query includes user_type
      expect(mockQuery).toHaveBeenNthCalledWith(2, 
        expect.stringContaining('INSERT INTO users (email, password, name, phone, user_type, created_at, updated_at)'),
        ['user@example.com', 'hashedPassword123', 'Regular User', '11999999999', UserType.USUARIO]
      );
    });

    it('should create ORGANIZADOR user when userType is specified', async () => {
      // Mock que email não existe
      mockQuery.mockResolvedValueOnce({ rows: [] });
      
      // Mock hash da senha
      mockBcrypt.hash.mockResolvedValue('hashedPassword123');

      // Mock inserção do usuário
      const mockUser = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'organizer@example.com',
        name: 'Event Organizer',
        phone: '11999999999',
        user_type: 'ORGANIZADOR',
        created_at: new Date('2023-01-01T00:00:00.000Z'),
        updated_at: new Date('2023-01-01T00:00:00.000Z')
      };
      mockQuery.mockResolvedValueOnce({ rows: [mockUser] });

      const userData = {
        email: 'organizer@example.com',
        password: 'Password123!',
        name: 'Event Organizer',
        phone: '11999999999',
        userType: UserType.ORGANIZADOR
      };

      const result = await authService.registerUser(userData);

      expect(result.success).toBe(true);
      expect(result.data?.userType).toBe(UserType.ORGANIZADOR);

      // Verify INSERT query includes ORGANIZADOR user_type
      expect(mockQuery).toHaveBeenNthCalledWith(2, 
        expect.stringContaining('INSERT INTO users (email, password, name, phone, user_type, created_at, updated_at)'),
        ['organizer@example.com', 'hashedPassword123', 'Event Organizer', '11999999999', UserType.ORGANIZADOR]
      );
    });

    it('should create ADMIN user when userType is specified', async () => {
      // Mock que email não existe
      mockQuery.mockResolvedValueOnce({ rows: [] });
      
      // Mock hash da senha
      mockBcrypt.hash.mockResolvedValue('hashedPassword123');

      // Mock inserção do usuário
      const mockUser = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'admin@example.com',
        name: 'System Admin',
        phone: null,
        user_type: 'ADMIN',
        created_at: new Date('2023-01-01T00:00:00.000Z'),
        updated_at: new Date('2023-01-01T00:00:00.000Z')
      };
      mockQuery.mockResolvedValueOnce({ rows: [mockUser] });

      const userData = {
        email: 'admin@example.com',
        password: 'AdminPassword123!',
        name: 'System Admin',
        userType: UserType.ADMIN
      };

      const result = await authService.registerUser(userData);

      expect(result.success).toBe(true);
      expect(result.data?.userType).toBe(UserType.ADMIN);

      // Verify INSERT query includes ADMIN user_type
      expect(mockQuery).toHaveBeenNthCalledWith(2, 
        expect.stringContaining('INSERT INTO users (email, password, name, phone, user_type, created_at, updated_at)'),
        ['admin@example.com', 'hashedPassword123', 'System Admin', null, UserType.ADMIN]
      );
    });
  });

  describe('loginUser returns userType', () => {
    it('should return userType in login response', async () => {
      const mockUser = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'organizer@example.com',
        password: 'hashedPassword123',
        name: 'Event Organizer',
        phone: '11999999999',
        user_type: 'ORGANIZADOR',
        created_at: new Date('2023-01-01T00:00:00.000Z'),
        updated_at: new Date('2023-01-01T00:00:00.000Z')
      };

      // Mock busca do usuário
      mockQuery.mockResolvedValueOnce({ rows: [mockUser] });
      
      // Mock comparação de senha
      mockBcrypt.compare.mockResolvedValue(true);

      const loginData = {
        email: 'organizer@example.com',
        password: 'Password123!'
      };

      const result = await authService.loginUser(loginData);

      expect(result.success).toBe(true);
      expect(result.data?.user.userType).toBe(UserType.ORGANIZADOR);

      // Verify SELECT query includes user_type
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, email, password, name, phone, user_type, created_at, updated_at'),
        ['organizer@example.com']
      );
    });
  });

  describe('getUserById returns userType', () => {
    it('should return userType when getting user by ID', async () => {
      const mockUser = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'admin@example.com',
        name: 'System Admin',
        phone: null,
        user_type: 'ADMIN',
        created_at: new Date('2023-01-01T00:00:00.000Z'),
        updated_at: new Date('2023-01-01T00:00:00.000Z')
      };

      // Mock busca do usuário
      mockQuery.mockResolvedValueOnce({ rows: [mockUser] });

      const result = await authService.getUserById('123e4567-e89b-12d3-a456-426614174000');

      expect(result).toBeTruthy();
      expect(result?.userType).toBe(UserType.ADMIN);

      // Verify SELECT query includes user_type
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, email, name, phone, user_type, created_at, updated_at'),
        ['123e4567-e89b-12d3-a456-426614174000']
      );
    });
  });

  describe('UserType enum values', () => {
    it('should have correct enum values', () => {
      expect(UserType.ADMIN).toBe('ADMIN');
      expect(UserType.ORGANIZADOR).toBe('ORGANIZADOR');
      expect(UserType.USUARIO).toBe('USUARIO');
    });

    it('should be able to use enum values in queries', () => {
      expect(typeof UserType.ADMIN).toBe('string');
      expect(typeof UserType.ORGANIZADOR).toBe('string');
      expect(typeof UserType.USUARIO).toBe('string');
    });
  });
});