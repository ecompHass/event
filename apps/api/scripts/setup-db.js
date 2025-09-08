#!/usr/bin/env node

const { execSync } = require('child_process');
const { logger } = require('../dist/config/logger');

async function setupDatabase() {
  try {
    console.log('🔧 Setting up database...');
    
    // Run migrations
    console.log('📊 Running database migrations...');
    execSync('npm run migrate:up', { 
      stdio: 'inherit',
      cwd: __dirname + '/..'
    });
    
    console.log('✅ Database setup completed successfully!');
    console.log('💡 You can now start the API with: npm run dev');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    process.exit(1);
  }
}

// Check if we're running this script directly
if (require.main === module) {
  setupDatabase();
}

module.exports = { setupDatabase };