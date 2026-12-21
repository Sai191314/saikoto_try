'use strict';

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('./config');
const store = require('./store');
const { isValidUuid } = require('./validation');

/* -------------------------------------------------------------------------- */
/*  Token issuance                                                            */
/* -------------------------------------------------------------------------- */

function generateAccessToken(user) {
  const payload = {
    sub: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
  };
  const token = jwt.sign(payload, config.JWT_ACCESS_SECRET, {
    algorithm: 'HS256',
    expiresIn: config.ACCESS_TOKEN_TTL,
    jwtid: crypto.randomUUID(),
  });
  return token;
}

function generateRefreshToken(user) {
  const jti = crypto.randomUUID();
  const token = jwt.sign({ sub: user.id, jti }, config.JWT_REFRESH_SECRET, {
    algorithm: 'HS256',
    expiresIn: config.REFRESH_TOKEN_TTL,
  });
  store.addRefreshToken({
    userId: user.id,
    jti,
    token,
    ttlMs: config.parseTtlMs(config.REFRESH_TOKEN_TTL),
  });
  return { token, jti };
}

function setRefreshCookie(res, token) {
  res.cookie(config.COOKIE_NAME, token, {
    httpOnly: true,
    secure: config.COOKIE_SECURE,
    sameSite: config.COOKIE_SAMESITE,
    path: '/',
    maxAge: config.parseTtlMs(config.REFRESH_TOKEN_TTL),
    domain: config.COOKIE_DOMAIN,
  });
}

function clearRefreshCookie(res) {
  res.clearCookie(config.COOKIE_NAME, {
    httpOnly: true,
    secure: config.COOKIE_SECURE,
    sameSite: config.COOKIE_SAMESITE,
    path: '/',
    domain: config.COOKIE_DOMAIN,
  });
}

/* -------------------------------------------------------------------------- */
/*  Authentication middleware                                                 */
/* -------------------------------------------------------------------------- */

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Missing or invalid Authorization header. Use: Bearer <access_token>',
    });
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, config.JWT_ACCESS_SECRET, { algorithms: ['HS256'] });
    if (store.isBlacklisted(decoded.jti)) {
      return res.status(401).json({ error: 'TOKEN_REVOKED', message: 'Access token has been revoked' });
    }
    const user = store.findUserById(decoded.sub);
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'USER_INACTIVE', message: 'User account is inactive or not found' });
    }
    req.user = user;
    req.token = token;
    req.tokenPayload = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'TOKEN_EXPIRED', message: 'Access token has expired' });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'INVALID_TOKEN', message: 'Invalid access token' });
    }
    return res.status(401).json({ error: 'AUTHENTICATION_FAILED', message: 'Authentication failed' });
  }
}

function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = null;
    req.token = null;
    req.tokenPayload = null;
    return next();
  }
  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, config.JWT_ACCESS_SECRET, { algorithms: ['HS256'] });
    if (!store.isBlacklisted(decoded.jti)) {
      const user = store.findUserById(decoded.sub);
      if (user && user.isActive) {
        req.user = user;
        req.token = token;
        req.tokenPayload = decoded;
      }
    }
  } catch (err) {
    // Ignore invalid tokens for optional auth
  }
  next();
}

/* -------------------------------------------------------------------------- */
/*  Role-based access control                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Grant access only if the user's role is exactly one of the allowed roles.
 * Usage: requireRole('admin') or requireRole('admin', 'moderator')
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'FORBIDDEN',
        message: `Insufficient role. Required one of: ${allowedRoles.join(', ')}`,
        requiredRoles: allowedRoles,
        currentRole: req.user.role,
      });
    }
    next();
  };
}

/**
 * Grant access if the user's role rank is >= the required role's rank.
 * Ranks: user(1) < moderator(2) < admin(3)
 * Usage: requireMinRole('moderator') allows moderator and admin.
 */
function requireMinRole(minRole) {
  if (!config.ROLE_RANK[minRole]) {
    throw new Error(`Unknown role: ${minRole}`);
  }
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentication required' });
    }
    const userRank = config.ROLE_RANK[req.user.role] || 0;
    const minRank = config.ROLE_RANK[minRole];
    if (userRank < minRank) {
      return res.status(403).json({
        error: 'FORBIDDEN',
        message: `Insufficient role. Required at least: ${minRole}`,
        requiredRole: minRole,
        currentRole: req.user.role,
      });
    }
    next();
  };
}

/**
 * Restrict an endpoint to owners of a resource or admins/moderators.
 * Usage: requireOwnerOrAdmin('userIdParam') where the route param holds the
 * target user's id, or pass a function(req) => targetUserId.
 */
function requireOwnerOrAdmin(idSource) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentication required' });
    }
    const targetId = typeof idSource === 'function' ? idSource(req) : req.params[idSource];
    if (!isValidUuid(targetId)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid user identifier' });
    }
    const isAdminOrMod = req.user.role === 'admin' || req.user.role === 'moderator';
    if (targetId === req.user.id || isAdminOrMod) {
      return next();
    }
    return res.status(403).json({ error: 'FORBIDDEN', message: 'You can only access your own resources' });
  };
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
  authenticateToken,
  optionalAuth,
  requireRole,
  requireMinRole,
  requireOwnerOrAdmin,
};
