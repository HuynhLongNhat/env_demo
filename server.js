require('dotenv').config();

const express = require('express');
const app = express();

app.use(express.json());

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'production';

app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Dotenv Demo Application! 🚀',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/env-demo', (req, res) => {
  res.json({
    message: 'Environment Variables Demo',
    environment: {
      nodeEnv: NODE_ENV,
      port: PORT,
      database: {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        name: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD ? '***hidden***' : 'not set'
      },
      api: {
        key: process.env.API_KEY ? `${process.env.API_KEY.substring(0, 4)}...` : 'not set',
        secret: process.env.API_SECRET ? '***hidden***' : 'not set'
      },
      jwt: {
        secret: process.env.JWT_SECRET ? '***hidden***' : 'not set',
        expiresIn: process.env.JWT_EXPIRES_IN
      },
      email: {
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        user: process.env.EMAIL_USER,
        password: process.env.EMAIL_PASSWORD ? '***hidden***' : 'not set'
      }
    }
  });
});

app.get('/api/database-info', (req, res) => {
  const dbConfig = {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER
  };

  const missingVars = [];
  if (!process.env.DB_HOST) missingVars.push('DB_HOST');
  if (!process.env.DB_PORT) missingVars.push('DB_PORT');
  if (!process.env.DB_NAME) missingVars.push('DB_NAME');
  if (!process.env.DB_USER) missingVars.push('DB_USER');
  if (!process.env.DB_PASSWORD) missingVars.push('DB_PASSWORD');

  if (missingVars.length > 0) {
    return res.status(500).json({
      error: 'Missing environment variables',
      missingVariables: missingVars,
      suggestion: 'Please check your .env file'
    });
  }

  res.json({
    message: 'Database configuration loaded successfully',
    config: dbConfig,
    status: 'Ready to connect (simulated)'
  });
});

app.get('/api/config-check', (req, res) => {
  const checks = {
    port: !!process.env.PORT,
    nodeEnv: !!process.env.NODE_ENV,
    dbConfig: !!(process.env.DB_HOST && process.env.DB_NAME),
    apiKeys: !!(process.env.API_KEY && process.env.API_SECRET),
    jwtSecret: !!process.env.JWT_SECRET,
    emailConfig: !!(process.env.EMAIL_HOST && process.env.EMAIL_USER)
  };

  const allConfigured = Object.values(checks).every(check => check === true);

  res.json({
    message: 'Configuration Check',
    allConfigured,
    checks,
    recommendation: allConfigured 
      ? '✅ All environment variables are configured'
      : '⚠️ Some environment variables are not configured. Check your .env file'
  });
});

app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
    availableRoutes: [
      'GET /',
      'GET /api/env-demo',
      'GET /api/database-info',
      'GET /api/config-check'
    ]
  });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

app.listen(PORT, () => {
  console.log('=================================');
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 Environment: ${NODE_ENV}`);
  console.log(`🔗 URL: http://localhost:${PORT}`);
  console.log('=================================');
  console.log('\n📍 Available endpoints:');
  console.log(`   - GET http://localhost:${PORT}/`);
  console.log(`   - GET http://localhost:${PORT}/api/env-demo`);
  console.log(`   - GET http://localhost:${PORT}/api/database-info`);
  console.log(`   - GET http://localhost:${PORT}/api/config-check`);
  console.log('\n');
});
