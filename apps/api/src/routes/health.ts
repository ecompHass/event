import { Router, Request, Response } from 'express';
import { testConnection, getPoolMetrics, getPoolHealth } from '../config/database';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'API está funcionando',
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: '1.0.0'
    }
  });
});

router.get('/ping', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'pong',
    timestamp: new Date().toISOString()
  });
});

router.get('/db', async (_req: Request, res: Response) => {
  try {
    const isConnected = await testConnection();
    
    if (isConnected) {
      res.json({
        success: true,
        message: 'Database connection is healthy',
        data: {
          status: 'connected',
          timestamp: new Date().toISOString()
        }
      });
    } else {
      res.status(503).json({
        success: false,
        message: 'Database connection failed',
        data: {
          status: 'disconnected',
          timestamp: new Date().toISOString()
        }
      });
    }
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'Database health check error',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

router.get('/db/metrics', (_req: Request, res: Response) => {
  try {
    const metrics = getPoolMetrics();
    res.json({
      success: true,
      message: 'Database pool metrics',
      data: {
        metrics,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve database metrics',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

router.get('/db/health', (_req: Request, res: Response) => {
  try {
    const health = getPoolHealth();
    const statusCode = health.status === 'critical' ? 503 : 
                      health.status === 'warning' ? 200 : 200;
    
    res.status(statusCode).json({
      success: health.status !== 'critical',
      message: `Database pool health: ${health.status}`,
      data: {
        ...health,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve database health status',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

export default router;