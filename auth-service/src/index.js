'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const routes = require('./routes');
const config = require('./config');
const store = require('./store');

const app = express();

app.set('trust proxy', 1);

// Security middleware
app.use(helmet());
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://127.0.0.1:8765,http://localhost:5500,http://127.0.0.1:5500,http://localhost:3000')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin / non-browser requests (no Origin header) or allowlisted origins
      const normalizedOrigin = origin ? origin.replace(/\/+$/, '') : '';
      if (!origin || allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }
      return callback(new Error('CORS_NOT_ALLOWED'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '64kb' }));
app.use(cookieParser());

// Routes
app.use(routes);

// Root
app.get('/', (req, res) => {
  res.json({
    service: 'saikoto-auth-service',
    version: '1.0.0',
    status: 'ok',
    endpoints: {
      register: 'POST /auth/register',
      login: 'POST /auth/login',
      refresh: 'POST /auth/refresh',
      logout: 'POST /auth/logout',
      logoutAll: 'POST /auth/logout-all',
      me: 'GET /auth/me',
      verify: 'GET /auth/verify',
      users: 'GET /auth/users (admin)',
      roles: 'GET /auth/roles',
      health: 'GET /auth/health',
    },
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'NOT_FOUND', message: 'Route not found' });
});

// Global error handler — never expose internal stack traces or database details
app.use((err, req, res, next) => {
  if (err && err.message === 'CORS_NOT_ALLOWED') {
    return res.status(403).json({
      error: 'FORBIDDEN',
      message: 'Origin not allowed',
    });
  }
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'INVALID_JSON',
      message: 'Malformed JSON request body',
    });
  }
  console.error('[auth-service] error:', {
    method: req.method,
    path: req.path,
    code: err && err.code ? err.code : 'INTERNAL_ERROR',
    message: err && err.message ? err.message : 'Unknown error',
  });
  res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: 'Internal server error',
  });
});

const server = app.listen(config.PORT, '0.0.0.0' , () => {
  console.log(`[auth-service] listening on port ${config.PORT}`);
  store.pruneRefreshTokens();
  store.pruneBlacklist();
  setInterval(() => {
    store.pruneRefreshTokens();
    store.pruneBlacklist();
  }, 60 * 60 * 1000);
});

module.exports = { app, server };
