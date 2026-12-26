'use strict';

const fs = require('fs');
const crypto = require('crypto');
const config = require('./config');

function ensureDataDir() {
  if (!fs.existsSync(config.DATA_DIR)) {
    fs.mkdirSync(config.DATA_DIR, { recursive: true });
  }
}

function readJsonFile(file, fallback) {
  try {
    if (!fs.existsSync(file)) return fallback;
    const raw = fs.readFileSync(file, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error(`[store] Failed to read ${file}:`, err.message);
    return fallback;
  }
}

function writeJsonFile(file, data) {
  ensureDataDir();
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

/* -------------------------------------------------------------------------- */
/*  Password hashing (Native Node Argon2id + timing-safe scrypt fallback)     */
/* -------------------------------------------------------------------------- */

function hashPassword(password) {
  return new Promise((resolve, reject) => {
    if (typeof password !== 'string' || password.length === 0 || password.length > 128) {
      return reject(new Error('INVALID_PASSWORD'));
    }
    const salt = crypto.randomBytes(16);

    if (typeof crypto.argon2 === 'function') {
      const memory = config.ARGON2_MEMORY_KIB;
      const passes = config.ARGON2_PASSES;
      const parallelism = config.ARGON2_PARALLELISM;
      const tagLength = config.ARGON2_TAG_LENGTH;

      return crypto.argon2(
        'argon2id',
        {
          message: Buffer.from(password, 'utf8'),
          nonce: salt,
          memory,
          passes,
          parallelism,
          tagLength,
        },
        (err, derivedKey) => {
          if (err) return reject(err);
          resolve(`argon2id$m=${memory},t=${passes},p=${parallelism}$${salt.toString('hex')}$${derivedKey.toString('hex')}`);
        }
      );
    }

    // Fallback for Node < 24.7 where crypto.argon2 is unavailable
    const saltHex = salt.toString('hex');
    crypto.scrypt(password, saltHex, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`scrypt$16$${saltHex}$${derivedKey.toString('hex')}`);
    });
  });
}

function verifyPassword(password, stored) {
  return new Promise((resolve, reject) => {
    if (typeof password !== 'string' || typeof stored !== 'string' || password.length > 128) {
      return resolve(false);
    }
    const parts = stored.split('$');

    // Argon2id format: argon2id$m=...,t=...,p=...$<saltHex>$<hashHex>
    if (parts.length === 4 && parts[0] === 'argon2id') {
      if (typeof crypto.argon2 !== 'function') {
        return reject(new Error('ARGON2_UNSUPPORTED_RUNTIME'));
      }
      const paramMap = Object.create(null);
      for (const pair of parts[1].split(',')) {
        const [k, v] = pair.split('=');
        if (k && v) paramMap[k] = parseInt(v, 10);
      }
      const memory = paramMap.m;
      const passes = paramMap.t;
      const parallelism = paramMap.p;
      const salt = Buffer.from(parts[2], 'hex');
      const expected = Buffer.from(parts[3], 'hex');
      if (!memory || !passes || !parallelism || salt.length < 8 || expected.length < 16) {
        return resolve(false);
      }
      return crypto.argon2(
        'argon2id',
        {
          message: Buffer.from(password, 'utf8'),
          nonce: salt,
          memory,
          passes,
          parallelism,
          tagLength: expected.length,
        },
        (err, derivedKey) => {
          if (err) return reject(err);
          if (derivedKey.length !== expected.length) return resolve(false);
          resolve(crypto.timingSafeEqual(expected, derivedKey));
        }
      );
    }

    // Legacy scrypt format: scrypt$16$<saltHex>$<hashHex>
    if (parts.length === 4 && parts[0] === 'scrypt') {
      const [, , salt, hash] = parts;
      const expected = Buffer.from(hash, 'hex');
      return crypto.scrypt(password, salt, 64, (err, derivedKey) => {
        if (err) return reject(err);
        if (derivedKey.length !== expected.length) return resolve(false);
        resolve(crypto.timingSafeEqual(expected, derivedKey));
      });
    }

    return resolve(false);
  });
}

async function upgradePasswordHashIfNeeded(id, plainPassword, currentStoredHash) {
  if (typeof crypto.argon2 !== 'function') {
    return;
  }
  if (typeof currentStoredHash === 'string' && currentStoredHash.startsWith('argon2id$')) {
    return;
  }
  const newHash = await hashPassword(plainPassword);
  const users = loadUsers();
  if (Object.prototype.hasOwnProperty.call(users, id)) {
    users[id].passwordHash = newHash;
    users[id].updatedAt = new Date().toISOString();
    saveUsers(users);
  }
}

/* -------------------------------------------------------------------------- */
/*  Users                                                                     */
/* -------------------------------------------------------------------------- */

function loadUsers() {
  const raw = readJsonFile(config.USERS_FILE, {});
  const safeMap = Object.create(null);
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const key of Object.keys(raw)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
      safeMap[key] = raw[key];
    }
  }
  return safeMap;
}

function saveUsers(users) {
  writeJsonFile(config.USERS_FILE, users);
}

function stripSensitive(user) {
  if (!user) return null;
  const { passwordHash, ...rest } = user;
  return rest;
}

function findUserByUsername(username) {
  if (typeof username !== 'string') return null;
  const users = loadUsers();
  const needle = username.trim().toLowerCase();
  return Object.values(users).find((u) => u && typeof u.username === 'string' && u.username.toLowerCase() === needle) || null;
}

function findUserByEmail(email) {
  if (typeof email !== 'string') return null;
  const users = loadUsers();
  const needle = email.trim().toLowerCase();
  return Object.values(users).find((u) => u && typeof u.email === 'string' && u.email.toLowerCase() === needle) || null;
}

function findUserById(id) {
  if (typeof id !== 'string') return null;
  const users = loadUsers();
  return Object.prototype.hasOwnProperty.call(users, id) ? users[id] : null;
}

const VALID_ACHIEVEMENT_IDS = new Set([
  'fuji_guardian',
  'ryujin',
  'tsuru_spirit',
  'oni_slayer',
  'hoo',
  'koi_ascendant',
  'daruma_resolve',
  'byakko',
]);

async function createUser({ username, email, password, role, fullName }) {
  const users = loadUsers();
  if (Object.values(users).some((u) => u.username.toLowerCase() === String(username).toLowerCase())) {
    throw new Error('USERNAME_EXISTS');
  }
  if (Object.values(users).some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
    throw new Error('EMAIL_EXISTS');
  }
  if (!config.ROLES.includes(role)) role = config.DEFAULT_ROLE;

  const id = crypto.randomUUID();
  const passwordHash = await hashPassword(password);
  const now = new Date().toISOString();
  const cleanFullName = fullName ? String(fullName).trim() : username;
  const user = {
    id,
    username,
    fullName: cleanFullName,
    email: email.toLowerCase(),
    role,
    passwordHash,
    isActive: true,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null,
    learningProgress: {
      xp: 0,
      level: 1,
      dayStreak: 1,
      hiraganaMastered: 0,
      katakanaMastered: 0,
      kanjiMastered: 0,
      vocabMastered: 0,
      totalQuizzesTaken: 0,
      totalStudySessions: 0,
      perfectMockTests: 0,
      recoveryStreakCount: 0,
      n5CurriculumCompleted: 0,
    },
    achievements: {},
    migratedGuestSessions: [],
  };
  users[id] = user;
  saveUsers(users);
  return stripSensitive(user);
}

function sanitizeNonNegativeInt(value, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.floor(num);
}

async function migrateGuestProgress(userId, { guestSessionId, progress = {}, achievements = {} }) {
  const users = loadUsers();
  const user = users[userId];
  if (!user) throw new Error('USER_NOT_FOUND');

  const sessionId = String(guestSessionId || '').trim();
  if (!sessionId || sessionId.length > 128) {
    throw new Error('INVALID_GUEST_SESSION');
  }

  if (!Array.isArray(user.migratedGuestSessions)) {
    user.migratedGuestSessions = [];
  }

  if (user.migratedGuestSessions.includes(sessionId)) {
    return {
      alreadyMigrated: true,
      user: stripSensitive(user),
    };
  }

  const currentProgress = user.learningProgress || {};
  const fields = [
    'xp',
    'level',
    'dayStreak',
    'hiraganaMastered',
    'katakanaMastered',
    'kanjiMastered',
    'vocabMastered',
    'totalQuizzesTaken',
    'totalStudySessions',
    'perfectMockTests',
    'recoveryStreakCount',
    'n5CurriculumCompleted',
  ];

  const mergedProgress = { ...currentProgress };
  for (const field of fields) {
    const existingVal = sanitizeNonNegativeInt(currentProgress[field], field === 'level' || field === 'dayStreak' ? 1 : 0);
    const incomingVal = sanitizeNonNegativeInt(progress[field], 0);
    mergedProgress[field] = Math.max(existingVal, incomingVal);
  }
  user.learningProgress = mergedProgress;

  const existingAch = user.achievements && typeof user.achievements === 'object' ? { ...user.achievements } : {};
  if (achievements && typeof achievements === 'object') {
    for (const [achId, data] of Object.entries(achievements)) {
      if (!VALID_ACHIEVEMENT_IDS.has(achId)) continue;
      if (!existingAch[achId]) {
        const ts = data && data.unlockedAt && !Number.isNaN(Date.parse(data.unlockedAt))
          ? new Date(data.unlockedAt).toISOString()
          : new Date().toISOString();
        existingAch[achId] = { unlockedAt: ts };
      }
    }
  }
  user.achievements = existingAch;
  user.migratedGuestSessions.push(sessionId);
  user.updatedAt = new Date().toISOString();

  saveUsers(users);
  return {
    alreadyMigrated: false,
    user: stripSensitive(user),
  };
}

const ALLOWED_USER_UPDATE_FIELDS = new Set(['username', 'fullName', 'email', 'role', 'isActive', 'lastLoginAt']);

async function updateUser(id, updates) {
  const users = loadUsers();
  if (!Object.prototype.hasOwnProperty.call(users, id)) {
    throw new Error('USER_NOT_FOUND');
  }
  const user = users[id];
  if (!user) throw new Error('USER_NOT_FOUND');

  const safeUpdates = Object.create(null);
  for (const [k, v] of Object.entries(updates || {})) {
    if (ALLOWED_USER_UPDATE_FIELDS.has(k)) {
      safeUpdates[k] = v;
    }
  }

  if (safeUpdates.username && safeUpdates.username.toLowerCase() !== String(user.username).toLowerCase()) {
    if (Object.values(users).some((u) => u && u.username.toLowerCase() === safeUpdates.username.toLowerCase())) {
      throw new Error('USERNAME_EXISTS');
    }
  }
  if (safeUpdates.email && safeUpdates.email.toLowerCase() !== String(user.email).toLowerCase()) {
    if (Object.values(users).some((u) => u && u.email.toLowerCase() === safeUpdates.email.toLowerCase())) {
      throw new Error('EMAIL_EXISTS');
    }
    safeUpdates.email = safeUpdates.email.toLowerCase();
  }

  Object.assign(user, safeUpdates, { updatedAt: new Date().toISOString() });
  saveUsers(users);
  return stripSensitive(user);
}

function evaluateAchievementsOnUser(user) {
  const lp = user.learningProgress || {};
  const ach = user.achievements && typeof user.achievements === 'object' ? { ...user.achievements } : {};
  const now = new Date().toISOString();
  const newlyUnlocked = [];

  const totalLessons =
    (lp.hiraganaMastered || 0) +
    (lp.katakanaMastered || 0) +
    (lp.kanjiMastered || 0) +
    (lp.vocabMastered || 0);

  const checks = [
    ['fuji_guardian', totalLessons >= 50],
    ['ryujin', (lp.dayStreak || 0) >= 30],
    ['tsuru_spirit', (lp.vocabMastered || 0) >= 100],
    ['oni_slayer', (lp.totalQuizzesTaken || 0) >= 20],
    ['hoo', (lp.perfectMockTests || 0) >= 5],
    ['koi_ascendant', (lp.totalStudySessions || 0) >= 100],
    ['daruma_resolve', (lp.recoveryStreakCount || 0) >= 1 && (lp.dayStreak || 0) >= 7],
    ['byakko', (lp.n5CurriculumCompleted || 0) >= 1],
  ];

  for (const [id, met] of checks) {
    if (met && !ach[id]) {
      ach[id] = { unlockedAt: now };
      newlyUnlocked.push(id);
    }
  }

  user.achievements = ach;
  return newlyUnlocked;
}

async function updateLearningProgress(userId, progressUpdates) {
  const users = loadUsers();
  if (!Object.prototype.hasOwnProperty.call(users, userId) || !users[userId]) {
    throw new Error('USER_NOT_FOUND');
  }
  const user = users[userId];
  const lp = user.learningProgress || {};

  for (const [field, value] of Object.entries(progressUpdates)) {
    const existing = Number.isInteger(lp[field]) ? lp[field] : (field === 'level' || field === 'dayStreak' ? 1 : 0);
    lp[field] = Math.max(existing, value);
  }
  lp.level = Math.max(lp.level || 1, Math.floor((lp.xp || 0) / 100) + 1);
  user.learningProgress = lp;

  const newlyUnlocked = evaluateAchievementsOnUser(user);
  user.updatedAt = new Date().toISOString();
  saveUsers(users);

  return {
    learningProgress: user.learningProgress,
    achievements: user.achievements,
    newlyUnlocked,
  };
}

async function recordQuizSubmission(userId, quizData) {
  const users = loadUsers();
  if (!Object.prototype.hasOwnProperty.call(users, userId) || !users[userId]) {
    throw new Error('USER_NOT_FOUND');
  }
  const user = users[userId];
  const lp = user.learningProgress || {};

  lp.totalQuizzesTaken = (lp.totalQuizzesTaken || 0) + 1;
  lp.totalStudySessions = (lp.totalStudySessions || 0) + 1;
  const xpGain = Math.min(200, Math.max(10, quizData.correctAnswers * 10));
  lp.xp = (lp.xp || 0) + xpGain;
  lp.level = Math.max(lp.level || 1, Math.floor(lp.xp / 100) + 1);
  user.learningProgress = lp;

  const newlyUnlocked = evaluateAchievementsOnUser(user);
  user.updatedAt = new Date().toISOString();
  saveUsers(users);

  return {
    xpGain,
    learningProgress: user.learningProgress,
    achievements: user.achievements,
    newlyUnlocked,
  };
}

async function recordMockTestSubmission(userId, mockData) {
  const users = loadUsers();
  if (!Object.prototype.hasOwnProperty.call(users, userId) || !users[userId]) {
    throw new Error('USER_NOT_FOUND');
  }
  const user = users[userId];
  const lp = user.learningProgress || {};

  lp.totalStudySessions = (lp.totalStudySessions || 0) + 1;
  if (mockData.isPerfect) {
    lp.perfectMockTests = (lp.perfectMockTests || 0) + 1;
  }
  const xpGain = Math.min(300, Math.max(20, mockData.correctAnswers * 15));
  lp.xp = (lp.xp || 0) + xpGain;
  lp.level = Math.max(lp.level || 1, Math.floor(lp.xp / 100) + 1);
  user.learningProgress = lp;

  const newlyUnlocked = evaluateAchievementsOnUser(user);
  user.updatedAt = new Date().toISOString();
  saveUsers(users);

  return {
    xpGain,
    isPerfect: mockData.isPerfect,
    learningProgress: user.learningProgress,
    achievements: user.achievements,
    newlyUnlocked,
  };
}

async function evaluateUserAchievements(userId) {
  const users = loadUsers();
  if (!Object.prototype.hasOwnProperty.call(users, userId) || !users[userId]) {
    throw new Error('USER_NOT_FOUND');
  }
  const user = users[userId];
  const newlyUnlocked = evaluateAchievementsOnUser(user);
  if (newlyUnlocked.length > 0) {
    user.updatedAt = new Date().toISOString();
    saveUsers(users);
  }
  return {
    achievements: user.achievements || {},
    newlyUnlocked,
  };
}

async function setUserRole(id, role) {
  if (!config.ROLES.includes(role)) throw new Error('INVALID_ROLE');
  return updateUser(id, { role });
}

async function deactivateUser(id) {
  return updateUser(id, { isActive: false });
}

async function activateUser(id) {
  return updateUser(id, { isActive: true });
}

async function recordLogin(id) {
  return updateUser(id, { lastLoginAt: new Date().toISOString() });
}

function listUsers({ sortBy = 'createdAt', order = 'desc', roleFilter = null } = {}) {
  const users = loadUsers();
  let items = Object.values(users).map(stripSensitive);
  if (roleFilter) {
    items = items.filter((u) => u.role === roleFilter);
  }
  const dir = order === 'asc' ? 1 : -1;
  const sorters = {
    createdAt: (a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')) * dir,
    username: (a, b) => String(a.username || '').localeCompare(String(b.username || '')) * dir,
    role: (a, b) => String(a.role || '').localeCompare(String(b.role || '')) * dir,
    lastLoginAt: (a, b) => String(a.lastLoginAt || '').localeCompare(String(b.lastLoginAt || '')) * dir,
  };
  const sortFn = sorters[sortBy] || sorters.createdAt;
  items.sort(sortFn);
  return items;
}

/* -------------------------------------------------------------------------- */
/*  Refresh tokens                                                            */
/* -------------------------------------------------------------------------- */

function loadRefreshTokens() {
  return readJsonFile(config.REFRESH_TOKENS_FILE, []);
}

function saveRefreshTokens(tokens) {
  writeJsonFile(config.REFRESH_TOKENS_FILE, tokens);
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function addRefreshToken({ userId, jti, token, ttlMs }) {
  const tokens = loadRefreshTokens();
  const record = {
    jti,
    userId,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + ttlMs).toISOString(),
    createdAt: new Date().toISOString(),
    revokedAt: null,
  };
  tokens.push(record);
  saveRefreshTokens(tokens);
  return record;
}

function findRefreshToken(jti, token) {
  const tokens = loadRefreshTokens();
  return tokens.find((t) => t.jti === jti && t.tokenHash === hashToken(token)) || null;
}

function revokeRefreshToken(jti, token) {
  const tokens = loadRefreshTokens();
  const record = tokens.find((t) => t.jti === jti && t.tokenHash === hashToken(token));
  if (record && !record.revokedAt) {
    record.revokedAt = new Date().toISOString();
    saveRefreshTokens(tokens);
  }
  return record;
}

function revokeAllUserRefreshTokens(userId) {
  const tokens = loadRefreshTokens();
  let changed = false;
  for (const t of tokens) {
    if (t.userId === userId && !t.revokedAt) {
      t.revokedAt = new Date().toISOString();
      changed = true;
    }
  }
  if (changed) saveRefreshTokens(tokens);
}

function pruneRefreshTokens() {
  const tokens = loadRefreshTokens();
  const now = new Date();
  const filtered = tokens.filter((t) => !t.revokedAt && new Date(t.expiresAt) > now);
  if (filtered.length !== tokens.length) saveRefreshTokens(tokens);
}

/* -------------------------------------------------------------------------- */
/*  Access token blacklist (revocation on logout)                             */
/* -------------------------------------------------------------------------- */

function loadBlacklist() {
  return readJsonFile(config.BLACKLIST_FILE, []);
}

function saveBlacklist(list) {
  writeJsonFile(config.BLACKLIST_FILE, list);
}

function isBlacklisted(jti) {
  const list = loadBlacklist();
  return list.some((e) => e.jti === jti && new Date(e.expiresAt) > new Date());
}

function addToBlacklist(jti, exp) {
  const list = loadBlacklist();
  list.push({ jti, expiresAt: new Date(exp * 1000).toISOString() });
  saveBlacklist(list);
}

function pruneBlacklist() {
  const list = loadBlacklist();
  const now = new Date();
  const filtered = list.filter((e) => new Date(e.expiresAt) > now);
  if (filtered.length !== list.length) saveBlacklist(filtered);
}

module.exports = {
  hashPassword,
  verifyPassword,
  upgradePasswordHashIfNeeded,
  findUserByUsername,
  findUserByEmail,
  findUserById,
  createUser,
  updateUser,
  migrateGuestProgress,
  updateLearningProgress,
  recordQuizSubmission,
  recordMockTestSubmission,
  evaluateUserAchievements,
  setUserRole,
  deactivateUser,
  activateUser,
  recordLogin,
  listUsers,
  stripSensitive,
  loadRefreshTokens,
  saveRefreshTokens,
  addRefreshToken,
  findRefreshToken,
  revokeRefreshToken,
  revokeAllUserRefreshTokens,
  pruneRefreshTokens,
  isBlacklisted,
  addToBlacklist,
  pruneBlacklist,
};
