'use strict';

const USERNAME_RE = /^[a-zA-Z0-9_.-]{3,30}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 128;

const RESERVED_USERNAMES = new Set(['guest', 'traveler', '__proto__', 'constructor', 'prototype']);
const ALLOWED_JLPT_LEVELS = new Set(['N5', 'N4', 'N3', 'N2', 'N1']);
const ALLOWED_QUIZ_TOPICS = new Set([
  'hiragana',
  'katakana',
  'kanji',
  'vocabulary',
  'grammar',
  'particles',
  'listening',
  'reading',
  'general',
]);
const ALLOWED_USER_SORT_FIELDS = new Set(['createdAt', 'username', 'role', 'lastLoginAt']);
const ALLOWED_SORT_ORDERS = new Set(['asc', 'desc']);
const ALLOWED_ACHIEVEMENT_IDS = new Set([
  'fuji_guardian',
  'ryujin',
  'tsuru_spirit',
  'oni_slayer',
  'hoo',
  'koi_ascendant',
  'daruma_resolve',
  'byakko',
]);

const PROGRESS_BOUNDS = {
  xp: { min: 0, max: 10_000_000 },
  level: { min: 1, max: 1000 },
  dayStreak: { min: 0, max: 10_000 },
  hiraganaMastered: { min: 0, max: 46 },
  katakanaMastered: { min: 0, max: 46 },
  kanjiMastered: { min: 0, max: 500 },
  vocabMastered: { min: 0, max: 10_000 },
  totalQuizzesTaken: { min: 0, max: 100_000 },
  totalStudySessions: { min: 0, max: 100_000 },
  perfectMockTests: { min: 0, max: 10_000 },
  recoveryStreakCount: { min: 0, max: 10_000 },
  n5CurriculumCompleted: { min: 0, max: 100 },
};

function isPlainObject(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
}

function hasUnsafeKeys(obj) {
  if (!isPlainObject(obj)) return true;
  return Object.keys(obj).some((k) => k === '__proto__' || k === 'constructor' || k === 'prototype');
}

function isValidUuid(id) {
  return typeof id === 'string' && UUID_RE.test(id);
}

function isNonEmptyString(val, minLen = 1, maxLen = 256) {
  return typeof val === 'string' && !val.includes('\0') && val.trim().length >= minLen && val.trim().length <= maxLen;
}

function validateBoundedInt(val, min, max) {
  return typeof val === 'number' && Number.isInteger(val) && val >= min && val <= max;
}

function validateRegistrationInput(body) {
  if (!isPlainObject(body) || hasUnsafeKeys(body)) {
    return { errors: ['Invalid request payload'], data: null };
  }

  const { username, email, password, fullName, role } = body;
  const errors = [];

  if (typeof username !== 'string' || !USERNAME_RE.test(username.trim()) || RESERVED_USERNAMES.has(username.trim().toLowerCase())) {
    errors.push('Username must be 3–30 characters (letters, numbers, _, ., -) and not reserved');
  }
  if (typeof email !== 'string' || email.trim().length > 120 || !EMAIL_RE.test(email.trim())) {
    errors.push('A valid email address is required');
  }
  if (typeof password !== 'string' || password.includes('\0') || password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
    errors.push(`Password must be ${PASSWORD_MIN}–${PASSWORD_MAX} characters`);
  }
  if (fullName !== undefined) {
    if (!isNonEmptyString(fullName, 2, 60)) {
      errors.push('Full name must be 2–60 characters');
    }
  }
  if (role !== undefined && typeof role !== 'string') {
    errors.push('Role must be a string');
  }

  if (errors.length > 0) return { errors, data: null };

  return {
    errors: [],
    data: {
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password,
      fullName: fullName !== undefined ? fullName.trim() : username.trim(),
      role,
    },
  };
}

function validateLoginInput(body) {
  if (!isPlainObject(body) || hasUnsafeKeys(body)) {
    return { error: 'Invalid login payload', data: null };
  }
  const { emailOrUsername, password } = body;
  if (typeof emailOrUsername !== 'string' || typeof password !== 'string') {
    return { error: 'emailOrUsername and password must be strings', data: null };
  }
  const trimmedIdentifier = emailOrUsername.trim();
  if (!trimmedIdentifier || trimmedIdentifier.length > 120 || !password || password.length > PASSWORD_MAX || password.includes('\0')) {
    return { error: 'Valid emailOrUsername and password are required', data: null };
  }
  return {
    error: null,
    data: { emailOrUsername: trimmedIdentifier, password },
  };
}

function validateProfileUpdateInput(body) {
  if (!isPlainObject(body) || hasUnsafeKeys(body)) {
    return { error: 'Invalid profile update payload', data: null };
  }
  const allowedKeys = new Set(['fullName', 'email']);
  for (const key of Object.keys(body)) {
    if (!allowedKeys.has(key)) {
      return { error: `Field "${key}" cannot be updated on profile`, data: null };
    }
  }
  const updates = {};
  if (body.fullName !== undefined) {
    if (!isNonEmptyString(body.fullName, 2, 60)) {
      return { error: 'Full name must be 2–60 characters', data: null };
    }
    updates.fullName = body.fullName.trim();
  }
  if (body.email !== undefined) {
    if (typeof body.email !== 'string' || body.email.trim().length > 120 || !EMAIL_RE.test(body.email.trim())) {
      return { error: 'A valid email address is required', data: null };
    }
    updates.email = body.email.trim().toLowerCase();
  }
  if (Object.keys(updates).length === 0) {
    return { error: 'No valid profile fields provided', data: null };
  }
  return { error: null, data: updates };
}

function validateProgressPayload(body) {
  if (!isPlainObject(body) || hasUnsafeKeys(body)) {
    return { error: 'Invalid learning progress payload', data: null };
  }
  const sanitized = {};
  for (const [key, value] of Object.entries(body)) {
    const bounds = PROGRESS_BOUNDS[key];
    if (!bounds) {
      return { error: `Unknown progress field: ${key}`, data: null };
    }
    if (!validateBoundedInt(value, bounds.min, bounds.max)) {
      return { error: `${key} must be an integer between ${bounds.min} and ${bounds.max}`, data: null };
    }
    sanitized[key] = value;
  }
  if (Object.keys(sanitized).length === 0) {
    return { error: 'At least one progress field is required', data: null };
  }
  return { error: null, data: sanitized };
}

function validateQuizSubmission(body) {
  if (!isPlainObject(body) || hasUnsafeKeys(body)) {
    return { error: 'Invalid quiz submission payload', data: null };
  }
  const { topic, totalQuestions, correctAnswers } = body;
  if (typeof topic !== 'string' || !ALLOWED_QUIZ_TOPICS.has(topic.trim().toLowerCase())) {
    return { error: 'Invalid quiz topic', data: null };
  }
  if (!validateBoundedInt(totalQuestions, 1, 200)) {
    return { error: 'totalQuestions must be an integer between 1 and 200', data: null };
  }
  if (!validateBoundedInt(correctAnswers, 0, totalQuestions)) {
    return { error: 'correctAnswers must be an integer between 0 and totalQuestions', data: null };
  }
  return {
    error: null,
    data: {
      topic: topic.trim().toLowerCase(),
      totalQuestions,
      correctAnswers,
      scorePct: Math.round((correctAnswers / totalQuestions) * 100),
    },
  };
}

function validateMockTestSubmission(body) {
  if (!isPlainObject(body) || hasUnsafeKeys(body)) {
    return { error: 'Invalid mock test payload', data: null };
  }
  const { level, totalQuestions, correctAnswers, durationSeconds } = body;
  if (typeof level !== 'string' || !ALLOWED_JLPT_LEVELS.has(level.trim().toUpperCase())) {
    return { error: 'Invalid JLPT mock test level', data: null };
  }
  if (!validateBoundedInt(totalQuestions, 1, 200)) {
    return { error: 'totalQuestions must be an integer between 1 and 200', data: null };
  }
  if (!validateBoundedInt(correctAnswers, 0, totalQuestions)) {
    return { error: 'correctAnswers must be an integer between 0 and totalQuestions', data: null };
  }
  if (durationSeconds !== undefined && !validateBoundedInt(durationSeconds, 0, 86_400)) {
    return { error: 'durationSeconds must be an integer between 0 and 86400', data: null };
  }
  return {
    error: null,
    data: {
      level: level.trim().toUpperCase(),
      totalQuestions,
      correctAnswers,
      durationSeconds: durationSeconds !== undefined ? durationSeconds : 0,
      isPerfect: correctAnswers === totalQuestions,
      scorePct: Math.round((correctAnswers / totalQuestions) * 100),
    },
  };
}

function validateUserListQuery(query, allowedRoles) {
  const q = query || {};
  const sortBy = typeof q.sortBy === 'string' && ALLOWED_USER_SORT_FIELDS.has(q.sortBy) ? q.sortBy : 'createdAt';
  const order = typeof q.order === 'string' && ALLOWED_SORT_ORDERS.has(q.order.toLowerCase()) ? q.order.toLowerCase() : 'desc';
  let roleFilter = null;
  if (q.role !== undefined) {
    if (typeof q.role !== 'string' || !allowedRoles.includes(q.role)) {
      return { error: 'Invalid role filter', data: null };
    }
    roleFilter = q.role;
  }
  return { error: null, data: { sortBy, order, roleFilter } };
}

module.exports = {
  USERNAME_RE,
  EMAIL_RE,
  UUID_RE,
  PASSWORD_MIN,
  PASSWORD_MAX,
  ALLOWED_ACHIEVEMENT_IDS,
  PROGRESS_BOUNDS,
  isPlainObject,
  hasUnsafeKeys,
  isValidUuid,
  isNonEmptyString,
  validateBoundedInt,
  validateRegistrationInput,
  validateLoginInput,
  validateProfileUpdateInput,
  validateProgressPayload,
  validateQuizSubmission,
  validateMockTestSubmission,
  validateUserListQuery,
};
