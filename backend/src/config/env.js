import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
  adminPassword: process.env.ADMIN_PASSWORD || 'admin123', // Should be hashed in production
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};

export default config;
