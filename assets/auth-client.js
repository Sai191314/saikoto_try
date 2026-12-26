/**
 * SaiKoto! Auth Client
 * Frontend client for the Role-Based JWT Auth Microservice (auth-service/).
 *
 * Handles registration, login, session (access token in memory + sessionStorage),
 * logout, and role checks against http://localhost:3001 (override with
 * window.SAIKOTO_AUTH_API before this script loads).
 *
 * Supabase (assets/supabase.js) is still used separately for reviews.
 * This client only manages user accounts, JWTs, and roles.
 */

(function (window) {
  'use strict';

  function getApiBase() {
    if (typeof window.SAIKOTO_AUTH_API === 'string') {
      return window.SAIKOTO_AUTH_API.trim().replace(/\/+$/, '');
    }
    var host = (window.location && window.location.hostname) || '';
    var protocol = (window.location && window.location.protocol) || '';
    var isLocal = protocol === 'file:' || host === 'localhost' || host === '127.0.0.1' || host === '';
    return isLocal ? 'http://localhost:3001' : '';
  }

  var API_BASE = getApiBase();
  var TOKEN_KEY = 'saikoto_jwt_access_token';
  var accessToken = null;

  /**
   * Internal fetch wrapper that attaches the Bearer access token and
   * sends/receives the HttpOnly refresh cookie (credentials: 'include').
   */
  async function request(path, options) {
    var apiBase = getApiBase();
    if (!apiBase) {
      throw new Error('Auth API URL is not configured (set window.SAIKOTO_AUTH_API in assets/config.js).');
    }
    options = options || {};
    var headers = { 'Content-Type': 'application/json' };
    var key;
    for (key in options.headers || {}) {
      if (Object.prototype.hasOwnProperty.call(options.headers, key)) {
        headers[key] = options.headers[key];
      }
    }
    if (accessToken) {
      headers.Authorization = 'Bearer ' + accessToken;
    }

    var res = await fetch(apiBase + path, {
      method: options.method || 'GET',
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      credentials: 'include',
    });

    var data;
    try {
      data = await res.json();
    } catch (e) {
      data = {};
    }

    if (!res.ok) {
      var err = new Error(data.message || 'Request failed (' + res.status + ')');
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function persistToken(token) {
    accessToken = token || null;
    if (token) {
      try { sessionStorage.setItem(TOKEN_KEY, token); } catch (e) {}
    } else {
      try { sessionStorage.removeItem(TOKEN_KEY); } catch (e) {}
    }
  }

  /**
   * Restore a previously saved access token from sessionStorage.
   * Call this on page load so the user stays logged in across reloads.
   * Returns true if a token was restored.
   */
  function restoreSession() {
    try {
      var stored = sessionStorage.getItem(TOKEN_KEY);
      if (stored) {
        accessToken = stored;
        return true;
      }
    } catch (e) {}
    return false;
  }

  /* ── Account ── */

  async function register(creds) {
    var data = await request('/auth/register', {
      method: 'POST',
      body: {
        fullName: creds.fullName,
        username: creds.username,
        email: creds.email,
        password: creds.password,
      },
    });
    return data.user;
  }

  async function updateProfile(updates) {
    var data = await request('/auth/me', {
      method: 'PATCH',
      body: {
        fullName: updates.fullName,
        email: updates.email,
      },
    });
    return data.user;
  }

  async function migrateGuest(payload) {
    var data = await request('/auth/migrate-guest', {
      method: 'POST',
      body: payload,
    });
    return data;
  }

  async function login(emailOrUsername, password) {
    var data = await request('/auth/login', {
      method: 'POST',
      body: { emailOrUsername: emailOrUsername, password: password },
    });
    persistToken(data.accessToken || null);
    return data.user;
  }

  async function logout() {
    try {
      await request('/auth/logout', { method: 'POST' });
    } finally {
      persistToken(null);
    }
  }

  async function getMe() {
    var data = await request('/auth/me');
    return data.user;
  }

  /* ── Token accessors ── */

  function getToken() {
    return accessToken;
  }

  function setToken(token) {
    persistToken(token);
  }

  function hasToken() {
    return !!accessToken;
  }

  /* ── Role helpers ── */

  function isAdmin(user) {
    return user && user.role === 'admin';
  }

  function isModeratorOrAdmin(user) {
    return user && (user.role === 'moderator' || user.role === 'admin');
  }

  /* ── Expose globally (matches existing auth.js pattern) ── */

  window.saiKotoAuthClient = {
    API_BASE: API_BASE,
    register: register,
    login: login,
    logout: logout,
    getMe: getMe,
    updateProfile: updateProfile,
    migrateGuest: migrateGuest,
    getToken: getToken,
    setToken: setToken,
    hasToken: hasToken,
    restoreSession: restoreSession,
    isAdmin: isAdmin,
    isModeratorOrAdmin: isModeratorOrAdmin,
  };

})(window);
