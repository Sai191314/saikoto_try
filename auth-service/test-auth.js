'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { app } = require('./src/index');
const config = require('./src/config');

const BASE = `http://127.0.0.1:${config.PORT}`;

let passed = 0;
let failed = 0;
let accessToken = '';
let refreshToken = '';
let adminToken = '';
let userId = '';

function request(method, path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE);
    const opts = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
    };
    if (body) opts.headers['Content-Length'] = Buffer.byteLength(JSON.stringify(body));
    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(data || '{}') });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, body: data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function assert(condition, name) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failed++;
    console.error(`  ✗ ${name}`);
  }
}

async function main() {
  await new Promise((r) => setTimeout(r, 600)); // let server bind

  // Start from a clean file store so the suite is idempotent
  for (const file of ['users.json', 'refresh_tokens.json', 'blacklist.json']) {
    try {
      fs.rmSync(path.join(__dirname, 'data', file));
    } catch (err) {
      // file does not exist yet
    }
  }

  console.log('\n=== Role-Based Auth & JWT Microservice Tests ===\n');

  // 1. Health
  const health = await request('GET', '/auth/health');
  assert(health.status === 200 && health.body.status === 'ok', 'Health endpoint returns ok');

  // 2. Roles metadata
  const roles = await request('GET', '/auth/roles');
  assert(roles.status === 200 && roles.body.roles.some((r) => r.name === 'admin'), 'Roles endpoint lists admin role');

  // 3. Register a normal user
  const reg = await request(
    'POST',
    '/auth/register',
    { username: 'sakura_learner', email: 'sakura@example.com', password: 'Sakura1234!' }
  );
  assert(reg.status === 201, 'User registration succeeds');
  assert(reg.body.user.role === 'user', 'New user gets default role "user"');
  assert(!reg.body.user.passwordHash, 'Password hash not exposed');
  userId = reg.body.user.id;

  // 4. Register duplicate fails
  const dup = await request(
    'POST',
    '/auth/register',
    { username: 'sakura_learner', email: 'sakura@example.com', password: 'Sakura1234!' }
  );
  assert(dup.status === 409, 'Duplicate registration rejected');

  // 5. Weak password rejected
  const weak = await request('POST', '/auth/register', {
    username: 'weak_user',
    email: 'weak@example.com',
    password: 'short',
  });
  assert(weak.status === 400, 'Weak password rejected');

  // 6. Login
  const login = await request('POST', '/auth/login', {
    emailOrUsername: 'sakura@example.com',
    password: 'Sakura1234!',
  });
  assert(login.status === 200, 'Login succeeds');
  accessToken = login.body.accessToken;
  assert(!!accessToken, 'Access token issued');
  assert(login.body.user.role === 'user', 'Logged-in user role is user');
  assert(!!login.headers['set-cookie'], 'Refresh token cookie set');

  // 7. Wrong password rejected
  const badLogin = await request('POST', '/auth/login', {
    emailOrUsername: 'sakura@example.com',
    password: 'WrongPass123!',
  });
  assert(badLogin.status === 401, 'Wrong password rejected');

  // 8. GET /auth/me with token
  const me = await request('GET', '/auth/me', null, {
    Authorization: `Bearer ${accessToken}`,
  });
  assert(me.status === 200 && me.body.user.username === 'sakura_learner', '/auth/me returns current user');

  // 9. Protected route without token
  const noAuth = await request('GET', '/auth/me');
  assert(noAuth.status === 401, 'Protected route rejects missing token');

  // 10. Seed an admin (needs existing admin to test privileged registration)
  const adminId = await storeCreateAdmin();
  const adminUsers = JSON.parse(fs.readFileSync('./data/users.json', 'utf8'));
  const adminRec = adminUsers[adminId];
  adminToken = await issueAdminToken(adminRec.id);

  // 11. Admin creates a moderator
  const createMod = await request(
    'POST',
    '/auth/register',
    { username: 'moderator_mio', email: 'mio@example.com', password: 'MioPass1234!', role: 'moderator' },
    { Authorization: `Bearer ${adminToken}` }
  );
  assert(createMod.status === 201, 'Admin can register a moderator');
  assert(createMod.body.user.role === 'moderator', 'Assigned role is moderator');

  // 12. Non-admin cannot assign privileged role
  const nonAdminCreateAdmin = await request(
    'POST',
    '/auth/register',
    { username: 'evil', email: 'evil@example.com', password: 'EvilPass1234!', role: 'admin' },
    { Authorization: `Bearer ${accessToken}` }
  );
  assert(nonAdminCreateAdmin.status === 403, 'Non-admin cannot assign admin role');

  // 13. Role-based access: moderator endpoint
  const modLogin = await request('POST', '/auth/login', {
    emailOrUsername: 'mio@example.com',
    password: 'MioPass1234!',
  });
  const modToken = modLogin.body.accessToken;
  const modMe = await request('GET', '/auth/me', null, { Authorization: `Bearer ${modToken}` });
  assert(modMe.body.user.role === 'moderator', 'Moderator login works');

  // requireMinRole('moderator') tested via admin-only route below; moderator accessing admin route should fail:
  const modOnAdminRoute = await request('GET', '/auth/users', null, { Authorization: `Bearer ${modToken}` });
  assert(modOnAdminRoute.status === 403, 'Moderator denied access to admin-only route');

  // 14. Admin accesses user list
  const userList = await request('GET', '/auth/users', null, { Authorization: `Bearer ${adminToken}` });
  assert(userList.status === 200 && Array.isArray(userList.body.users), 'Admin can list users');

  // 15. Admin changes user role to admin
  const roleChange = await request(
    'PATCH',
    `/auth/users/${userId}/role`,
    { role: 'admin' },
    { Authorization: `Bearer ${adminToken}` }
  );
  assert(roleChange.status === 200, 'Admin can change user role');
  const changedMe = await request('GET', '/auth/me', null, { Authorization: `Bearer ${accessToken}` });
  // Note: old token still says user; new token would say admin. Just confirm store updated.
  const updatedUser = JSON.parse(fs.readFileSync('./data/users.json', 'utf8'))[userId];
  assert(updatedUser.role === 'admin', 'Role persisted in store');

  // 16. Refresh token rotation
  const refreshResp = await request('POST', '/auth/refresh', {}, { Cookie: `saikoto_refresh_token=${extractCookie(login)}` });
  assert(refreshResp.status === 200, 'Refresh token issues new access token');
  assert(!!refreshResp.body.accessToken, 'New access token issued on refresh');
  assert(!!refreshResp.headers['set-cookie'], 'New refresh cookie set on rotation');

  // 17. Logout
  const logout = await request('POST', '/auth/logout', null, { Authorization: `Bearer ${accessToken}` });
  assert(logout.status === 200, 'Logout succeeds');

  // 18. Deactivate user revokes sessions
  const deactivate = await request(
    'PATCH',
    `/auth/users/${userId}/deactivate`,
    null,
    { Authorization: `Bearer ${adminToken}` }
  );
  assert(deactivate.status === 200, 'Admin can deactivate user');
  const meAfterDeactivate = await request('GET', '/auth/me', null, {
    Authorization: `Bearer ` + (refreshResp.body.accessToken || accessToken),
  });
  assert(meAfterDeactivate.status === 401, 'Deactivated user cannot access protected routes');

  console.log(`\n=== Results: ${passed} passed, ${failed} failed ===`);
  process.exit(failed ? 1 : 0);
}

function storeCreateAdmin() {
  return new Promise((resolve, reject) => {
    const { hashPassword } = require('./src/store');
    hashPassword('AdminPass1234!').then((hash) => {
      const fs = require('fs');
      const users = JSON.parse(fs.readFileSync('./data/users.json', 'utf8'));
      const id = require('crypto').randomUUID();
      users[id] = {
        id,
        username: 'saikoto_admin',
        email: 'admin@example.com',
        role: 'admin',
        passwordHash: hash,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastLoginAt: null,
      };
      fs.writeFileSync('./data/users.json', JSON.stringify(users, null, 2) + '\n');
      resolve(id);
    }).catch(reject);
  });
}

function issueAdminToken(adminId) {
  return new Promise((resolve, reject) => {
    const fs = require('fs');
    const users = JSON.parse(fs.readFileSync('./data/users.json', 'utf8'));
    const user = users[adminId];
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { sub: user.id, username: user.username, email: user.email, role: user.role },
      config.JWT_ACCESS_SECRET,
      { expiresIn: config.ACCESS_TOKEN_TTL, jwtid: require('crypto').randomUUID() }
    );
    resolve(token);
  });
}

function extractCookie(loginResponse) {
  const header = loginResponse.headers['set-cookie'];
  if (!header) return '';
  const match = Array.isArray(header) ? header.find((c) => c.startsWith(`${config.COOKIE_NAME}=`)) : header;
  return match ? match.split(';')[0].split('=')[1] : '';
}

main().catch((err) => {
  console.error('Test suite crashed:', err);
  process.exit(1);
});
