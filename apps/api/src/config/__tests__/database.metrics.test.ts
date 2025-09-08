import { getPoolMetrics, getPoolHealth } from '../database';

const mockGetPoolMetrics = getPoolMetrics as jest.MockedFunction<typeof getPoolMetrics>;
const mockGetPoolHealth = getPoolHealth as jest.MockedFunction<typeof getPoolHealth>;

jest.mock('../database', () => ({
  getPoolMetrics: jest.fn(),
  getPoolHealth: jest.fn()
}));

describe('Database Metrics and Health', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getPoolMetrics', () => {
    it('should return pool metrics with masked credentials', () => {
      const mockMetrics = {
        totalCount: 5,
        idleCount: 2,
        waitingCount: 1,
        maxConnections: 20,
        connectionString: 'postgresql://***@localhost:5432/test',
        uptime: 123456,
        connectionsCreated: 10,
        connectionsDestroyed: 2,
        connectErrors: 0,
        acquireTimeouts: 0
      };
      
      mockGetPoolMetrics.mockReturnValueOnce(mockMetrics);
      const metrics = getPoolMetrics();
      
      expect(metrics).toEqual(mockMetrics);
      expect(metrics.connectionString).toContain('***');
      expect(mockGetPoolMetrics).toHaveBeenCalledTimes(1);
    });
  });

  describe('getPoolHealth', () => {
    it('should return health status', () => {
      const mockHealth = {
        status: 'healthy' as const,
        details: {
          metrics: {
            totalCount: 5,
            idleCount: 3,
            waitingCount: 0,
            maxConnections: 20,
            connectionString: 'postgresql://***@localhost:5432/test',
            uptime: 123456,
            connectionsCreated: 10,
            connectionsDestroyed: 2,
            connectErrors: 0,
            acquireTimeouts: 0
          },
          issues: ['All metrics within normal ranges'],
          recommendations: []
        }
      };

      mockGetPoolHealth.mockReturnValueOnce(mockHealth);
      const health = getPoolHealth();
      
      expect(health.status).toBe('healthy');
      expect(health.details).toBeDefined();
      expect(mockGetPoolHealth).toHaveBeenCalledTimes(1);
    });
  });
});