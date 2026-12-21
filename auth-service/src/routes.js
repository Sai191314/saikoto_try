'use strict';

const express = require('express');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const config = require('./config');
const store = require('./store');
const {
  isPlainObject,
  hasUnsafeKeys,
  isValidUuid,
  validateRegistrationInput,
  validateLoginInput,
  validateProfileUpdateInput,
  validateProgressPayload,
  validateQuizSubmission,
  validateMockTestSubmission,
  validateUserListQuery,
} = require('./validation');
const {
  authenticateToken,
  optionalAuth,
  requireRole,
  requireMinRole,
  requireOwnerOrAdmin,
  generateAccessToken,
  generateRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
} = require('./middleware');

const router = express.Router();

/* -------------------------------------------------------------------------- */
/*  Rate limiters for auth endpoints                                          */
/* -------------------------------------------------------------------------- */

const authLimiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'RATE_LIMITED',
    message: 'Too many requests. Please try again later.',
  },
});

const strictAuthLimiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.AUTH_STRICT_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'RATE_LIMITED',
    message: 'Too many authentication attempts. Please try again later.',
  },
});

/* -------------------------------------------------------------------------- */
/*  Routes                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * POST /auth/register
 * Body: { username, email, password, fullName?, role? }
 * Privileged roles (moderator/admin) require an authenticated admin caller.
 */
router.post('/auth/register', strictAuthLimiter, optionalAuth, async (req, res) => {
  try {
    const { errors, data } = validateRegistrationInput(req.body);
    if (errors.length) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', errors });
    }

    let effectiveRole = config.DEFAULT_ROLE;
    if (data.role !== undefined) {
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
          error: 'FORBIDDEN',
          message: 'Only administrators can assign privileged roles',
        });
      }
      if (!config.ROLES.includes(data.role)) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', message: `Invalid role. Allowed: ${config.ROLES.join(', ')}` });
      }
      effectiveRole = data.role;
    }

    const user = await store.createUser({
      username: data.username,
      email: data.email,
      password: data.password,
      role: effectiveRole,
      fullName: data.fullName,
    });
    return res.status(201).json({
      error: null,
      message: 'User registered successfully',
      user,
    });
  } catch (err) {
    if (err.message === 'USERNAME_EXISTS') {
      return res.status(409).json({ error: 'USERNAME_EXISTS', message: 'Username is already taken' });
    }
    if (err.message === 'EMAIL_EXISTS') {
      return res.status(409).json({ error: 'EMAIL_EXISTS', message: 'Email is already registered' });
    }
    if (err.message === 'INVALID_PASSWORD') {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid password' });
    }
    throw err;
  }
});

/**
 * POST /auth/login
 * Body: { emailOrUsername, password }
 * Issues short-lived access token + long-lived refresh token (HttpOnly cookie).
 */
router.post('/auth/login', strictAuthLimiter, async (req, res) => {
  try {
    const { error, data } = validateLoginInput(req.body);
    if (error) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: error });
    }

    const user = store.findUserByEmail(data.emailOrUsername) || store.findUserByUsername(data.emailOrUsername);
    if (!user) {
      return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Invalid email/username or password' });
    }
    if (!user.isActive) {
      return res.status(403).json({ error: 'ACCOUNT_INACTIVE', message: 'Account is deactivated' });
    }

    const passwordMatch = await store.verifyPassword(data.password, user.passwordHash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Invalid email/username or password' });
    }

    // Transparently upgrade any legacy scrypt hashes to Argon2id on successful login
    await store.upgradePasswordHashIfNeeded(user.id, data.password, user.passwordHash);
    await store.recordLogin(user.id);
    const freshUser = store.findUserById(user.id) || user;
    const publicUser = store.stripSensitive(freshUser);
    const accessToken = generateAccessToken(publicUser);
    const { token: refreshToken } = generateRefreshToken(publicUser);

    setRefreshCookie(res, refreshToken);

    return res.json({
      error: null,
      message: 'Login successful',
      accessToken,
      user: publicUser,
      expiresIn: config.parseTtlMs(config.ACCESS_TOKEN_TTL),
    });
  } catch (err) {
    throw err;
  }
});

/**
 * POST /auth/refresh
 * Body: { refreshToken? }  (or sent via HttpOnly cookie saikoto_refresh_token)
 * Rotates refresh tokens: old one revoked, new access + refresh issued.
 */
router.post('/auth/refresh', authLimiter, async (req, res) => {
  try {
    const bodyToken = isPlainObject(req.body) && typeof req.body.refreshToken === 'string' ? req.body.refreshToken : null;
    const cookieToken = req.cookies && typeof req.cookies[config.COOKIE_NAME] === 'string' ? req.cookies[config.COOKIE_NAME] : null;
    const refreshToken = bodyToken || cookieToken;
    if (!refreshToken) {
      return res.status(401).json({ error: 'MISSING_REFRESH_TOKEN', message: 'Refresh token is required' });
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET, { algorithms: ['HS256'] });
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'REFRESH_TOKEN_EXPIRED', message: 'Refresh token has expired' });
      }
      return res.status(401).json({ error: 'INVALID_REFRESH_TOKEN', message: 'Invalid refresh token' });
    }

    const record = store.findRefreshToken(decoded.jti, refreshToken);
    if (!record || record.revokedAt || new Date(record.expiresAt) <= new Date()) {
      return res.status(401).json({ error: 'REFRESH_TOKEN_REVOKED', message: 'Refresh token is invalid or revoked' });
    }

    const user = store.findUserById(record.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'USER_INACTIVE', message: 'User account is inactive or not found' });
    }

    // Rotate: revoke old refresh token, issue new pair
    store.revokeRefreshToken(decoded.jti, refreshToken);
    const publicUser = store.stripSensitive(user);
    const accessToken = generateAccessToken(publicUser);
    const { token: newRefreshToken, jti: newJti } = generateRefreshToken(publicUser);

    setRefreshCookie(res, newRefreshToken);

    return res.json({
      error: null,
      message: 'Token refreshed',
      accessToken,
      user: publicUser,
      expiresIn: config.parseTtlMs(config.ACCESS_TOKEN_TTL),
    });
  } catch (err) {
    throw err;
  }
});

/**
 * POST /auth/logout
 * Revokes the current refresh token and blacklists the current access token.
 */
router.post('/auth/logout', authenticateToken, async (req, res) => {
  try {
    const refreshToken = req.cookies && req.cookies[config.COOKIE_NAME];
    if (refreshToken && typeof refreshToken === 'string') {
      try {
        const decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET, { algorithms: ['HS256'] });
        store.revokeRefreshToken(decoded.jti, refreshToken);
      } catch (err) {
        // Token already invalid; nothing to revoke
      }
    }
    clearRefreshCookie(res);

    // Blacklist the access token for the remainder of its short life
    if (req.tokenPayload && req.tokenPayload.jti && req.tokenPayload.exp) {
      store.addToBlacklist(req.tokenPayload.jti, req.tokenPayload.exp);
    }

    return res.json({ error: null, message: 'Logged out successfully' });
  } catch (err) {
    throw err;
  }
});

/**
 * POST /auth/logout-all
 * Revokes all refresh tokens for the authenticated user (all sessions).
 */
router.post('/auth/logout-all', authenticateToken, async (req, res) => {
  store.revokeAllUserRefreshTokens(req.user.id);
  clearRefreshCookie(res);
  if (req.tokenPayload && req.tokenPayload.jti && req.tokenPayload.exp) {
    store.addToBlacklist(req.tokenPayload.jti, req.tokenPayload.exp);
  }
  return res.json({ error: null, message: 'All sessions logged out' });
});

/**
 * GET /auth/me
 * Returns the authenticated user's public profile.
 */
router.get('/auth/me', authenticateToken, (req, res) => {
  return res.json({ error: null, user: store.stripSensitive(req.user) });
});

/**
 * PATCH /auth/me
 * Allows an authenticated user to update ONLY their own fullName and email.
 */
router.patch('/auth/me', authenticateToken, async (req, res) => {
  try {
    const { error, data } = validateProfileUpdateInput(req.body);
    if (error) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: error });
    }
    const user = await store.updateUser(req.user.id, data);
    return res.json({ error: null, message: 'Profile updated', user });
  } catch (err) {
    if (err.message === 'EMAIL_EXISTS') {
      return res.status(409).json({ error: 'EMAIL_EXISTS', message: 'Email is already registered' });
    }
    if (err.message === 'USER_NOT_FOUND') {
      return res.status(404).json({ error: 'USER_NOT_FOUND', message: 'User not found' });
    }
    throw err;
  }
});

/**
 * POST /auth/migrate-guest
 * Verifies authenticated token ownership and migrates guest learning progress
 * and eligible achievements idempotently without creating duplicate records.
 */
router.post('/auth/migrate-guest', authenticateToken, async (req, res) => {
  try {
    if (!isPlainObject(req.body) || hasUnsafeKeys(req.body)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid migration payload' });
    }
    const { guestSessionId, progress, achievements } = req.body;
    if (!guestSessionId || typeof guestSessionId !== 'string' || guestSessionId.trim().length === 0 || guestSessionId.length > 128) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Valid guestSessionId is required' });
    }
    if (progress !== undefined && (!isPlainObject(progress) || hasUnsafeKeys(progress))) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid progress object' });
    }
    if (achievements !== undefined && (!isPlainObject(achievements) || hasUnsafeKeys(achievements))) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid achievements object' });
    }
    const result = await store.migrateGuestProgress(req.user.id, {
      guestSessionId: guestSessionId.trim(),
      progress: progress || {},
      achievements: achievements || {},
    });
    return res.json({
      error: null,
      verified: true,
      alreadyMigrated: result.alreadyMigrated,
      user: result.user,
    });
  } catch (err) {
    if (err.message === 'INVALID_GUEST_SESSION') {
      return res.status(400).json({ error: 'INVALID_GUEST_SESSION', message: 'Invalid guest session identifier' });
    }
    if (err.message === 'USER_NOT_FOUND') {
      return res.status(404).json({ error: 'USER_NOT_FOUND', message: 'User not found' });
    }
    throw err;
  }
});

/**
 * GET /auth/progress
 * Returns the authenticated user's learning progress and vocabulary mastery.
 */
router.get('/auth/progress', authenticateToken, (req, res) => {
  return res.json({
    error: null,
    learningProgress: req.user.learningProgress || {},
    achievements: req.user.achievements || {},
  });
});

/**
 * PUT /auth/progress
 * Validates and persists bounded learning progress & vocabulary mastery updates
 * strictly for the authenticated user (never trusts client userId).
 */
router.put('/auth/progress', authenticateToken, async (req, res) => {
  const { error, data } = validateProgressPayload(req.body);
  if (error) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: error });
  }
  const result = await store.updateLearningProgress(req.user.id, data);
  return res.json({ error: null, ...result });
});

/**
 * POST /auth/quizzes/submit
 * Validates quiz submission and updates verified user stats & achievements.
 */
router.post('/auth/quizzes/submit', authenticateToken, async (req, res) => {
  const { error, data } = validateQuizSubmission(req.body);
  if (error) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: error });
  }
  const result = await store.recordQuizSubmission(req.user.id, data);
  return res.status(201).json({ error: null, ...result });
});

/**
 * POST /auth/mock-tests/submit
 * Validates mock test results and updates perfectMockTests & achievements server-side.
 */
router.post('/auth/mock-tests/submit', authenticateToken, async (req, res) => {
  const { error, data } = validateMockTestSubmission(req.body);
  if (error) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: error });
  }
  const result = await store.recordMockTestSubmission(req.user.id, data);
  return res.status(201).json({ error: null, ...result });
});

/**
 * GET /auth/achievements
 * Returns authenticated user's unlocked achievements.
 */
router.get('/auth/achievements', authenticateToken, (req, res) => {
  return res.json({
    error: null,
    achievements: req.user.achievements || {},
  });
});

/**
 * POST /auth/achievements/evaluate
 * Evaluates achievement unlock conditions server-side against stored progress.
 */
router.post('/auth/achievements/evaluate', authenticateToken, async (req, res) => {
  const result = await store.evaluateUserAchievements(req.user.id);
  return res.json({ error: null, ...result });
});

/**
 * GET /auth/verify
 * Returns whether the access token is valid.
 */
router.get('/auth/verify', authenticateToken, (req, res) => {
  return res.json({
    error: null,
    valid: true,
    user: store.stripSensitive(req.user),
  });
});

/**
 * GET /auth/users
 * List all users (admin only) with strict sort/filter allowlist.
 */
router.get('/auth/users', authenticateToken, requireRole('admin'), (req, res) => {
  const { error, data } = validateUserListQuery(req.query, config.ROLES);
  if (error) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: error });
  }
  const users = store.listUsers(data);
  return res.json({ error: null, users, count: users.length });
});

/**
 * GET /auth/users/:id
 * Restricted strictly to the resource owner or admin/moderator.
 */
router.get('/auth/users/:id', authenticateToken, requireOwnerOrAdmin('id'), (req, res) => {
  const user = store.findUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'USER_NOT_FOUND', message: 'User not found' });
  }
  return res.json({ error: null, user: store.stripSensitive(user) });
});

/**
 * PATCH /auth/users/:id/role
 * Change a user's role (admin only).
 */
router.patch('/auth/users/:id/role', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    if (!isValidUuid(req.params.id)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid user ID format' });
    }
    if (!isPlainObject(req.body) || hasUnsafeKeys(req.body)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid request payload' });
    }
    const { role } = req.body;
    if (typeof role !== 'string' || !config.ROLES.includes(role)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: `Invalid role. Allowed: ${config.ROLES.join(', ')}` });
    }
    if (req.params.id === req.user.id && role !== req.user.role) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'You cannot change your own role' });
    }
    const user = await store.setUserRole(req.params.id, role);
    return res.json({ error: null, message: 'Role updated', user });
  } catch (err) {
    if (err.message === 'USER_NOT_FOUND') {
      return res.status(404).json({ error: 'USER_NOT_FOUND', message: 'User not found' });
    }
    throw err;
  }
});

/**
 * PATCH /auth/users/:id/activate | :id/deactivate
 * Admin only.
 */
router.patch('/auth/users/:id/activate', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    if (!isValidUuid(req.params.id)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid user ID format' });
    }
    const user = await store.activateUser(req.params.id);
    return res.json({ error: null, message: 'User activated', user });
  } catch (err) {
    if (err.message === 'USER_NOT_FOUND') {
      return res.status(404).json({ error: 'USER_NOT_FOUND', message: 'User not found' });
    }
    throw err;
  }
});

router.patch('/auth/users/:id/deactivate', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    if (!isValidUuid(req.params.id)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid user ID format' });
    }
    const user = await store.deactivateUser(req.params.id);
    store.revokeAllUserRefreshTokens(req.params.id);
    return res.json({ error: null, message: 'User deactivated', user });
  } catch (err) {
    if (err.message === 'USER_NOT_FOUND') {
      return res.status(404).json({ error: 'USER_NOT_FOUND', message: 'User not found' });
    }
    throw err;
  }
});

/**
 * GET /auth/roles
 * List available roles (public metadata).
 */
router.get('/auth/roles', (req, res) => {
  return res.json({
    error: null,
    roles: config.ROLES.map((r) => ({ name: r, rank: config.ROLE_RANK[r] })),
    defaultRole: config.DEFAULT_ROLE,
  });
});

/**
 * GET /auth/health
 */
router.get('/auth/health', (req, res) => {
  return res.json({
    error: null,
    service: 'saikoto-auth-service',
    status: 'ok',
    time: new Date().toISOString(),
  });
});

module.exports = router;
