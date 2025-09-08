#!/usr/bin/env node

const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Database connection configuration
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'event_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password'
});

const SALT_ROUNDS = 12;

async function seedAdminUser() {
  try {
    console.log('🔧 Seeding admin user...');

    // Admin user credentials
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@e-vent.com.br';
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPassword123!';
    const adminName = process.env.ADMIN_NAME || 'Administrador E-vent';

    // Check if admin user already exists
    const existingAdmin = await pool.query(
      'SELECT id, email, user_type FROM users WHERE email = $1',
      [adminEmail.toLowerCase()]
    );

    if (existingAdmin.rows.length > 0) {
      const admin = existingAdmin.rows[0];
      if (admin.user_type === 'ADMIN') {
        console.log('✅ Admin user already exists:', admin.email);
        return;
      } else {
        // Update existing user to admin
        await pool.query(
          'UPDATE users SET user_type = $1 WHERE id = $2',
          ['ADMIN', admin.id]
        );
        console.log('✅ Existing user updated to ADMIN:', admin.email);
        return;
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(adminPassword, SALT_ROUNDS);

    // Insert admin user with force password change
    const result = await pool.query(`
      INSERT INTO users (email, password, name, user_type, force_password_change, password_changed_at, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      RETURNING id, email, name, user_type, force_password_change
    `, [adminEmail.toLowerCase(), hashedPassword, adminName, 'ADMIN', true, null]);

    const admin = result.rows[0];
    
    console.log('✅ Admin user created successfully!');
    console.log('📧 Email:', admin.email);
    console.log('👤 Name:', admin.name);
    console.log('🔑 User Type:', admin.user_type);
    console.log('🔒 Force Password Change:', admin.force_password_change);
    console.log('');
    console.log('🔐 Credentials:');
    console.log('   Email:', adminEmail);
    console.log('   Password:', adminPassword);
    console.log('');
    console.log('⚠️  SECURITY: Admin will be forced to change password on first login!');
    console.log('⚠️  IMPORTANT: The system will require password change before accessing admin features!');

  } catch (error) {
    console.error('❌ Failed to seed admin user:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Check if we're running this script directly
if (require.main === module) {
  seedAdminUser();
}

module.exports = { seedAdminUser };