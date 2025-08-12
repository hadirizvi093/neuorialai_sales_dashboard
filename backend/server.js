const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const { createServer } = require('http');
const { Server } = require('socket.io');
require('express-async-errors');
require('dotenv').config();

const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/auth');
const leadRoutes = require('./routes/leads');
const callRoutes = require('./routes/calls');
const webhookRoutes = require('./routes/webhooks');
const adminRoutes = require('./routes/admin');
const metricsRoutes = require('./routes/metrics');

// Import real-time services
const realtimeCallerService = require('./services/realtimeCallerService');
const aiService = require('./services/aiService');
const elevenLabsService = require('./services/elevenLabsService');
const speechToTextService = require('./services/speechToTextService');

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling']
});

// Trust proxy for rate limiting behind reverse proxy
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Compression middleware
app.use(compression());

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    error: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files (for audio uploads)
app.use('/uploads', express.static('uploads'));

// Make io available to routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Health check endpoint with service status
app.get('/health', async (req, res) => {
  try {
    const healthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
      services: {
        mongodb: mongoose.connection.readyState === 1,
        realtimeCaller: realtimeCallerService.getActiveCallsCount() >= 0,
        aiService: !!process.env.OPENAI_API_KEY,
        elevenLabs: !!process.env.ELEVENLABS_API_KEY,
        twilio: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN)
      },
      performance: process.env.ENABLE_PERFORMANCE_MONITORING === 'true' 
        ? realtimeCallerService.getGlobalPerformanceStats() 
        : null
    };

    // Check if any critical services are down
    const criticalServices = ['mongodb', 'aiService', 'twilio'];
    const failedServices = criticalServices.filter(service => !healthStatus.services[service]);
    
    if (failedServices.length > 0) {
      healthStatus.status = 'degraded';
      healthStatus.failedServices = failedServices;
    }

    res.status(healthStatus.status === 'healthy' ? 200 : 503).json(healthStatus);
  } catch (error) {
    logger.error('Health check error:', error);
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/calls', callRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/metrics', metricsRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler
app.use(errorHandler);

// Database connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error('Database connection failed:', error);
    process.exit(1);
  }
};

// Socket.IO real-time event handling
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);
  
  socket.on('join:room', (data) => {
    socket.join(data.room);
    logger.info(`Socket ${socket.id} joined room: ${data.room}`);
  });
  
  socket.on('leave:room', (data) => {
    socket.leave(data.room);
    logger.info(`Socket ${socket.id} left room: ${data.room}`);
  });

  // Handle real-time call monitoring
  socket.on('monitor:call', (data) => {
    socket.join(`call:${data.callId}`);
    logger.info(`Socket ${socket.id} monitoring call: ${data.callId}`);
  });

  socket.on('unmonitor:call', (data) => {
    socket.leave(`call:${data.callId}`);
    logger.info(`Socket ${socket.id} stopped monitoring call: ${data.callId}`);
  });
  
  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });
});

// Real-time service event listeners
realtimeCallerService.on('call:started', (data) => {
  io.emit('call:started', data);
  logger.info(`Real-time event: call started ${data.callId}`);
});

realtimeCallerService.on('call:update', (data) => {
  io.to(`call:${data.callId}`).emit('call:update', data);
  io.emit('call:status_change', data);
});

realtimeCallerService.on('call:ended', (data) => {
  io.to(`call:${data.callId}`).emit('call:ended', data);
  io.emit('call:ended', data);
});

realtimeCallerService.on('call:interrupted', (data) => {
  io.to(`call:${data.callId}`).emit('call:interrupted', data);
});

// Initialize services
const initializeServices = async () => {
  try {
    logger.info('Initializing real-time services...');
    
    // Validate configurations
    if (process.env.OPENAI_API_KEY) {
      logger.info('✓ OpenAI API configured');
    } else {
      logger.warn('⚠ OpenAI API key not configured');
    }

    if (process.env.ELEVENLABS_API_KEY) {
      await elevenLabsService.validateConfig();
      logger.info('✓ ElevenLabs API configured');
    } else {
      logger.warn('⚠ ElevenLabs API key not configured');
    }

    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
      logger.info('✓ Twilio API configured');
    } else {
      logger.warn('⚠ Twilio API not configured');
    }

    await speechToTextService.validateConfig();
    logger.info('✓ Speech-to-text service initialized');

    logger.info('✓ All real-time services initialized successfully');
    
    // Start performance monitoring if enabled
    if (process.env.ENABLE_PERFORMANCE_MONITORING === 'true') {
      setInterval(() => {
        const stats = realtimeCallerService.getGlobalPerformanceStats();
        io.emit('performance:stats', stats);
        
        if (stats.averageResponseTime > 500) {
          logger.warn(`Performance warning: Average response time ${stats.averageResponseTime}ms exceeds 500ms target`);
        }
      }, 10000); // Emit performance stats every 10 seconds
      
      logger.info('✓ Performance monitoring enabled');
    }

  } catch (error) {
    logger.error('Service initialization error:', error);
  }
};

// Graceful shutdown
const gracefulShutdown = async (signal) => {
  logger.info(`${signal} received. Starting graceful shutdown...`);
  
  try {
    // Close Socket.IO connections
    io.close(() => {
      logger.info('Socket.IO server closed');
    });

    // End all active calls
    const activeCalls = realtimeCallerService.getAllActiveCalls();
    for (const call of activeCalls) {
      await realtimeCallerService.endCall(call.callId, 'server_shutdown');
    }
    logger.info(`Ended ${activeCalls.length} active calls`);

    // Close HTTP server
    server.close(() => {
      logger.info('HTTP server closed');
    });

    // Close database connection
    await mongoose.connection.close();
    logger.info('Database connection closed');

    logger.info('Graceful shutdown completed');
    process.exit(0);
  } catch (error) {
    logger.error('Error during graceful shutdown:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Promise Rejection:', err);
  gracefulShutdown('UNHANDLED_REJECTION');
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

// Start server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectDB();
    await initializeServices();
    
    server.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
      logger.info(`📊 Health check available at http://localhost:${PORT}/health`);
      logger.info(`🔥 Real-time conversational AI system ready!`);
      logger.info(`⚡ Target response time: ${process.env.TARGET_RESPONSE_TIME_MS || 500}ms`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = { app, io, server };