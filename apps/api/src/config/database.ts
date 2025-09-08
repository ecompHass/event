import { Pool } from 'pg';
import { logger } from './logger';

// Connection pool metrics interface
export interface PoolMetrics {
  totalCount: number;
  idleCount: number;
  waitingCount: number;
  maxConnections: number;
  connectionString: string;
  uptime: number;
  connectionsCreated: number;
  connectionsDestroyed: number;
  connectErrors: number;
  acquireTimeouts: number;
}

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5433'),
  database: process.env.DB_NAME || 'event_platform',
  user: process.env.DB_USER || 'event_user',
  password: process.env.DB_PASSWORD || 'event_password',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

// Metrics tracking variables
const poolMetrics = {
  connectionsCreated: 0,
  connectionsDestroyed: 0,
  connectErrors: 0,
  acquireTimeouts: 0,
  startTime: Date.now()
};

// Create connection pool
export const pool = new Pool(dbConfig);

// Query helper function
export const query = (text: string, params?: any[]) => pool.query(text, params);

// Handle pool events for metrics tracking
pool.on('error', (err) => {
  poolMetrics.connectErrors++;
  logger.error('Unexpected error on idle client', err);
  // Log error but don't crash the server - let it retry connections
});

pool.on('connect', () => {
  poolMetrics.connectionsCreated++;
  logger.debug('New client connected to database pool');
});

pool.on('remove', () => {
  poolMetrics.connectionsDestroyed++;
  logger.debug('Client removed from database pool');
});

pool.on('acquire', () => {
  logger.debug('Client acquired from database pool');
});

pool.on('release', () => {
  logger.debug('Client released back to database pool');
});

// Test database connection
export const testConnection = async (): Promise<boolean> => {
  try {
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();
    logger.info('Database connection successful');
    return true;
  } catch (error) {
    logger.error('Database connection failed:', error);
    return false;
  }
};

// Get connection pool metrics
export const getPoolMetrics = (): PoolMetrics => {
  return {
    totalCount: pool.totalCount,
    idleCount: pool.idleCount,
    waitingCount: pool.waitingCount,
    maxConnections: dbConfig.max || 10,
    connectionString: `${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`,
    uptime: Date.now() - poolMetrics.startTime,
    connectionsCreated: poolMetrics.connectionsCreated,
    connectionsDestroyed: poolMetrics.connectionsDestroyed,
    connectErrors: poolMetrics.connectErrors,
    acquireTimeouts: poolMetrics.acquireTimeouts
  };
};

// Get pool health status
export const getPoolHealth = (): { status: 'healthy' | 'warning' | 'critical'; details: any } => {
  const metrics = getPoolMetrics();
  const utilizationRatio = metrics.totalCount / metrics.maxConnections;
  const errorRate = metrics.connectErrors / (metrics.connectionsCreated || 1);

  let status: 'healthy' | 'warning' | 'critical' = 'healthy';
  const issues: string[] = [];

  // Check utilization
  if (utilizationRatio > 0.9) {
    status = 'critical';
    issues.push('Connection pool near capacity');
  } else if (utilizationRatio > 0.7 && status === 'healthy') {
    status = 'warning';
    issues.push('High connection pool utilization');
  }

  // Check error rate
  if (errorRate > 0.1) {
    status = 'critical';
    issues.push('High connection error rate');
  } else if (errorRate > 0.05 && status === 'healthy') {
    status = 'warning';
    issues.push('Elevated connection error rate');
  }

  // Check waiting connections
  if (metrics.waitingCount > 5) {
    status = 'critical';
    issues.push('Many connections waiting');
  } else if (metrics.waitingCount > 2 && status === 'healthy') {
    status = 'warning';
    issues.push('Connections waiting for pool');
  }

  return {
    status,
    details: {
      metrics,
      issues: issues.length > 0 ? issues : ['All metrics within normal ranges'],
      recommendations: generateRecommendations(metrics)
    }
  };
};

// Generate recommendations based on metrics
const generateRecommendations = (metrics: PoolMetrics): string[] => {
  const recommendations: string[] = [];
  const utilizationRatio = metrics.totalCount / metrics.maxConnections;

  if (utilizationRatio > 0.8) {
    recommendations.push('Consider increasing max pool size');
  }

  if (metrics.waitingCount > 0) {
    recommendations.push('Monitor query performance - connections may be held too long');
  }

  if (metrics.connectErrors > 0) {
    recommendations.push('Investigate connection errors in logs');
  }

  if (metrics.idleCount === 0 && metrics.totalCount > 0) {
    recommendations.push('All connections are active - monitor for potential bottlenecks');
  }

  return recommendations;
};

// Graceful shutdown
export const closeDatabase = async (): Promise<void> => {
  try {
    const metrics = getPoolMetrics();
    logger.info('Closing database pool', { 
      finalMetrics: {
        totalConnections: metrics.totalCount,
        connectionsCreated: metrics.connectionsCreated,
        connectionsDestroyed: metrics.connectionsDestroyed,
        uptime: metrics.uptime
      }
    });
    
    await pool.end();
    logger.info('Database pool has ended');
  } catch (error) {
    logger.error('Error closing database pool:', error);
  }
};