/**
 * API Gateway - Entry point for all microservices
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('combined'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Service URLs
const SERVICES = {
  USER_SERVICE: process.env.USER_SERVICE_URL || 'http://localhost:3001',
  PROJECT_SERVICE: process.env.PROJECT_SERVICE_URL || 'http://localhost:3002',
  GEOMETRY_SERVICE: process.env.GEOMETRY_SERVICE_URL || 'http://localhost:3003',
  RENDERING_SERVICE: process.env.RENDERING_SERVICE_URL || 'http://localhost:3004',
  EXPORT_SERVICE: process.env.EXPORT_SERVICE_URL || 'http://localhost:3005'
};

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: SERVICES
  });
});

// Proxy configuration
const proxyOptions = {
  changeOrigin: true,
  onProxyReq: (proxyReq, req, res) => {
    console.log(`[PROXY] ${req.method} ${req.path} -> ${proxyReq.path}`);
  },
  onError: (err, req, res) => {
    console.error(`[PROXY ERROR] ${err.message}`);
    res.status(500).json({
      success: false,
      error: {
        message: 'Service temporarily unavailable',
        details: err.message
      }
    });
  }
};

// Route to User Service
app.use('/api/users', createProxyMiddleware({
  ...proxyOptions,
  target: SERVICES.USER_SERVICE,
  pathRewrite: {
    '^/api/users': '/api/users'
  }
}));

// Route to Project Service
app.use('/api/projects', createProxyMiddleware({
  ...proxyOptions,
  target: SERVICES.PROJECT_SERVICE,
  pathRewrite: {
    '^/api/projects': '/api/projects'
  }
}));

// Route to Geometry Service
app.use('/api/geometry', createProxyMiddleware({
  ...proxyOptions,
  target: SERVICES.GEOMETRY_SERVICE,
  pathRewrite: {
    '^/api/geometry': '/api/geometry'
  }
}));

// Route to Rendering Service
app.use('/api/render', createProxyMiddleware({
  ...proxyOptions,
  target: SERVICES.RENDERING_SERVICE,
  pathRewrite: {
    '^/api/render': '/api/render'
  }
}));

// Route to Export Service
app.use('/api/export', createProxyMiddleware({
  ...proxyOptions,
  target: SERVICES.EXPORT_SERVICE,
  pathRewrite: {
    '^/api/export': '/api/export'
  }
}));

app.use('/api/import', createProxyMiddleware({
  ...proxyOptions,
  target: SERVICES.EXPORT_SERVICE,
  pathRewrite: {
    '^/api/import': '/api/import'
  }
}));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: 'Route not found',
      path: req.path
    }
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  res.status(err.status || 500).json({
    success: false,
    error: {
      message: err.message || 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? err.stack : undefined
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
  console.log('Service URLs:', SERVICES);
});
