import request from 'supertest';
import express from 'express';
import healthRoutes from '../health';

// Mock the database module
jest.mock('../../config/database', () => ({
  testConnection: jest.fn(),
  getPoolMetrics: jest.fn(),
  getPoolHealth: jest.fn(),
}));

import { testConnection, getPoolMetrics, getPoolHealth } from '../../config/database';
const mockTestConnection = testConnection as jest.MockedFunction<typeof testConnection>;
const mockGetPoolMetrics = getPoolMetrics as jest.MockedFunction<typeof getPoolMetrics>;
const mockGetPoolHealth = getPoolHealth as jest.MockedFunction<typeof getPoolHealth>;

describe('Health Routes', () => {
  let app: express.Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/health', healthRoutes);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health/')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'API está funcionando',
        data: {
          status: 'healthy',
          version: '1.0.0'
        }
      });

      expect(response.body.data.timestamp).toBeDefined();
      expect(response.body.data.uptime).toBeDefined();
      expect(response.body.data.memory).toBeDefined();
    });
  });

  describe('GET /ping', () => {
    it('should return pong', async () => {
      const response = await request(app)
        .get('/health/ping')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'pong'
      });

      expect(response.body.timestamp).toBeDefined();
    });
  });

  describe('GET /db', () => {
    it('should return healthy status when database connection succeeds', async () => {
      mockTestConnection.mockResolvedValueOnce(true);

      const response = await request(app)
        .get('/health/db')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Database connection is healthy',
        data: {
          status: 'connected'
        }
      });

      expect(mockTestConnection).toHaveBeenCalledTimes(1);
    });

    it('should return unhealthy status when database connection fails', async () => {
      mockTestConnection.mockResolvedValueOnce(false);

      const response = await request(app)
        .get('/health/db')
        .expect(503);

      expect(response.body).toMatchObject({
        success: false,
        message: 'Database connection failed',
        data: {
          status: 'disconnected'
        }
      });

      expect(mockTestConnection).toHaveBeenCalledTimes(1);
    });

    it('should handle database connection errors', async () => {
      const errorMessage = 'Connection timeout';
      mockTestConnection.mockRejectedValueOnce(new Error(errorMessage));

      const response = await request(app)
        .get('/health/db')
        .expect(503);

      expect(response.body).toMatchObject({
        success: false,
        message: 'Database health check error',
        error: errorMessage
      });

      expect(mockTestConnection).toHaveBeenCalledTimes(1);
    });
  });

  describe('GET /db/metrics', () => {
    it('should return database pool metrics', async () => {
      const mockMetrics = {
        totalCount: 5,
        idleCount: 3,
        waitingCount: 0,
        maxConnections: 20,
        connectionString: 'postgresql://***@localhost:5432/event_platform',
        uptime: 123456,
        connectionsCreated: 10,
        connectionsDestroyed: 2,
        connectErrors: 0,
        acquireTimeouts: 0
      };

      mockGetPoolMetrics.mockReturnValueOnce(mockMetrics);

      const response = await request(app)
        .get('/health/db/metrics')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Database pool metrics',
        data: {
          metrics: mockMetrics
        }
      });

      expect(response.body.data.timestamp).toBeDefined();
      expect(mockGetPoolMetrics).toHaveBeenCalledTimes(1);
    });

    it('should handle metrics retrieval errors', async () => {
      mockGetPoolMetrics.mockImplementationOnce(() => {
        throw new Error('Failed to get metrics');
      });

      const response = await request(app)
        .get('/health/db/metrics')
        .expect(500);

      expect(response.body).toMatchObject({
        success: false,
        message: 'Failed to retrieve database metrics',
        error: 'Failed to get metrics'
      });
    });
  });

  describe('GET /db/health', () => {
    it('should return healthy status', async () => {
      const mockHealth = {
        status: 'healthy' as const,
        details: {
          metrics: {
            totalCount: 5,
            idleCount: 3,
            waitingCount: 0,
            maxConnections: 20,
            connectionString: 'postgresql://***@localhost:5432/event_platform',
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

      const response = await request(app)
        .get('/health/db/health')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Database pool health: healthy',
        data: {
          status: 'healthy',
          details: mockHealth.details
        }
      });

      expect(mockGetPoolHealth).toHaveBeenCalledTimes(1);
    });

    it('should return warning status', async () => {
      const mockHealth = {
        status: 'warning' as const,
        details: {
          metrics: {
            totalCount: 15,
            idleCount: 1,
            waitingCount: 2,
            maxConnections: 20,
            connectionString: 'postgresql://***@localhost:5432/event_platform',
            uptime: 123456,
            connectionsCreated: 20,
            connectionsDestroyed: 2,
            connectErrors: 0,
            acquireTimeouts: 0
          },
          issues: ['High connection pool utilization', 'Connections waiting for pool'],
          recommendations: ['Consider increasing max pool size']
        }
      };

      mockGetPoolHealth.mockReturnValueOnce(mockHealth);

      const response = await request(app)
        .get('/health/db/health')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Database pool health: warning',
        data: {
          status: 'warning'
        }
      });

      expect(response.body.data.details.issues).toContain('High connection pool utilization');
    });

    it('should return critical status with 503', async () => {
      const mockHealth = {
        status: 'critical' as const,
        details: {
          metrics: {
            totalCount: 19,
            idleCount: 0,
            waitingCount: 5,
            maxConnections: 20,
            connectionString: 'postgresql://***@localhost:5432/event_platform',
            uptime: 123456,
            connectionsCreated: 25,
            connectionsDestroyed: 3,
            connectErrors: 2,
            acquireTimeouts: 1
          },
          issues: ['Connection pool near capacity', 'Many connections waiting'],
          recommendations: ['Consider increasing max pool size', 'Investigate connection errors in logs']
        }
      };

      mockGetPoolHealth.mockReturnValueOnce(mockHealth);

      const response = await request(app)
        .get('/health/db/health')
        .expect(503);

      expect(response.body).toMatchObject({
        success: false,
        message: 'Database pool health: critical',
        data: {
          status: 'critical'
        }
      });

      expect(response.body.data.details.issues).toContain('Connection pool near capacity');
      expect(response.body.data.details.recommendations.length).toBeGreaterThan(0);
    });

    it('should handle health check errors', async () => {
      mockGetPoolHealth.mockImplementationOnce(() => {
        throw new Error('Health check failed');
      });

      const response = await request(app)
        .get('/health/db/health')
        .expect(500);

      expect(response.body).toMatchObject({
        success: false,
        message: 'Failed to retrieve database health status',
        error: 'Health check failed'
      });
    });
  });
});