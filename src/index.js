const config = require('./config/env');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { globalLimiter, authLimiter, uploadLimiter, chatLimiter } = require('./config/rateLimit');
const errorHandler = require('./middleware/errorHandler');
const supabase = require('./config/supabase');

// Import routes
const authRoutes = require('./routes/auth');
const pdfRoutes = require('./routes/pdfs');
const chatRoutes = require('./routes/chat');
const highlightRoutes = require('./routes/highlights');

const app = express();
const PORT = config.app.port;

// Security Middleware
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);
    if (config.app.frontendUrls.indexOf(origin) !== -1 || config.app.nodeEnv === 'development') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  exposedHeaders: ['Content-Type', 'Cache-Control', 'Connection'] // Important for SSE
}));

// Global Rate Limiting
app.use(globalLimiter);

// Logging
app.use(morgan(config.app.nodeEnv === 'production' ? 'combined' : 'dev'));

// Body Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/health', async (req, res) => {
  try {
    // Check Supabase connection
    const { data, error } = await supabase.from('users').select('count', { count: 'exact', head: true }).limit(1);
    
    if (error) throw error;

    res.status(200).json({
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      env: config.app.nodeEnv
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      database: 'disconnected',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/pdfs', uploadLimiter, pdfRoutes);
app.use('/api/chat', chatLimiter, chatRoutes);
app.use('/api/highlights', highlightRoutes);

// 404 Handler
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Global Error Handler
app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Server running in ${config.app.nodeEnv} mode on port ${PORT}`);
});

// Graceful Shutdown Handler
const gracefulShutdown = () => {
  console.log('SIGTERM/SIGINT signal received: closing HTTP server');
  
  // Set a timeout to force shutdown if it takes too long
  const forceShutdown = setTimeout(() => {
    console.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 30000);

  server.close(() => {
    console.log('HTTP server closed');
    clearTimeout(forceShutdown);
    process.exit(0);
  });
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

module.exports = app;
