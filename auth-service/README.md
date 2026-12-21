# saikoto-auth-service

Role-Based User Authentication & JWT Microservice for **SaiKoto!** — a self-contained Node.js/Express service that issues short-lived access tokens and long-lived, rotatable refresh tokens, with fine-grained role-based access control (RBAC).

## Features

- **User registration & login** with email/username + password (bcrypt-style hashing via Node `crypto.scrypt`, no native compilation)
- **JWT access tokens** (short-lived, default 15 min) + **refresh tokens** (default 7 days, HttpOnly cookie)
- **Refresh token rotation** — every refresh revokes the old token and issues a new pair (theft detection built in)
- **Role-Based Access Control (RBAC)** — roles: `user` (1), `moderator` (2), `admin` (3); `requireRole(...)` and `requireMinRole(...)` middleware
- **Token revocation** — access-token blacklist on logout; refresh-token revocation per-session or all-sessions (`logout-all`)
- **Account activation/deactivation** — deactivated users are rejected on every request and their sessions revoked
- **Rate limiting** on auth endpoints, CORS, helmet security headers
- **Zero-config file-based store** (`data/users.json`, `data/refresh_tokens.json`, `data/blacklist.json`) — no database server required

## Project structure

```
auth-service/
├── package.json
├── .env.example          # copy to .env and customize
├── README.md
├── test-auth.js          # integration test suite (npm test)
├── data/                 # created at runtime (JSON file store)
│   ├── users.json
│   ├── refresh_tokens.json
│   └── blacklist.json
└── src/
    ├── index.js          # express app + server bootstrap
    ├── config.js         # configuration & TTL parsing
    ├── store.js          # file store + password hashing + token records
    ├── middleware.js     # JWT issue/verify, auth + RBAC middleware
    └── routes.js         # /auth/* routes
```

## Quick start

```bash
cd auth-service
cp .env.example .env      # edit secrets before production use
npm install
npm start                 # or: npm run dev
```

Service listens on `http://0.0.0.0:3001` (or `$PORT`).

Run the test suite:

```bash
npm test
```

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3001` | Service port |
| `HOST` | `0.0.0.0` | Bind address |
| `JWT_ACCESS_SECRET` | *(required)* | Secret signing access tokens |
| `JWT_REFRESH_SECRET` | *(required)* | Secret signing refresh tokens |
| `ACCESS_TOKEN_TTL` | `15m` | Access token lifetime (`15m`, `1h`, `7d`, ...) |
| `REFRESH_TOKEN_TTL` | `7d` | Refresh token lifetime |
| `PASSWORD_SALT_ROUNDS` | `12` | scrypt cost factor |
| `COOKIE_NAME` | `saikoto_refresh_token` | Refresh token cookie name |
| `COOKIE_DOMAIN` | (none) | Cookie domain |
| `COOKIE_SECURE` | `false` | Send cookie only over HTTPS |
| `COOKIE_SAMESITE` | `Lax` | Cookie SameSite attribute |
| `CORS_ORIGIN` | `*` | Allowed CORS origin |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Rate-limit window (ms) |
| `RATE_LIMIT_MAX` | `50` | Max requests per window |

> **Security:** Change `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` in production. Enable `COOKIE_SECURE=true` when served over HTTPS.

## API reference

### `POST /auth/register`
Body: `{ username, email, password, role? }`

Registers a new user with the default role `user`. Only an authenticated `admin` may assign `moderator` or `admin` roles.

### `POST /auth/login`
Body: `{ emailOrUsername, password }`

Returns `{ accessToken, user, expiresIn }` and sets the HttpOnly refresh-token cookie.

### `POST /auth/refresh`
Body: `{ refreshToken? }` (or cookie `saikoto_refresh_token`)

Rotates tokens: revokes the presented refresh token, issues a new access token + refresh token cookie.

### `POST /auth/logout`
Requires `Authorization: Bearer <access_token>`.

Revokes the current refresh token, blacklists the access token, clears the cookie.

### `POST /auth/logout-all`
Requires authentication. Revokes **all** refresh tokens for the user (all devices/sessions).

### `GET /auth/me`
Requires authentication. Returns the caller's public profile.

### `GET /auth/verify`
Requires authentication. Returns `{ valid: true, user }`.

### `GET /auth/users` — `requireRole('admin')`
Lists all user profiles (password hashes stripped).

### `PATCH /auth/users/:id/role` — `requireRole('admin')`
Body: `{ role }`. Changes a user's role. Cannot change your own role.

### `PATCH /auth/users/:id/activate` / `:id/deactivate` — `requireRole('admin')`

### `GET /auth/roles`
Public metadata: available roles and their ranks.

### `GET /auth/health`
Service health check.

## Role-based middleware (for your own routes)

```js
const { requireRole, requireMinRole, requireOwnerOrAdmin } = require('./src/middleware');

// Exact role match
router.get('/admin/reports', requireRole('admin'), handler);

// Rank or higher (user=1 < moderator=2 < admin=3)
router.get('/moderation/queue', requireMinRole('moderator'), handler);

// Resource owner or staff
router.patch('/users/:userId', requireOwnerOrAdmin('userId'), handler);
```

## Frontend usage example (fetch)

```js
const API = 'http://localhost:3001';

async function login(email, password) {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    credentials: 'include',          // send/receive HttpOnly cookie
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emailOrUsername: email, password }),
  });
  const data = await res.json();
  return data; // data.accessToken, data.user
}

// Call protected endpoints
const me = await fetch(`${API}/auth/me`, {
  headers: { Authorization: `Bearer ${accessToken}` },
});
```

## Notes for integration with the existing SaiKoto! frontend

The current `assets/auth.js` is a client-side `localStorage` prototype (SHA-256 hashes, guest mode). This microservice is the server-side replacement: register/login through `/auth/*`, store the access token in memory, attach it as `Authorization: Bearer <token>`, and let the refresh-token cookie handle silent token renewal. Roles issued here (`user` / `moderator` / `admin`) can gate admin UI such as `admin-reviews.html`.
