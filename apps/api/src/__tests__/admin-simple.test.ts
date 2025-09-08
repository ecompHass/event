import { AdminService } from '../services/admin';

// Mock the database and logger
jest.mock('../config/database');
jest.mock('../config/logger');

const mockQuery = jest.fn();

// Mock the pool.query method 
jest.mock('../config/database', () => ({
  query: jest.fn().mockImplementation((text: string, params?: any[]) => mockQuery(text, params))
}));

describe('AdminService', () => {
  let adminService: AdminService;

  beforeEach(() => {
    adminService = new AdminService();
    mockQuery.mockClear();
  });

  describe('getAllUsers', () => {
    it('should return users list successfully', async () => {
      const mockUsers = [
        {
          id: 'user1',
          email: 'test@example.com',
          name: 'Test User',
          userType: 'USUARIO',
          createdAt: new Date(),
          updatedAt: new Date(),
          forcePasswordChange: false
        }
      ];

      mockQuery.mockResolvedValueOnce({ rows: mockUsers });

      const result = await adminService.getAllUsers();

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockUsers);
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should handle database errors', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Database error'));

      const result = await adminService.getAllUsers();

      expect(result.success).toBe(false);
      expect(result.error).toBe('DATABASE_ERROR');
    });
  });

  describe('promoteUserToOrganizer', () => {
    it('should promote user successfully', async () => {
      const targetUserId = 'user1';
      const adminUserId = 'admin1';

      // Mock target user query
      mockQuery
        .mockResolvedValueOnce({
          rows: [{
            id: targetUserId,
            email: 'user@test.com',
            user_type: 'USUARIO'
          }]
        })
        // Mock admin user query
        .mockResolvedValueOnce({
          rows: [{
            id: adminUserId,
            email: 'admin@test.com',
            user_type: 'ADMIN'
          }]
        })
        // Mock BEGIN transaction
        .mockResolvedValueOnce({ rows: [] })
        // Mock UPDATE users
        .mockResolvedValueOnce({ rows: [] })
        // Mock INSERT audit_log
        .mockResolvedValueOnce({ rows: [] })
        // Mock COMMIT transaction
        .mockResolvedValueOnce({ rows: [] });

      const result = await adminService.promoteUserToOrganizer(targetUserId, adminUserId);

      expect(result.success).toBe(true);
      expect(result.data?.newUserType).toBe('ORGANIZADOR');
      expect(result.data?.oldUserType).toBe('USUARIO');
    });

    it('should fail when user not found', async () => {
      mockQuery.mockResolvedValueOnce({ rows: [] });

      const result = await adminService.promoteUserToOrganizer('nonexistent', 'admin1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('USER_NOT_FOUND');
    });

    it('should fail when trying to promote admin', async () => {
      mockQuery.mockResolvedValueOnce({
        rows: [{
          id: 'user1',
          email: 'admin@test.com',
          user_type: 'ADMIN'
        }]
      });

      const result = await adminService.promoteUserToOrganizer('user1', 'admin1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('CANNOT_PROMOTE_ADMIN');
    });

    it('should fail when user already organizer', async () => {
      mockQuery.mockResolvedValueOnce({
        rows: [{
          id: 'user1',
          email: 'organizer@test.com',
          user_type: 'ORGANIZADOR'
        }]
      });

      const result = await adminService.promoteUserToOrganizer('user1', 'admin1');

      expect(result.success).toBe(false);
      expect(result.error).toBe('USER_ALREADY_ORGANIZER');
    });
  });

  describe('getPromotionHistory', () => {
    it('should return promotion history successfully', async () => {
      const mockHistory = [
        {
          id: 'audit1',
          actionType: 'USER_PROMOTION',
          targetUserId: 'user1',
          performedByUserId: 'admin1',
          oldValue: 'USUARIO',
          newValue: 'ORGANIZADOR',
          details: {},
          createdAt: new Date(),
          targetUserEmail: 'user@test.com',
          performedByUserEmail: 'admin@test.com'
        }
      ];

      mockQuery.mockResolvedValueOnce({ rows: mockHistory });

      const result = await adminService.getPromotionHistory();

      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockHistory);
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should handle database errors', async () => {
      mockQuery.mockRejectedValueOnce(new Error('Database error'));

      const result = await adminService.getPromotionHistory();

      expect(result.success).toBe(false);
      expect(result.error).toBe('DATABASE_ERROR');
    });
  });
});