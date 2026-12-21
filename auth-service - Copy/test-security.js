'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

process.env.RATE_LIMIT_MAX = '100';
process.env.AUTH_STRICT_LIMIT_MAX = '25';
process.env.PORT = '3002';

const { app, server } = require('./src/index');
const config = require('./src/config');
const store = require('./src/store');

const BASE = `http://127.0.0.1:${config.PORT}`;

let passed = 0;
let failed = 0;

function request(method, reqPath, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(reqPath, BASE);
    const payload = (body === undefined || body === null) ? null : (typeof body === 'string' ? body : JSON.stringify(body));
    const opts = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
    };
    if (payload !== null) opts.headers['Content-Length'] = Buffer.byteLength(payload);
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
    if (payload !== null) req.write(payload);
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
  await new Promise((r) => setTimeout(r, 400));

  for (const file of ['users.json', 'refresh_tokens.json', 'blacklist.json']) {
    try {
      fs.rmSync(path.join(__dirname, 'data', file));
    } catch (err) {}
  }

  console.log('\n=== SaiKoto Security & SQLi Audit Test Suite ===\n');

  // 1. Register user A & user B
  const regA = await request('POST', '/auth/register', {
    fullName: 'Aoi Tanaka',
    username: 'aoi_sec',
    email: 'aoi_sec@example.com',
    password: 'StrongPassword!123',
  });
  assert(regA.status === 201, 'Valid user A registration succeeds');
  const userAId = regA.body.user.id;

  const regB = await request('POST', '/auth/register', {
    fullName: 'Kenji Sato',
    username: 'kenji_sec',
    email: 'kenji_sec@example.com',
    password: 'StrongPassword!456',
  });
  assert(regB.status === 201, 'Valid user B registration succeeds');
  const userBId = regB.body.user.id;

  // Verify Argon2id password hash stored (never plaintext)
  const rawUsers = JSON.parse(fs.readFileSync(config.USERS_FILE, 'utf8'));
  assert(
    typeof rawUsers[userAId].passwordHash === 'string' && rawUsers[userAId].passwordHash.startsWith('argon2id$m=19456,t=2,p=1$'),
    'Password is hashed with Argon2id (OWASP params)'
  );
  assert(!rawUsers[userAId].passwordHash.includes('StrongPassword'), 'Plaintext password is never stored');

  // 2. Login user A
  const loginA = await request('POST', '/auth/login', {
    emailOrUsername: 'aoi_sec@example.com',
    password: 'StrongPassword!123',
  });
  assert(loginA.status === 200 && !!loginA.body.accessToken, 'User A login succeeds with JWT');
  assert(!!loginA.headers['ratelimit-limit'], 'Rate limit headers are active on login');
  const tokenA = loginA.body.accessToken;

  // 3. SQL injection in login & registration
  const sqliPayloads = [
    "' OR '1'='1",
    "admin'--",
    "'; DROP TABLE saikoto_reviews;--",
    "1' UNION SELECT * FROM saikoto_admin_users--",
    { $ne: '' },
  ];
  for (let i = 0; i < sqliPayloads.length; i++) {
    const p = sqliPayloads[i];
    const sqliLogin = await request('POST', '/auth/login', { emailOrUsername: p, password: 'x' });
    assert(sqliLogin.status === 400 || sqliLogin.status === 401, `SQLi/NoSQLi login attempt #${i + 1} rejected (${sqliLogin.status})`);

    const sqliReg = await request('POST', '/auth/register', {
      username: p,
      email: 'sqli@example.com',
      password: 'StrongPassword!123',
    });
    assert(sqliReg.status === 400, `SQLi/NoSQLi registration username attempt #${i + 1} rejected (${sqliReg.status})`);
  }

  // 4. SQLi & Mass Assignment in Profile Updates
  const massAssign = await request(
    'PATCH',
    '/auth/me',
    { fullName: 'Aoi', role: 'admin' },
    { Authorization: `Bearer ${tokenA}` }
  );
  assert(massAssign.status === 400, 'Mass assignment of role in PATCH /auth/me rejected');

  const sqliProfile = await request(
    'PATCH',
    '/auth/me',
    { email: "bad'; DROP TABLE users;--" },
    { Authorization: `Bearer ${tokenA}` }
  );
  assert(sqliProfile.status === 400, 'SQLi email in PATCH /auth/me rejected');

  // 5. Auth bypass & forged JWT tests
  const forgedOldSecretToken = jwt.sign(
    { sub: userAId, username: 'aoi_sec', role: 'admin' },
    'saikoto-access-secret-change-me-in-production',
    { algorithm: 'HS256', expiresIn: '5m' }
  );
  const forgedRes = await request('GET', '/auth/users', null, {
    Authorization: `Bearer ${forgedOldSecretToken}`,
  });
  assert(forgedRes.status === 401, 'JWT signed with legacy placeholder secret is rejected');

  const algNoneHeader = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const algNoneBody = Buffer.from(JSON.stringify({ sub: userAId, role: 'admin' })).toString('base64url');
  const algNoneRes = await request('GET', '/auth/me', null, {
    Authorization: `Bearer ${algNoneHeader}.${algNoneBody}.`,
  });
  assert(algNoneRes.status === 401, 'JWT alg:none bypass attempt is rejected');

  // 6. Cross-user data access & privilege escalation
  const crossUser = await request('GET', `/auth/users/${userBId}`, null, {
    Authorization: `Bearer ${tokenA}`,
  });
  assert(crossUser.status === 403, 'User A cannot read User B profile (cross-user access blocked)');

  const privEsc = await request(
    'PATCH',
    `/auth/users/${userAId}/role`,
    { role: 'admin' },
    { Authorization: `Bearer ${tokenA}` }
  );
  assert(privEsc.status === 403, 'Non-admin cannot escalate own role');

  const badUuid = await request('GET', "/auth/users/1' OR '1'='1", null, {
    Authorization: `Bearer ${tokenA}`,
  });
  assert(badUuid.status === 400, 'SQLi in :id route parameter rejected as invalid UUID');

  // 7. Admin query parameter allowlist & SQLi prevention
  const adminUsers = JSON.parse(fs.readFileSync(config.USERS_FILE, 'utf8'));
  adminUsers[userBId].role = 'admin';
  fs.writeFileSync(config.USERS_FILE, JSON.stringify(adminUsers, null, 2));
  const loginAdmin = await request('POST', '/auth/login', {
    emailOrUsername: 'kenji_sec',
    password: 'StrongPassword!456',
  });
  const adminToken = loginAdmin.body.accessToken;

  const badSort = await request('GET', '/auth/users?sortBy=createdAt;DROP%20TABLE%20users', null, {
    Authorization: `Bearer ${adminToken}`,
  });
  assert(badSort.status === 200 || badSort.status === 400, 'Non-allowlisted sortBy safely falls back or rejects without execution');
  const badRoleFilter = await request('GET', "/auth/users?role=admin' OR '1'='1", null, {
    Authorization: `Bearer ${adminToken}`,
  });
  assert(badRoleFilter.status === 400, 'SQLi in role query parameter rejected');

  // 8. Learning progress, quizzes, mock tests & server-side achievements
  const badProg = await request(
    'PUT',
    '/auth/progress',
    { hiraganaMastered: 999999 },
    { Authorization: `Bearer ${tokenA}` }
  );
  assert(badProg.status === 400, 'Out-of-bounds learning progress rejected');

  const sqliProg = await request(
    'PUT',
    '/auth/progress',
    { xp: "100; DROP TABLE" },
    { Authorization: `Bearer ${tokenA}` }
  );
  assert(sqliProg.status === 400, 'Non-integer / SQLi progress payload rejected');

  const goodProg = await request(
    'PUT',
    '/auth/progress',
    { hiraganaMastered: 46, katakanaMastered: 10 },
    { Authorization: `Bearer ${tokenA}` }
  );
  assert(goodProg.status === 200 && goodProg.body.newlyUnlocked.includes('fuji_guardian'), 'Valid progress updates and unlocks eligible achievement server-side');

  const badQuiz = await request(
    'POST',
    '/auth/quizzes/submit',
    { topic: "hiragana' OR 1=1", totalQuestions: 10, correctAnswers: 15 },
    { Authorization: `Bearer ${tokenA}` }
  );
  assert(badQuiz.status === 400, 'Invalid quiz topic / impossible score rejected');

  const goodMock = await request(
    'POST',
    '/auth/mock-tests/submit',
    { level: 'N5', totalQuestions: 20, correctAnswers: 20, durationSeconds: 300 },
    { Authorization: `Bearer ${tokenA}` }
  );
  assert(goodMock.status === 201 && goodMock.body.isPerfect === true, 'Valid perfect mock test submission accepted');

  // 9. Guest migration ownership & idempotency
  const guestSessionId = 'guest_sec_test_123';
  const mig1 = await request(
    'POST',
    '/auth/migrate-guest',
    { guestSessionId, progress: { xp: 200, vocabMastered: 105 }, achievements: { tsuru_spirit: { unlockedAt: new Date().toISOString() }, fake_badge: {} } },
    { Authorization: `Bearer ${tokenA}` }
  );
  assert(mig1.status === 200 && mig1.body.verified === true && mig1.body.alreadyMigrated === false, 'First guest migration succeeds and verifies server-side');
  assert(mig1.body.user.achievements.tsuru_spirit && !mig1.body.user.achievements.fake_badge, 'Only valid official achievements are migrated');

  const mig2 = await request(
    'POST',
    '/auth/migrate-guest',
    { guestSessionId, progress: { xp: 999999 } },
    { Authorization: `Bearer ${tokenA}` }
  );
  assert(mig2.status === 200 && mig2.body.alreadyMigrated === true, 'Duplicate guest migration blocked idempotently');

  // 10. Malformed JSON error handling (no stack leak)
  const badJson = await request('POST', '/auth/login', '{bad json', {});
  assert(badJson.status === 400 && !JSON.stringify(badJson.body).includes('SyntaxError'), 'Malformed JSON returns generic 400 without stack trace');

  // 11. Legacy scrypt hash verification + transparent Argon2id upgrade
  const legacySalt = crypto.randomBytes(16).toString('hex');
  const legacyKey = crypto.scryptSync('LegacyPass!123', legacySalt, 64).toString('hex');
  const usersDb = JSON.parse(fs.readFileSync(config.USERS_FILE, 'utf8'));
  usersDb[userAId].passwordHash = `scrypt$16$${legacySalt}$${legacyKey}`;
  fs.writeFileSync(config.USERS_FILE, JSON.stringify(usersDb, null, 2));

  const legacyLogin = await request('POST', '/auth/login', {
    emailOrUsername: 'aoi_sec',
    password: 'LegacyPass!123',
  });
  assert(legacyLogin.status === 200, 'Legacy scrypt hash still authenticates');
  const usersAfterUpgrade = JSON.parse(fs.readFileSync(config.USERS_FILE, 'utf8'));
  assert(usersAfterUpgrade[userAId].passwordHash.startsWith('argon2id$'), 'Legacy scrypt hash transparently upgraded to Argon2id on login');

  // 12. Static checks on SQL & Git hygiene
  const sqlContent = fs.readFileSync(path.join(__dirname, '..', 'supabase_setup.sql'), 'utf8');
  assert(sqlContent.includes("SET search_path = ''"), 'supabase_setup.sql locks search_path on SECURITY DEFINER trigger');
  assert(sqlContent.includes('REVOKE ALL ON FUNCTION public.saikoto_protect_review_insert() FROM PUBLIC'), 'supabase_setup.sql revokes PUBLIC execute on trigger function');
  assert(fs.existsSync(path.join(__dirname, '..', '.gitignore')), 'Root .gitignore exists');

  // Clean up test data files
  for (const file of ['users.json', 'refresh_tokens.json', 'blacklist.json']) {
    try {
      fs.rmSync(path.join(__dirname, 'data', file));
    } catch (err) {}
  }

  console.log(`\n=== Security Audit Results: ${passed} passed, ${failed} failed ===\n`);
  server.close();
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error('Security test error:', err);
  server.close();
  process.exit(1);
});
