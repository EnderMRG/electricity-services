const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { pool } = require('./config/database');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const requestContext = require('./middleware/requestContext');

const app = express();

// Middleware
app.use(requestContext);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  res.on('finish', () => {
    const duration = Date.now() - req.startTime;

    console.log(
      `[${req.requestId}] ${req.method} ${req.originalUrl} ` +
      `${res.statusCode} (${duration}ms)`
    );
  });

  next();
});

// Mount routes
app.use('/api/electricity', routes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 3001;

// Start server
const startServer = async () => {
  try {
    // Test database connection
    if (process.env.DB_MODE !== 'mock') {
      await pool.query('SELECT NOW()');
    }
    console.log('✅ Database connected successfully');
    
    app.listen(PORT, () => {
      console.log('='.repeat(50));
      console.log('🚀 ELECTRICITY SERVICE STARTED');
      console.log('='.repeat(50));
      console.log(`📍 Port: ${PORT}`);
      console.log(`📍 Base URL: http://localhost:${PORT}/api/electricity`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`⏰ Started at: ${new Date().toISOString()}`);
      console.log('='.repeat(50));
      console.log('\n✨ Available endpoints:');
      console.log(`   GET    ${PORT}/api/electricity/health`);
      console.log(`   GET    ${PORT}/api/electricity/connections/:connectionId`);
      console.log(`   GET    ${PORT}/api/electricity/bills/connection/:connectionId/current`);
      console.log(`   POST   ${PORT}/api/electricity/complaints`);
      console.log('\n📝 Ready to accept requests!\n');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    console.error('💡 Make sure PostgreSQL is running and .env is configured');
    process.exit(1);
  }
};

startServer();

// Graceful shutdown handlers
process.on('SIGTERM', async () => {
  console.log('\n🛑 SIGTERM signal received: closing HTTP server');
  await pool.end();
  console.log('✅ Database connections closed');
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('\n🛑 SIGINT signal received: closing HTTP server');
  await pool.end();
  console.log('✅ Database connections closed');
  process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});