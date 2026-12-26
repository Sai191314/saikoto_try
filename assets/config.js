/**
 * SaiKoto! Frontend Runtime Configuration
 * ---------------------------------------------------------------------------
 * Centralizes the deployed Auth Microservice base URL for Render static-site
 * hosting without embedding secrets.
 *
 * Set PRODUCTION_AUTH_API to your deployed Render Web Service URL once live
 * (for example: 'https://saikoto-auth-service.onrender.com').
 */
(function (window) {
  'use strict';

  var PRODUCTION_AUTH_API = '';

  if (typeof window.SAIKOTO_AUTH_API === 'string' && window.SAIKOTO_AUTH_API.trim()) {
    window.SAIKOTO_AUTH_API = window.SAIKOTO_AUTH_API.trim().replace(/\/+$/, '');
    return;
  }

  var host = (window.location && window.location.hostname) || '';
  var protocol = (window.location && window.location.protocol) || '';
  var isLocal = protocol === 'file:' || host === 'localhost' || host === '127.0.0.1' || host === '';

  if (isLocal) {
    window.SAIKOTO_AUTH_API = 'http://localhost:3001';
  } else if (PRODUCTION_AUTH_API) {
    window.SAIKOTO_AUTH_API = PRODUCTION_AUTH_API.replace(/\/+$/, '');
  } else {
    window.SAIKOTO_AUTH_API = '';
  }
})(window);
