// Jest setup file
// Configure test environment
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgresql://test_user:test_password@localhost:5432/test_db';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.QR_SIGNATURE_SECRET = 'test-qr-signature-secret';
process.env.PORT = '3001';