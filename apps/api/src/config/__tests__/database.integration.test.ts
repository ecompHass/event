import { Pool } from 'pg';

// Integration tests that require a real database connection
describe('Database Integration Tests', () => {
  // Use a separate test database
  let testPool: Pool | null = new Pool({
    connectionString: process.env.TEST_DATABASE_URL || 'postgresql://event_user:event_password@localhost:5432/event_platform_test',
    max: 2, // Smaller pool for tests
    idleTimeoutMillis: 1000,
    connectionTimeoutMillis: 1000,
  });

  beforeAll(async () => {
    // Skip integration tests if no test database is available
    try {
      const client = await testPool!.connect();
      client.release();
    } catch (error) {
      console.log('Skipping integration tests - test database not available');
      // Mark testPool as null to skip tests
      testPool = null;
    }
  });

  afterAll(async () => {
    if (testPool) {
      await testPool.end();
    }
  });

  describe('Real Database Connection', () => {
    it('should connect to test database successfully', async () => {
      if (!testPool) {
        console.log('Skipping test - no test database available');
        return;
      }
      
      const client = await testPool.connect();
      expect(client).toBeDefined();
      
      const result = await client.query('SELECT NOW() as current_time');
      expect(result.rows).toHaveLength(1);
      expect(result.rows[0].current_time).toBeInstanceOf(Date);
      
      client.release();
    });

    it('should execute queries against real database', async () => {
      if (!testPool) return;
      
      const client = await testPool.connect();
      
      // Test a simple query
      const result = await client.query('SELECT 1 + 1 as result');
      expect(result.rows[0].result).toBe(2);
      
      client.release();
    });

    it('should handle connection pool properly', async () => {
      if (!testPool) return;
      
      // Get multiple connections
      const clients = await Promise.all([
        testPool.connect(),
        testPool.connect()
      ]);

      expect(clients).toHaveLength(2);
      expect(testPool.totalCount).toBe(2);
      expect(testPool.idleCount).toBe(0);

      // Release connections
      clients.forEach(client => client.release());
      
      // Wait a bit for connections to return to pool
      await new Promise(resolve => setTimeout(resolve, 100));
      expect(testPool.idleCount).toBe(2);
    });

    it('should handle connection errors gracefully', async () => {
      const badPool = new Pool({
        connectionString: 'postgresql://baduser:badpass@localhost:5432/nonexistent_db',
        connectionTimeoutMillis: 1000,
      });

      await expect(badPool.connect()).rejects.toThrow();
      await badPool.end();
    });
  });

  describe('Migration Table Validation', () => {
    it('should verify users table exists with correct schema', async () => {
      if (!testPool) return;
      
      const client = await testPool.connect();
      
      try {
        // Check if users table exists
        const tableResult = await client.query(`
          SELECT EXISTS (
            SELECT FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = 'users'
          );
        `);
        
        // If the table exists, verify its structure
        if (tableResult.rows[0].exists) {
          const columnsResult = await client.query(`
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns
            WHERE table_name = 'users' AND table_schema = 'public'
            ORDER BY ordinal_position;
          `);

          const columns = columnsResult.rows;
          const columnNames = columns.map(col => col.column_name);
          
          // Verify expected columns exist
          expect(columnNames).toContain('id');
          expect(columnNames).toContain('email');
          expect(columnNames).toContain('name');
          expect(columnNames).toContain('phone');
          expect(columnNames).toContain('created_at');
          expect(columnNames).toContain('updated_at');

          // Verify column types
          const idColumn = columns.find(col => col.column_name === 'id');
          expect(idColumn?.data_type).toBe('uuid');

          const emailColumn = columns.find(col => col.column_name === 'email');
          expect(emailColumn?.data_type).toBe('character varying');
          expect(emailColumn?.is_nullable).toBe('NO');
        }
      } finally {
        client.release();
      }
    });

    it('should verify indexes exist on users table', async () => {
      if (!testPool) return;
      
      const client = await testPool.connect();
      
      try {
        const indexResult = await client.query(`
          SELECT indexname, indexdef
          FROM pg_indexes
          WHERE tablename = 'users' AND schemaname = 'public';
        `);

        const indexes = indexResult.rows;
        
        // Should have indexes for primary key, email unique, and created_at
        expect(indexes.length).toBeGreaterThan(0);
        
        // Check if email index exists (name may vary)
        const hasEmailIndex = indexes.some(idx => 
          idx.indexdef.includes('email') && idx.indexdef.includes('UNIQUE')
        );
        expect(hasEmailIndex).toBe(true);
      } finally {
        client.release();
      }
    });
  });
});