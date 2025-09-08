import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import { UserType } from '@event-platform/shared-types';

// Integration test for user_type migration
describe('User Types Migration Integration', () => {
  let pool: Pool;

  beforeAll(async () => {
    // Use test database connection
    pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'event_platform_test',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password'
    });
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('User table structure', () => {
    it('should have user_type column with correct enum values', async () => {
      // Check if user_type column exists and has correct type
      const columnQuery = `
        SELECT column_name, data_type, udt_name, is_nullable, column_default
        FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'user_type'
      `;
      
      const result = await pool.query(columnQuery);
      expect(result.rows).toHaveLength(1);
      
      const column = result.rows[0];
      expect(column.column_name).toBe('user_type');
      expect(column.udt_name).toBe('user_type_enum');
      expect(column.is_nullable).toBe('NO');
      expect(column.column_default).toBe("'USUARIO'::user_type_enum");
    });

    it('should have user_type_enum type with correct values', async () => {
      // Check if enum type exists with correct values
      const enumQuery = `
        SELECT enumlabel 
        FROM pg_enum 
        WHERE enumtypid = (
          SELECT oid 
          FROM pg_type 
          WHERE typname = 'user_type_enum'
        )
        ORDER BY enumsortorder
      `;
      
      const result = await pool.query(enumQuery);
      expect(result.rows).toHaveLength(3);
      
      const enumValues = result.rows.map(row => row.enumlabel);
      expect(enumValues).toEqual(['ADMIN', 'ORGANIZADOR', 'USUARIO']);
    });

    it('should have index on user_type column', async () => {
      // Check if index exists on user_type
      const indexQuery = `
        SELECT indexname, indexdef
        FROM pg_indexes 
        WHERE tablename = 'users' AND indexdef LIKE '%user_type%'
      `;
      
      const result = await pool.query(indexQuery);
      expect(result.rows.length).toBeGreaterThan(0);
      
      const userTypeIndex = result.rows.find(row => 
        row.indexname === 'users_user_type_index'
      );
      expect(userTypeIndex).toBeDefined();
    });
  });

  describe('User creation with different types', () => {
    const testUsers = [
      {
        email: 'admin.test@example.com',
        name: 'Admin Test User',
        userType: UserType.ADMIN,
        expectedType: 'ADMIN'
      },
      {
        email: 'organizer.test@example.com',
        name: 'Organizer Test User',
        userType: UserType.ORGANIZADOR,
        expectedType: 'ORGANIZADOR'
      },
      {
        email: 'regular.test@example.com',
        name: 'Regular Test User',
        userType: UserType.USUARIO,
        expectedType: 'USUARIO'
      }
    ];

    beforeEach(async () => {
      // Clean up test users
      await pool.query(
        'DELETE FROM users WHERE email LIKE $1',
        ['%.test@example.com']
      );
    });

    afterEach(async () => {
      // Clean up test users
      await pool.query(
        'DELETE FROM users WHERE email LIKE $1',
        ['%.test@example.com']
      );
    });

    testUsers.forEach(({ email, name, userType, expectedType }) => {
      it(`should create ${expectedType} user successfully`, async () => {
        const hashedPassword = await bcrypt.hash('TestPassword123!', 12);

        // Insert user with specific type
        const insertQuery = `
          INSERT INTO users (email, password, name, user_type, created_at, updated_at)
          VALUES ($1, $2, $3, $4, NOW(), NOW())
          RETURNING id, email, name, user_type, created_at, updated_at
        `;
        
        const values = [email, hashedPassword, name, userType];
        const result = await pool.query(insertQuery, values);

        expect(result.rows).toHaveLength(1);
        
        const user = result.rows[0];
        expect(user.email).toBe(email);
        expect(user.name).toBe(name);
        expect(user.user_type).toBe(expectedType);
        expect(user.id).toBeTruthy();
        expect(user.created_at).toBeTruthy();
        expect(user.updated_at).toBeTruthy();
      });
    });

    it('should create user with default USUARIO type when not specified', async () => {
      const hashedPassword = await bcrypt.hash('TestPassword123!', 12);

      // Insert user without specifying user_type (should use default)
      const insertQuery = `
        INSERT INTO users (email, password, name, created_at, updated_at)
        VALUES ($1, $2, $3, NOW(), NOW())
        RETURNING id, email, name, user_type
      `;
      
      const values = ['default.test@example.com', hashedPassword, 'Default User'];
      const result = await pool.query(insertQuery, values);

      expect(result.rows).toHaveLength(1);
      
      const user = result.rows[0];
      expect(user.user_type).toBe('USUARIO');
    });

    it('should reject invalid user_type values', async () => {
      const hashedPassword = await bcrypt.hash('TestPassword123!', 12);

      // Try to insert user with invalid user_type
      const insertQuery = `
        INSERT INTO users (email, password, name, user_type, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NOW(), NOW())
      `;
      
      const values = ['invalid.test@example.com', hashedPassword, 'Invalid User', 'INVALID_TYPE'];
      
      await expect(pool.query(insertQuery, values)).rejects.toThrow();
    });
  });

  describe('Querying users by type', () => {
    beforeAll(async () => {
      // Clean up and create test users
      await pool.query('DELETE FROM users WHERE email LIKE $1', ['%query.test@example.com']);
      
      const hashedPassword = await bcrypt.hash('TestPassword123!', 12);
      
      const users = [
        ['admin.query.test@example.com', 'Admin User', 'ADMIN'],
        ['org1.query.test@example.com', 'Organizer 1', 'ORGANIZADOR'],
        ['org2.query.test@example.com', 'Organizer 2', 'ORGANIZADOR'],
        ['user1.query.test@example.com', 'Regular User 1', 'USUARIO'],
        ['user2.query.test@example.com', 'Regular User 2', 'USUARIO']
      ];

      for (const [email, name, userType] of users) {
        await pool.query(
          'INSERT INTO users (email, password, name, user_type, created_at, updated_at) VALUES ($1, $2, $3, $4, NOW(), NOW())',
          [email, hashedPassword, name, userType]
        );
      }
    });

    afterAll(async () => {
      // Clean up test users
      await pool.query('DELETE FROM users WHERE email LIKE $1', ['%query.test@example.com']);
    });

    it('should filter users by ADMIN type', async () => {
      const result = await pool.query(
        'SELECT email, name, user_type FROM users WHERE user_type = $1 AND email LIKE $2',
        ['ADMIN', '%query.test@example.com']
      );

      expect(result.rows).toHaveLength(1);
      expect(result.rows[0].user_type).toBe('ADMIN');
      expect(result.rows[0].email).toBe('admin.query.test@example.com');
    });

    it('should filter users by ORGANIZADOR type', async () => {
      const result = await pool.query(
        'SELECT email, name, user_type FROM users WHERE user_type = $1 AND email LIKE $2 ORDER BY email',
        ['ORGANIZADOR', '%query.test@example.com']
      );

      expect(result.rows).toHaveLength(2);
      result.rows.forEach(user => {
        expect(user.user_type).toBe('ORGANIZADOR');
      });
    });

    it('should filter users by USUARIO type', async () => {
      const result = await pool.query(
        'SELECT email, name, user_type FROM users WHERE user_type = $1 AND email LIKE $2 ORDER BY email',
        ['USUARIO', '%query.test@example.com']
      );

      expect(result.rows).toHaveLength(2);
      result.rows.forEach(user => {
        expect(user.user_type).toBe('USUARIO');
      });
    });

    it('should count users by type efficiently', async () => {
      const result = await pool.query(`
        SELECT user_type, COUNT(*) as count 
        FROM users 
        WHERE email LIKE $1 
        GROUP BY user_type 
        ORDER BY user_type
      `, ['%query.test@example.com']);

      expect(result.rows).toHaveLength(3);
      
      const counts = result.rows.reduce((acc, row) => {
        acc[row.user_type] = parseInt(row.count);
        return acc;
      }, {} as Record<string, number>);

      expect(counts.ADMIN).toBe(1);
      expect(counts.ORGANIZADOR).toBe(2);
      expect(counts.USUARIO).toBe(2);
    });
  });
});