'use strict';

const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const INSECURE_PLACEHOLDER_SECRETS = new Set([
  'saikoto-access-secret-change-me-in-production',
  'saikoto-refresh-secret-change-me-in-production',
  'changeme',
  'secret',
]);

function resolveJwtSecret(name) {
  const value = process.env[name];
  if (value && value.trim().length > 0) {
    if (IS_PRODUCTION && (INSECURE_PLACEHOLDER_SECRETS.has(value.trim()) || value.trim().length < 32)) {
      throw new Error(`Insecure ${name}: production requires a strong secret (>= 32 chars)`);
    }
    return value.trim();
  }
  if (IS_PRODUCTION) {
    throw new Error(`Missing required environment variable in production: ${name}`);
  }
  // Ephemeral cryptographically random secret per dev/test process (never hardcoded)
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Parse a TTL string like "15m", "7d", "2h", "60s" into milliseconds.
 */
function parseTtlMs(ttl) {
  const match = /^(\d+)(s|m|h|d)$/.exec(String(ttl));
  if (!match) throw new Error(`Invalid TTL value: ${ttl}`);
  const value = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return value * multipliers[unit];
}

module.exports = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  IS_PRODUCTION,
  PORT: parseInt(process.env.PORT || '3001', 10),
  HOST: process.env.HOST || '127.0.0.1',

  JWT_ACCESS_SECRET: resolveJwtSecret('JWT_ACCESS_SECRET'),
  JWT_REFRESH_SECRET: resolveJwtSecret('JWT_REFRESH_SECRET'),
  ACCESS_TOKEN_TTL: process.env.ACCESS_TOKEN_TTL || '15m',
  REFRESH_TOKEN_TTL: process.env.REFRESH_TOKEN_TTL || '7d',

  // Argon2id OWASP recommended parameters
  ARGON2_MEMORY_KIB: parseInt(process.env.ARGON2_MEMORY_KIB || '19456', 10),
  ARGON2_PASSES: parseInt(process.env.ARGON2_PASSES || '2', 10),
  ARGON2_PARALLELISM: parseInt(process.env.ARGON2_PARALLELISM || '1', 10),
  ARGON2_TAG_LENGTH: 32,

  ROLES: ['user', 'moderator', 'admin'],
  DEFAULT_ROLE: 'user',
  ROLE_RANK: { user: 1, moderator: 2, admin: 3 },

  COOKIE_NAME: process.env.COOKIE_NAME || 'saikoto_refresh_token',
  COOKIE_DOMAIN: process.env.COOKIE_DOMAIN || undefined,
  COOKIE_SECURE: process.env.COOKIE_SECURE === 'true' || IS_PRODUCTION,
  COOKIE_SAMESITE: process.env.COOKIE_SAMESITE || (IS_PRODUCTION ? 'None' : 'Lax'),

  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '20', 10),
  AUTH_STRICT_LIMIT_MAX: parseInt(process.env.AUTH_STRICT_LIMIT_MAX || '15', 10),

  parseTtlMs,

  DATA_DIR,
  USERS_FILE: path.join(DATA_DIR, 'users.json'),
  REFRESH_TOKENS_FILE: path.join(DATA_DIR, 'refresh_tokens.json'),
  BLACKLIST_FILE: path.join(DATA_DIR, 'blacklist.json'),
};
