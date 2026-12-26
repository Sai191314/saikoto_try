/**
 * SaiKoto Authentication & User Profile System
 * Supports multi-account registration, local persistence, guest mode,
 * Japanese avatar selection, unified progress tracking, guest-to-registered
 * migration, and tasteful guest upgrade prompts.
 *
 * SECURITY NOTES:
 *   - Passwords are hashed with SHA-256 (Web Crypto API) before storage in
 *     localStorage. Plaintext passwords are never written to disk.
 *   - Backward compatible: existing plaintext passwords still authenticate.
 *   - This is client-side authentication suitable for a learning prototype.
 *   - For production, migrate to Supabase Auth (server-side bcrypt/argon2,
 *     short-lived JWTs, HttpOnly cookies). Never embed service-role keys.
 *   - Supabase is configured in assets/supabase.js using the publishable
 *     anon key only (no service_role key exposed).
 */

const AVATARS = [
    { id: 'ninja', name: 'Sakura Shinobi', icon: '🌸', title: 'Shadow of the Cherry Blossom' },
    { id: 'kitsune', name: 'Kitsune Spirit', icon: '🦊', title: 'Guardian of Inari' },
    { id: 'samurai', name: 'Ronin Blade', icon: '⚔️', title: 'Wandering Swordsman' },
    { id: 'miko', name: 'Shrine Maiden', icon: '⛩️', title: 'Keeper of Sacred Whispers' },
    { id: 'sensei', name: 'Dojo Sensei', icon: '🥋', title: 'Master of the Script' },
    { id: 'shogun', name: 'Imperial Shogun', icon: '🏯', title: 'Ruler of Kanji Realms' }
];

// SHA-256 hash via Web Crypto API (never stores plaintext passwords)
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function isPasswordHash(value) {
    return typeof value === 'string' && /^[0-9a-f]{64}$/.test(value);
}

class SaiKotoAuth {
    constructor() {
        this.usersKey = 'saikoto_users_db';
        this.currentSessionKey = 'saikoto_current_user_session';
        this.guestDismissKey = 'saikoto_guest_prompt_dismissed';
        this.currentUser = null;
        this.guestPromptCount = 0;
        this.activeProfileTab = 'account';
        this.isEditingProfile = false;

        this.init();
    }

    init() {
        this.loadCurrentSession();
        this.renderAuthUI();
        this.updateStreak();
    }

    // ── Session & User Loading ──────────────────────────────

    getUsers() {
        try {
            return JSON.parse(localStorage.getItem(this.usersKey)) || {};
        } catch (e) {
            return {};
        }
    }

    saveUsers(users) {
        localStorage.setItem(this.usersKey, JSON.stringify(users));
    }

    generateGuestSessionId() {
        if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
            return `guest_${crypto.randomUUID()}`;
        }
        return `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    }

    loadCurrentSession() {
        const username = localStorage.getItem(this.currentSessionKey);
        const users = this.getUsers();
        if (username && users[username]) {
            this.currentUser = users[username];
            if (this.currentUser.isGuest && !this.currentUser.guestSessionId) {
                this.currentUser.guestSessionId = this.generateGuestSessionId();
                users[username] = this.currentUser;
                this.saveUsers(users);
            }
        } else {
            if (!users['Guest']) {
                users['Guest'] = this.createNewUserTemplate('Guest', 'guest', 'kitsune', true);
                this.saveUsers(users);
            } else if (!users['Guest'].guestSessionId) {
                users['Guest'].guestSessionId = this.generateGuestSessionId();
                this.saveUsers(users);
            }
            this.currentUser = users['Guest'];
            localStorage.setItem(this.currentSessionKey, 'Guest');
        }
    }

    createNewUserTemplate(username, passwordHash, avatarId = 'kitsune', isGuest = false, fullName = '', email = '') {
        const avatar = AVATARS.find(a => a.id === avatarId) || AVATARS[0];
        const cleanFullName = isGuest ? 'Guest Traveler' : String(fullName || '').trim();
        const cleanEmail = isGuest ? '' : String(email || '').trim().toLowerCase();
        const template = {
            username: username,
            fullName: cleanFullName || username,
            email: cleanEmail,
            password: passwordHash, // SHA-256 hash (or plaintext 'guest' for guest)
            avatar: avatar.id,
            avatarIcon: avatar.icon,
            title: avatar.title,
            isGuest: isGuest,
            xp: 0,
            level: 1,
            dayStreak: 1,
            lastStudyDate: new Date().toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
            onboarding: {
                completed: false,
                skipped: false,
                completedAt: null,
                interests: [],
                goals: [],
                level: 'beginner',
                preferences: {
                    dailyMinutes: 15,
                    learningStyle: 'visual',
                    explanationLanguage: 'english'
                }
            },
            stats: {
                hiraganaMastered: 0,
                katakanaMastered: 0,
                kanjiMastered: 0,
                vocabMastered: 0,
                quizAccuracy: 100,
                totalQuizzesTaken: 0,
                totalStudySessions: 0,
                perfectMockTests: 0,
                recoveryStreakCount: 0,
                n5CurriculumCompleted: 0,
                achievements: {},
                badges: []
            }
        };
        if (isGuest) {
            template.guestSessionId = this.generateGuestSessionId();
        } else {
            template.migratedGuestIds = [];
            template.serverVerified = false;
        }
        return template;
    }

    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
    }

    // ── Onboarding status ───────────────────────────────────

    onboardingStatus() {
        if (!this.currentUser) return 'pending';
        const onb = this.currentUser.onboarding;
        if (!onb) return 'pending';
        if (onb.completed) return 'completed';
        if (onb.skipped) return 'skipped';
        return 'pending';
    }

    reopenOnboarding() {
        // Allow user to edit preferences anytime; reset skip/completed to pending
        if (!this.currentUser) return false;
        if (!this.currentUser.onboarding) {
            this.currentUser.onboarding = {
                completed: false,
                skipped: false,
                completedAt: null,
                interests: [],
                goals: [],
                level: 'beginner',
                preferences: {
                    dailyMinutes: 15,
                    learningStyle: 'visual',
                    explanationLanguage: 'english'
                }
            };
        } else {
            this.currentUser.onboarding.completed = false;
            this.currentUser.onboarding.skipped = false;
            this.currentUser.onboarding.completedAt = null;
        }
        this.syncUser();
        this.renderAuthUI();
        if (window.saiKotoOnboarding) {
            window.saiKotoOnboarding.open(1);
        }
        return true;
    }

    // ── Capability Checks ───────────────────────────────────

    isGuest() {
        return !this.currentUser || this.currentUser.isGuest === true;
    }

    isAuthenticated() {
        return !!(this.currentUser && this.currentUser.isGuest !== true);
    }

    // ── Password verify (supports hashed + legacy plaintext) ──

    async verifyPassword(plainPassword, storedPassword) {
        if (!storedPassword) return false;
        // If stored value is a SHA-256 hash, compare hashes
        if (isPasswordHash(storedPassword)) {
            const inputHash = await hashPassword(plainPassword);
            return inputHash === storedPassword;
        }
        // Legacy plaintext fallback (existing accounts)
        return plainPassword === storedPassword;
    }

    getAuthApiBase() {
        if (typeof window.SAIKOTO_AUTH_API === 'string') {
            return window.SAIKOTO_AUTH_API.trim().replace(/\/+$/, '');
        }
        const host = (window.location && window.location.hostname) || '';
        const protocol = (window.location && window.location.protocol) || '';
        const isLocal = protocol === 'file:' || host === 'localhost' || host === '127.0.0.1' || host === '';
        return isLocal ? 'http://localhost:3001' : '';
    }

    storeJwtToken(token) {
        if (window.saiKotoAuthClient && typeof window.saiKotoAuthClient.setToken === 'function') {
            window.saiKotoAuthClient.setToken(token || null);
        }
        try {
            if (token) {
                sessionStorage.setItem('saikoto_jwt_access_token', token);
            } else {
                sessionStorage.removeItem('saikoto_jwt_access_token');
            }
        } catch (e) {}
    }

    async syncRegistrationWithServer({ fullName, email, username, password, guestPayload }) {
        const apiBase = this.getAuthApiBase();
        if (!apiBase) {
            return { reached: false, ok: true, migrationVerified: false };
        }
        try {
            const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timer = controller ? setTimeout(() => controller.abort(), 10000) : null;
            const regRes = await fetch(`${apiBase}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                signal: controller ? controller.signal : undefined,
                body: JSON.stringify({ fullName, username, email, password }),
            });
            if (timer) clearTimeout(timer);

            const regData = await regRes.json().catch(() => ({}));
            if (!regRes.ok) {
                const msg = (Array.isArray(regData.errors) && regData.errors[0]) || regData.message || 'Server registration validation failed.';
                return { reached: true, ok: false, message: msg };
            }

            let serverUser = regData.user || null;
            let accessToken = null;

            const loginRes = await fetch(`${apiBase}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ emailOrUsername: username, password }),
            });
            const loginData = await loginRes.json().catch(() => ({}));
            if (loginRes.ok && loginData.accessToken) {
                accessToken = loginData.accessToken;
                this.storeJwtToken(accessToken);
            }

            let migrationVerified = false;
            if (accessToken && guestPayload && guestPayload.guestSessionId) {
                const migRes = await fetch(`${apiBase}/auth/migrate-guest`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${accessToken}`,
                    },
                    credentials: 'include',
                    body: JSON.stringify(guestPayload),
                });
                const migData = await migRes.json().catch(() => ({}));
                if (migRes.ok && migData.verified) {
                    migrationVerified = true;
                    if (migData.user) serverUser = migData.user;
                }
            }

            return {
                reached: true,
                ok: true,
                user: serverUser,
                migrationVerified,
            };
        } catch (err) {
            // Backend microservice offline/unreachable — local persistence remains authoritative
            return { reached: false, ok: true, migrationVerified: false };
        }
    }

    async syncLoginWithServer(identifier, password) {
        const apiBase = this.getAuthApiBase();
        if (!apiBase) {
            return { reached: false };
        }
        try {
            const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timer = controller ? setTimeout(() => controller.abort(), 10000) : null;
            const res = await fetch(`${apiBase}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                signal: controller ? controller.signal : undefined,
                body: JSON.stringify({ emailOrUsername: identifier, password }),
            });
            if (timer) clearTimeout(timer);

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                return {
                    reached: true,
                    ok: false,
                    status: res.status,
                    message: data.message || 'Invalid email/username or password.',
                };
            }
            if (data.accessToken) {
                this.storeJwtToken(data.accessToken);
            }
            return {
                reached: true,
                ok: true,
                user: data.user || null,
                accessToken: data.accessToken || null,
            };
        } catch (err) {
            return { reached: false };
        }
    }

    // ── Registration (with full name, email, validation, hashing & guest conversion) ──

    async register(usernameOrPayload, password, confirmPassword, avatarId, fullName = '', email = '') {
        let username = usernameOrPayload;
        if (typeof usernameOrPayload === 'object' && usernameOrPayload !== null) {
            fullName = usernameOrPayload.fullName || '';
            email = usernameOrPayload.email || '';
            username = usernameOrPayload.username || '';
            password = usernameOrPayload.password || '';
            confirmPassword = usernameOrPayload.confirmPassword || '';
            avatarId = usernameOrPayload.avatarId || 'kitsune';
        }

        fullName = String(fullName || '').trim();
        email = String(email || '').trim().toLowerCase();
        username = String(username || '').trim();
        password = String(password || '');
        confirmPassword = String(confirmPassword || '');

        if (!fullName || fullName.length < 2) {
            return { success: false, message: 'Please enter your full name (at least 2 characters).' };
        }
        if (fullName.length > 60) {
            return { success: false, message: 'Full name must be 60 characters or fewer.' };
        }
        if (!email || !this.isValidEmail(email)) {
            return { success: false, message: 'Please enter a valid email address.' };
        }
        if (!username || !/^[a-zA-Z0-9_.-]{3,30}$/.test(username)) {
            return { success: false, message: 'Username must be 3–30 characters (letters, numbers, _, ., -).' };
        }
        if (username.toLowerCase() === 'guest' || username.toLowerCase() === 'traveler') {
            return { success: false, message: 'That username is reserved. Please choose another.' };
        }
        if (!password || password.length < 8) {
            return { success: false, message: 'Password must be at least 8 characters.' };
        }
        if (password !== confirmPassword) {
            return { success: false, message: 'Password and confirm password do not match.' };
        }

        const users = this.getUsers();
        const usernameKey = username.toLowerCase();
        const duplicateUsername = !!users[usernameKey] || Object.values(users).some(
            u => u && !u.isGuest && u.username && u.username.toLowerCase() === usernameKey
        );
        if (duplicateUsername) {
            return { success: false, message: 'Username is already taken. Please choose another or sign in.' };
        }

        const duplicateEmail = Object.values(users).some(
            u => u && !u.isGuest && u.email && u.email.toLowerCase() === email
        );
        if (duplicateEmail) {
            return { success: false, message: 'An account with this email address already exists.' };
        }

        const currentSessionKey = localStorage.getItem(this.currentSessionKey);
        const activeGuestKey = this.isGuest()
            ? (currentSessionKey && users[currentSessionKey] && users[currentSessionKey].isGuest
                ? currentSessionKey
                : (users['Guest'] && users['Guest'].isGuest ? 'Guest' : (users['guest'] && users['guest'].isGuest ? 'guest' : null)))
            : null;
        const activeGuest = activeGuestKey ? users[activeGuestKey] : null;
        if (activeGuest && !activeGuest.guestSessionId) {
            activeGuest.guestSessionId = this.generateGuestSessionId();
            users[activeGuestKey] = activeGuest;
            this.saveUsers(users);
        }

        const guestPayload = activeGuest ? {
            guestSessionId: activeGuest.guestSessionId,
            progress: {
                xp: activeGuest.xp || 0,
                level: activeGuest.level || 1,
                dayStreak: activeGuest.dayStreak || 1,
                ...(activeGuest.stats || {}),
            },
            achievements: (activeGuest.stats && activeGuest.stats.achievements) || {},
        } : null;

        const serverSync = await this.syncRegistrationWithServer({
            fullName,
            email,
            username,
            password,
            guestPayload,
        });
        if (!serverSync.ok) {
            return { success: false, message: serverSync.message };
        }

        const passwordHash = await hashPassword(password);
        const newUser = this.createNewUserTemplate(username, passwordHash, avatarId, false, fullName, email);
        if (serverSync.reached && serverSync.ok) {
            newUser.serverVerified = true;
            if (serverSync.user && serverSync.user.id) newUser.serverUserId = serverSync.user.id;
            newUser.migrationVerified = !!serverSync.migrationVerified;
        }

        users[usernameKey] = newUser;
        this.saveUsers(users);

        let migrationResult = { migrated: false };
        if (activeGuestKey) {
            migrationResult = this.migrateGuestData(username, false, activeGuestKey);
        }

        const refreshedUsers = this.getUsers();
        this.currentUser = refreshedUsers[usernameKey] || newUser;
        localStorage.setItem(this.currentSessionKey, usernameKey);
        this.checkAchievements();
        this.renderAuthUI();
        this.showToast(
            migrationResult.migrated
                ? `🌸 Welcome, ${fullName}! Your guest progress & badges were preserved.`
                : `🌸 Welcome to SaiKoto, ${fullName}!`
        );
        return {
            success: true,
            migratedGuest: !!migrationResult.migrated,
            migrationVerified: !!newUser.migrationVerified,
        };
    }

    // ── Guest-to-Registered Migration ───────────────────────

    migrateGuestData(targetUsername, overwrite = false, guestKeyOverride = null) {
        const users = this.getUsers();
        const targetKey = String(targetUsername || '').toLowerCase();
        const guestKey = guestKeyOverride && users[guestKeyOverride] && users[guestKeyOverride].isGuest
            ? guestKeyOverride
            : (users['Guest'] && users['Guest'].isGuest ? 'Guest' : 'guest');
        const guest = users[guestKey];
        const target = users[targetKey];

        if (!guest || !guest.isGuest) {
            return { success: false, migrated: false, conflicts: [], reason: 'No guest session found.' };
        }
        if (!target || target.isGuest) {
            return { success: false, migrated: false, conflicts: [], reason: 'Target registered account not found.' };
        }

        if (!guest.guestSessionId) {
            guest.guestSessionId = this.generateGuestSessionId();
        }
        if (!Array.isArray(target.migratedGuestIds)) {
            target.migratedGuestIds = [];
        }

        // Prevent duplicate migration of the same guest session
        if (!overwrite && target.migratedGuestIds.includes(guest.guestSessionId)) {
            return {
                success: true,
                migrated: false,
                alreadyMigrated: true,
                migratedFields: {},
                conflicts: []
            };
        }

        const conflicts = [];
        const migrated = {};

        const mergeMaxInt = (objTgt, objSrc, field, minDefault = 0) => {
            const tv = Number(objTgt[field] || minDefault);
            const sv = Number(objSrc[field] || minDefault);
            const nextVal = overwrite ? sv : Math.max(tv, sv);
            if (nextVal !== tv) {
                objTgt[field] = nextVal;
                return true;
            }
            return false;
        };

        if (mergeMaxInt(target, guest, 'xp', 0)) migrated.xp = target.xp;
        if (mergeMaxInt(target, guest, 'level', 1)) migrated.level = target.level;
        if (mergeMaxInt(target, guest, 'dayStreak', 1)) migrated.dayStreak = target.dayStreak;

        if (guest.lastStudyDate && (!target.lastStudyDate || guest.lastStudyDate > target.lastStudyDate || overwrite)) {
            target.lastStudyDate = guest.lastStudyDate;
            migrated.lastStudyDate = target.lastStudyDate;
        }

        const gStats = guest.stats || {};
        const tStats = target.stats || {};
        const numericStatFields = [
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
        numericStatFields.forEach(field => {
            if (mergeMaxInt(tStats, gStats, field, 0)) {
                migrated[`stats.${field}`] = tStats[field];
            }
        });
        if (typeof gStats.quizAccuracy === 'number' && (overwrite || tStats.quizAccuracy === undefined)) {
            tStats.quizAccuracy = gStats.quizAccuracy;
            migrated['stats.quizAccuracy'] = gStats.quizAccuracy;
        }

        // Deduplicate and merge eligible achievements
        const gAch = (gStats.achievements && typeof gStats.achievements === 'object') ? gStats.achievements : {};
        const tAch = (tStats.achievements && typeof tStats.achievements === 'object') ? { ...tStats.achievements } : {};
        const validIds = window.SaiKotoAchievements
            ? new Set(window.SaiKotoAchievements.ACHIEVEMENTS.map(a => a.id))
            : null;
        let migratedAchCount = 0;
        Object.entries(gAch).forEach(([achId, unlockData]) => {
            if (validIds && !validIds.has(achId)) return;
            if (!tAch[achId] || overwrite) {
                tAch[achId] = unlockData && typeof unlockData === 'object'
                    ? { unlockedAt: unlockData.unlockedAt || new Date().toISOString() }
                    : { unlockedAt: new Date().toISOString() };
                migratedAchCount++;
            }
        });
        tStats.achievements = tAch;
        if (migratedAchCount > 0) migrated['stats.achievements'] = migratedAchCount;
        target.stats = tStats;

        if (guest.onboarding && (!target.onboarding || !target.onboarding.completed || overwrite)) {
            target.onboarding = JSON.parse(JSON.stringify(guest.onboarding));
            migrated.onboarding = target.onboarding;
        }

        if (guest.avatar && (!target.avatar || overwrite)) {
            target.avatar = guest.avatar;
            target.avatarIcon = guest.avatarIcon;
            target.title = guest.title;
            migrated.avatar = guest.avatar;
        }

        target.guestCreatedAt = guest.createdAt;
        target.migratedGuestIds.push(guest.guestSessionId);

        // Preserve guest progress intact; only annotate migration metadata
        guest.migratedTo = targetKey;
        guest.migratedAt = new Date().toISOString();

        this.saveUsers(users);

        if (this.currentUser && this.currentUser.isGuest) {
            this.currentUser = target;
            localStorage.setItem(this.currentSessionKey, targetKey);
            this.renderAuthUI();
        }

        return {
            success: true,
            migrated: true,
            migratedFields: migrated,
            conflicts: conflicts
        };
    }

    // ── Login (async for password hashing, supports username or email) ──

    async login(identifier, password) {
        const needle = String(identifier || '').trim().toLowerCase();
        if (!needle || !password) {
            return { success: false, message: 'Please enter your username/email and password.' };
        }
        const users = this.getUsers();
        let matchedKey = null;
        let matchedUser = null;

        if (users[needle] && !users[needle].isGuest) {
            matchedKey = needle;
            matchedUser = users[needle];
        } else {
            for (const [k, u] of Object.entries(users)) {
                if (!u || u.isGuest) continue;
                const uName = (u.username || '').toLowerCase();
                const uEmail = (u.email || '').toLowerCase();
                if (uName === needle || (uEmail && uEmail === needle)) {
                    matchedKey = k;
                    matchedUser = u;
                    break;
                }
            }
        }

        const serverLogin = await this.syncLoginWithServer(String(identifier || '').trim(), password);
        if (serverLogin.reached) {
            if (serverLogin.ok && serverLogin.user) {
                const srv = serverLogin.user;
                const srvKey = String(srv.username || needle).toLowerCase();
                const passwordHash = await hashPassword(password);
                if (!matchedUser) {
                    matchedUser = this.createNewUserTemplate(
                        srv.username,
                        passwordHash,
                        'kitsune',
                        false,
                        srv.fullName || srv.username,
                        srv.email || ''
                    );
                    matchedKey = srvKey;
                } else {
                    matchedUser.password = passwordHash;
                    if (srv.fullName) matchedUser.fullName = srv.fullName;
                    if (srv.email) matchedUser.email = srv.email;
                }
                matchedUser.serverVerified = true;
                matchedUser.serverUserId = srv.id;
                matchedUser.role = srv.role || 'user';
                users[matchedKey] = matchedUser;
                this.saveUsers(users);
            } else if (!serverLogin.ok) {
                // Allow purely local prototype accounts (never synced to server) to continue working offline
                const isLocalOnlyAccount = matchedUser && !matchedUser.serverVerified;
                if (!isLocalOnlyAccount) {
                    return { success: false, message: serverLogin.message || 'Invalid email/username or password.' };
                }
            }
        }

        if (!matchedUser) {
            return { success: false, message: 'Account not found. Check your username/email or create an account.' };
        }
        const passwordOk = await this.verifyPassword(password, matchedUser.password);
        if (!passwordOk) {
            return { success: false, message: 'Incorrect password. Try again.' };
        }

        this.currentUser = matchedUser;
        localStorage.setItem(this.currentSessionKey, matchedKey);
        this.updateStreak();
        this.renderAuthUI();
        this.showToast(`✨ Welcome back, ${this.currentUser.fullName || this.currentUser.username}!`);
        return { success: true };
    }

    loginAsGuest() {
        const users = this.getUsers();
        const guestKey = users['Guest'] && users['Guest'].isGuest ? 'Guest' : 'guest';
        if (!users[guestKey]) {
            users[guestKey] = this.createNewUserTemplate('Guest', 'guest', 'kitsune', true);
        } else if (!users[guestKey].guestSessionId) {
            users[guestKey].guestSessionId = this.generateGuestSessionId();
        }
        this.saveUsers(users);
        this.currentUser = users[guestKey];
        localStorage.setItem(this.currentSessionKey, guestKey);
        if (window.saiKotoAuthClient && typeof window.saiKotoAuthClient.setToken === 'function') {
            window.saiKotoAuthClient.setToken(null);
        }
        this.renderAuthUI();
        this.showToast('🍃 Continuing as Guest Traveler');
        return { success: true };
    }

    logout() {
        const apiBase = this.getAuthApiBase();
        let token = null;
        try {
            token = (window.saiKotoAuthClient && window.saiKotoAuthClient.getToken()) || sessionStorage.getItem('saikoto_jwt_access_token');
        } catch (e) {}
        if (apiBase && token && typeof fetch === 'function') {
            fetch(`${apiBase}/auth/logout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                credentials: 'include',
            }).catch(() => {});
        }
        this.storeJwtToken(null);
        this.loginAsGuest();
        this.showToast('Logged out to Guest profile');
    }

    // ── Avatar & XP ─────────────────────────────────────────

    setAvatar(avatarId) {
        if (!this.currentUser) return;
        const avatar = AVATARS.find(a => a.id === avatarId);
        if (!avatar) return;

        this.currentUser.avatar = avatar.id;
        this.currentUser.avatarIcon = avatar.icon;
        this.currentUser.title = avatar.title;
        this.syncUser();
        this.renderAuthUI();
        this.updateProfileModalContent();
        this.showToast(`Avatar updated to ${avatar.name}!`);
    }

    addXP(points) {
        if (!this.currentUser) return;
        this.currentUser.xp = (this.currentUser.xp || 0) + points;
        const newLevel = Math.floor(this.currentUser.xp / 100) + 1;
        if (newLevel > this.currentUser.level) {
            this.currentUser.level = newLevel;
            if (window.saiAudio) window.saiAudio.playLevelUpSound();
            this.showToast(`🎉 Level Up! You are now Level ${newLevel}!`);
        }
        this.syncUser();
        this.renderAuthUI();
        this.checkAchievements();
    }

    updateStreak() {
        if (!this.currentUser) return;
        const today = new Date().toISOString().split('T')[0];
        if (this.currentUser.lastStudyDate === today) return;

        if (!this.currentUser.lastStudyDate) {
            this.currentUser.dayStreak = 1;
        } else {
            const lastDate = new Date(this.currentUser.lastStudyDate);
            const todayDate = new Date(today);
            const diffDays = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));
            if (diffDays === 1) {
                this.currentUser.dayStreak = (this.currentUser.dayStreak || 1) + 1;
            } else if (diffDays > 1) {
                this.currentUser.dayStreak = 1;
            }
        }
        this.currentUser.lastStudyDate = today;
        this.syncUser();
        this.checkAchievements();
    }

    syncUser() {
        if (!this.currentUser) return;
        const users = this.getUsers();
        let key = this.currentUser.username.toLowerCase();
        if (this.currentUser.isGuest) {
            const sessionKey = localStorage.getItem(this.currentSessionKey);
            if (sessionKey && users[sessionKey] && users[sessionKey].isGuest) {
                key = sessionKey;
            } else if (users['Guest'] && !users['guest']) {
                key = 'Guest';
            } else {
                key = 'guest';
            }
        }
        users[key] = this.currentUser;
        this.saveUsers(users);
    }

    updateProfileDetails({ fullName, email, avatarId }) {
        if (!this.currentUser) return { success: false, message: 'No active session.' };
        const isGuest = this.currentUser.isGuest === true;

        if (!isGuest) {
            const cleanName = String(fullName || '').trim();
            const cleanEmail = String(email || '').trim().toLowerCase();
            if (!cleanName || cleanName.length < 2) {
                return { success: false, message: 'Full name must be at least 2 characters.' };
            }
            if (cleanName.length > 60) {
                return { success: false, message: 'Full name must be 60 characters or fewer.' };
            }
            if (!cleanEmail || !this.isValidEmail(cleanEmail)) {
                return { success: false, message: 'Please enter a valid email address.' };
            }

            const users = this.getUsers();
            const selfUsernameLower = (this.currentUser.username || '').toLowerCase();
            const emailTaken = Object.values(users).some(
                u => u && !u.isGuest && (u.username || '').toLowerCase() !== selfUsernameLower &&
                    u.email && u.email.toLowerCase() === cleanEmail
            );
            if (emailTaken) {
                return { success: false, message: 'That email address is already linked to another account.' };
            }

            this.currentUser.fullName = cleanName;
            this.currentUser.email = cleanEmail;
        }

        if (avatarId) {
            const avatar = AVATARS.find(a => a.id === avatarId);
            if (avatar) {
                this.currentUser.avatar = avatar.id;
                this.currentUser.avatarIcon = avatar.icon;
                this.currentUser.title = avatar.title;
            }
        }

        this.syncUser();
        this.renderAuthUI();
        if (!isGuest && window.saiKotoAuthClient && typeof window.saiKotoAuthClient.hasToken === 'function' && window.saiKotoAuthClient.hasToken()) {
            window.saiKotoAuthClient.updateProfile({
                fullName: this.currentUser.fullName,
                email: this.currentUser.email,
            }).catch(() => {});
        }
        return { success: true };
    }

    toggleEditProfile(editing) {
        this.isEditingProfile = typeof editing === 'boolean' ? editing : !this.isEditingProfile;
        this.updateProfileModalContent();
    }

    handleProfileEditSubmit(e) {
        if (e) e.preventDefault();
        const nameInput = document.getElementById('editProfileFullName');
        const emailInput = document.getElementById('editProfileEmail');
        const selectedAvatarEl = document.querySelector('#editProfileAvatarGrid .avatar-mini.selected');
        const errEl = document.getElementById('profileEditError');

        const res = this.updateProfileDetails({
            fullName: nameInput ? nameInput.value : this.currentUser.fullName,
            email: emailInput ? emailInput.value : this.currentUser.email,
            avatarId: selectedAvatarEl ? selectedAvatarEl.dataset.id : this.currentUser.avatar
        });

        if (res.success) {
            this.isEditingProfile = false;
            this.updateProfileModalContent();
            this.showToast('✨ Profile details updated!');
        } else if (errEl) {
            errEl.textContent = res.message;
            errEl.style.display = 'block';
        }
    }

    getLearningStatsSummary() {
        const user = this.currentUser || {};
        const stats = user.stats || {};
        let hLocal = 0;
        let kLocal = 0;
        let kanjiLocal = 0;
        try {
            const hSaved = JSON.parse(localStorage.getItem('saikotoHiragana')) || {};
            if (hSaved.mastery) hLocal = Object.values(hSaved.mastery).filter(v => v >= 80).length;
            const kSaved = JSON.parse(localStorage.getItem('saikotoKatakana')) || {};
            if (kSaved.mastery) kLocal = Object.values(kSaved.mastery).filter(v => v >= 80).length;
            const kanjiSaved = JSON.parse(localStorage.getItem('saikotoKanji')) || {};
            if (kanjiSaved.learned) kanjiLocal = kanjiSaved.learned.length;
        } catch (e) {}

        return {
            hiragana: Math.max(stats.hiraganaMastered || 0, hLocal),
            katakana: Math.max(stats.katakanaMastered || 0, kLocal),
            kanji: Math.max(stats.kanjiMastered || 0, kanjiLocal),
            vocab: stats.vocabMastered || 0,
            quizzes: stats.totalQuizzesTaken || 0,
            sessions: stats.totalStudySessions || 0,
        };
    }

    // ── Achievement System ─────────────────────────────────────

    /**
     * Ensure the user's stats.achievements object exists and is migrated
     * from the legacy stats.badges array format.
     */
    ensureAchievements() {
        if (!this.currentUser) return;
        if (!this.currentUser.stats) this.currentUser.stats = {};
        const stats = this.currentUser.stats;

        // Clear legacy badges array — old badge system fully replaced.
        // Old badge IDs no longer exist in the new 8-badge collection.
        if (stats.badges) {
            delete stats.badges;
        }
        if (stats.badgesUnlockedAt) {
            delete stats.badgesUnlockedAt;
        }

        // Remove any old achievement IDs that no longer exist in the new collection.
        const validIds = new Set(window.SaiKotoAchievements.ACHIEVEMENTS.map(a => a.id));
        if (stats.achievements) {
            Object.keys(stats.achievements).forEach(key => {
                if (!validIds.has(key)) {
                    delete stats.achievements[key];
                }
            });
        }

        if (!stats.achievements) {
            stats.achievements = {};
        }
        this.syncUser();
    }

    /**
     * Check all configured achievements against the current user state.
     * Unlocks any that are met and haven't been unlocked yet.
     * Returns an array of newly unlocked achievement configs.
     */
    checkAchievements() {
        if (!this.currentUser) return [];
        this.ensureAchievements();

        const newlyUnlocked = [];
        const stats = this.currentUser.stats;
        const unlockedIds = Object.keys(stats.achievements || {});

        window.SaiKotoAchievements.ACHIEVEMENTS.forEach(ach => {
            if (unlockedIds.includes(ach.id)) return; // already unlocked
            try {
                if (ach.condition(this.currentUser)) {
                    this.unlockAchievement(ach.id);
                    newlyUnlocked.push(ach);
                }
            } catch (err) {
                console.error('[SaiKoto] Achievement condition error for', ach.id, err);
            }
        });

        return newlyUnlocked;
    }

    /**
     * Unlock a specific achievement for the current user.
     * Stores an unlock timestamp and shows a notification.
     */
    unlockAchievement(achievementId) {
        if (!this.currentUser) return false;
        this.ensureAchievements();

        const ach = window.SaiKotoAchievements.getAchievementById(achievementId);
        if (!ach) return false;

        const stats = this.currentUser.stats;
        if (stats.achievements[achievementId]) return false; // already unlocked

        stats.achievements[achievementId] = {
            unlockedAt: new Date().toISOString(),
        };

        // Maintain backward-compatible badges array
        if (!stats.badges) stats.badges = [];
        if (!stats.badges.includes(achievementId)) {
            stats.badges.push(achievementId);
        }

        this.syncUser();
        this.showAchievementNotification(ach);
        return true;
    }

    /**
     * Get the user's achievement data with unlock status and timestamps.
     */
    getUserAchievements() {
        if (!this.currentUser) return [];
        this.ensureAchievements();

        const stats = this.currentUser.stats;
        const userAch = stats.achievements || {};

        return window.SaiKotoAchievements.ACHIEVEMENTS.map(ach => {
            const unlockData = userAch[ach.id];
            return {
                ...ach,
                unlocked: !!unlockData,
                unlockedAt: unlockData ? unlockData.unlockedAt : null,
            };
        });
    }

    /**
     * Get count of unlocked achievements.
     */
    getUnlockedCount() {
        if (!this.currentUser) return 0;
        this.ensureAchievements();
        return Object.keys(this.currentUser.stats.achievements || {}).length;
    }

    /**
     * Show a toast notification featuring the unlocked badge image.
     */
    showAchievementNotification(ach) {
        const rarityStyle = window.SaiKotoAchievements.getRarityStyle(ach.rarity);

        const existing = document.getElementById('saikotoAchievementToast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.id = 'saikotoAchievementToast';
        toast.className = 'saikoto-achievement-toast';
        toast.style.borderLeft = `4px solid ${rarityStyle.color}`;

        // Try the configured image; fall back to rarity-colored placeholder
        const badgeHtml = `
            <div class="achievement-toast-badge" style="background:${rarityStyle.color}22; border:1px solid ${rarityStyle.border};">
                <img src="${ach.image}" alt="${ach.name}" class="achievement-toast-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                <span class="achievement-toast-placeholder" style="display:none; font-size:32px;">🏅</span>
            </div>
        `;

        toast.innerHTML = `
            <div class="achievement-toast-content">
                ${badgeHtml}
                <div class="achievement-toast-info">
                    <div class="achievement-toast-rarity" style="color:${rarityStyle.color}; font-size:10px; font-weight:800; text-transform:uppercase; letter-spacing:1px;">${ach.rarity}</div>
                    <div class="achievement-toast-title" style="font-size:14px; font-weight:800; color:#FAF7F2;">${ach.name}</div>
                    <div class="achievement-toast-desc" style="font-size:11px; color:#B8B5C4; margin-top:2px;">${ach.description}</div>
                </div>
            </div>
            <button class="achievement-toast-dismiss" onclick="document.getElementById('saikotoAchievementToast')?.remove()">✕</button>
        `;

        document.body.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('show'));

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 5000);
    }

    /**
     * Open a detail panel for a specific achievement.
     */
    showAchievementDetail(achievementId) {
        const ach = window.SaiKotoAchievements.getAchievementById(achievementId);
        if (!ach) return;

        const userAch = this.getUserAchievements().find(a => a.id === achievementId);
        const rarityStyle = window.SaiKotoAchievements.getRarityStyle(ach.rarity);

        const existing = document.getElementById('saikotoAchievementDetail');
        if (existing) existing.remove();

        const detail = document.createElement('div');
        detail.id = 'saikotoAchievementDetail';
        detail.className = 'saikoto-achievement-detail-overlay';
        detail.innerHTML = `
            <div class="saikoto-achievement-detail" style="border:1px solid ${rarityStyle.border};">
                <button class="achievement-detail-close" onclick="document.getElementById('saikotoAchievementDetail')?.remove()">✕</button>

                <div class="achievement-detail-header" style="background:${rarityStyle.color}0a; border-bottom:1px solid ${rarityStyle.border};">
                    <div class="achievement-detail-badge" style="background:${rarityStyle.color}15; border:1px solid ${rarityStyle.border};">
                        <img src="${ach.image}" alt="${ach.name}" class="achievement-detail-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                        <span class="achievement-detail-placeholder" style="display:none; font-size:48px;">🏅</span>
                    </div>
                    <div class="achievement-detail-rarity" style="color:${rarityStyle.color}; font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:1.5px;">${ach.rarity}</div>
                    <h2 class="achievement-detail-title" style="font-size:24px; font-weight:800; color:#FAF7F2; margin:8px 0 4px;">${ach.name}</h2>
                    <p class="achievement-detail-desc" style="font-size:14px; color:#B8B5C4; line-height:1.5;">${ach.description}</p>
                    <div class="achievement-detail-requirement" style="font-size:12px; color:#E5B95A; font-weight:700; margin-top:10px;">
                        Requirement: ${ach.unlockText}
                    </div>
                </div>

                <div class="achievement-detail-status" style="padding:20px; display:flex; justify-content:space-between; align-items:center; border-top:1px solid rgba(255,255,255,0.06);">
                    <div class="achievement-detail-status-text">
                        ${userAch && userAch.unlocked
                            ? `Unlocked on <strong>${new Date(userAch.unlockedAt).toLocaleDateString()}</strong>`
                            : 'Not yet unlocked'}
                    </div>
                    <div class="achievement-detail-progress" style="font-size:11px; color:#9595A6;">
                        ${this.getUnlockedCount()} / ${window.SaiKotoAchievements.ACHIEVEMENTS.length} achievements
                    </div>
                </div>
            </div>
        `;

        detail.addEventListener('click', (e) => {
            if (e.target === detail) detail.remove();
        });

        document.body.appendChild(detail);
        requestAnimationFrame(() => detail.classList.add('show'));
    }

    // ── Notifications ───────────────────────────────────────

    showToast(msg) {
        let toast = document.getElementById('saikotoToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'saikotoToast';
            toast.className = 'saikoto-toast';
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3200);
    }

    // ── Guest Upgrade Prompts (tasteful, non-repetitive) ─────

    shouldShowGuestPrompt() {
        if (!this.isGuest()) return false;
        if (localStorage.getItem(this.guestDismissKey) === 'true') return false;
        if (this.guestPromptCount >= 2) return false;
        return true;
    }

    dismissGuestPrompt() {
        localStorage.setItem(this.guestDismissKey, 'true');
    }

    showGuestPrompt() {
        if (!this.shouldShowGuestPrompt()) return;
        this.guestPromptCount++;

        const existing = document.getElementById('saikotoGuestPrompt');
        if (existing) existing.remove();

        const prompt = document.createElement('div');
        prompt.id = 'saikotoGuestPrompt';
        prompt.className = 'saikoto-guest-prompt';
        prompt.innerHTML = `
            <div class="guest-prompt-card">
                <div class="guest-prompt-header">
                    <span class="guest-prompt-icon">🌸</span>
                    <h3 class="guest-prompt-title">Keep your progress</h3>
                </div>
                <p class="guest-prompt-desc">
                    Create a free account to save your streak, mastery, and badges—
                    and sync your journey across devices.
                </p>
                <div class="guest-prompt-actions">
                    <button type="button" class="guest-prompt-btn guest-prompt-btn-primary" onclick="if(window.saiKotoAuth){saiKotoAuth.openAuthModal('register'); document.getElementById('saikotoGuestPrompt')?.remove();}">
                        Create Account
                    </button>
                    <button type="button" class="guest-prompt-btn guest-prompt-btn-link" onclick="document.getElementById('saikotoGuestPrompt')?.remove();">
                        Maybe later
                    </button>
                    <button type="button" class="guest-prompt-dismiss" onclick="if(window.saiKotoAuth){saiKotoAuth.dismissGuestPrompt();} document.getElementById('saikotoGuestPrompt')?.remove();">✕</button>
                </div>
            </div>
        `;
        document.body.appendChild(prompt);
    }

    // ── Auth UI Rendering ───────────────────────────────────

    renderAuthUI() {
        const user = this.currentUser || { username: 'Guest', level: 1, avatarIcon: '🦊', dayStreak: 1, xp: 0, isGuest: true };

        // 1. Desktop User Pill
        const nameEl = document.getElementById('userPillName');
        const levelEl = document.getElementById('userPillLevel');
        const avatarEl = document.getElementById('userPillAvatar');
        if (nameEl) nameEl.textContent = user.username;
        if (levelEl) levelEl.textContent = `Lv.${user.level || 1} • 🔥 ${user.dayStreak || 0}`;
        if (avatarEl) avatarEl.textContent = user.avatarIcon || '🦊';

        // Apply registered vs guest styling to the user pill
        const userPill = document.getElementById('userPill');
        if (userPill) {
            if (user.isGuest) {
                userPill.classList.remove('registered-pill');
                userPill.classList.add('guest-pill');
            } else {
                userPill.classList.remove('guest-pill');
                userPill.classList.add('registered-pill');
            }
        }

        // 2. Mobile Profile Icon
        const mobileAvatar = document.getElementById('mobileAvatarIcon');
        if (mobileAvatar) mobileAvatar.textContent = user.avatarIcon || '🦊';

        // 3. Audio Button
        const audioBtn = document.getElementById('audioToggleBtn');
        if (audioBtn) {
            audioBtn.innerHTML = window.saiAudio && window.saiAudio.muted ? '🔇' : '🔊';
        }

        // 4. Sakura Button
        const sakuraBtn = document.getElementById('sakuraToggleBtn');
        if (sakuraBtn && window.sakura) {
            sakuraBtn.style.opacity = window.sakura.enabled ? '1' : '0.4';
        }

        // 5. Legacy Pill fallback
        const profileArea = document.getElementById('navUserPill');
        if (profileArea && !document.getElementById('userPill')) {
            profileArea.innerHTML = `
                <button class="nav-control-btn" id="audioToggleBtn" title="Toggle Japanese Audio & Sounds" onclick="saiKotoAuth.toggleAudioUI(this)">
                    ${window.saiAudio && window.saiAudio.muted ? '🔇' : '🔊'}
                </button>
                <button class="nav-control-btn" id="sakuraToggleBtn" title="Toggle Falling Sakura Petals" onclick="saiKotoAuth.toggleSakuraUI(this)">
                    🌸
                </button>
                <div class="user-pill ${user.isGuest ? 'guest-pill' : 'registered-pill'}" onclick="saiKotoAuth.openProfileModal()">
                    <span class="user-avatar-icon">${user.avatarIcon || '🌸'}</span>
                    <div class="user-pill-info">
                        <span class="user-pill-name">${user.username}</span>
                        <span class="user-pill-level">Lv.${user.level || 1} • 🔥 ${user.dayStreak || 0}</span>
                    </div>
                </div>
            `;
        }

        this.ensureModals();
    }

    toggleAudioUI(btn) {
        let isMuted = true;
        const heroVideo = document.getElementById('heroVideo');
        if (window.saiAudio) {
            isMuted = window.saiAudio.toggleMute();
        } else if (heroVideo) {
            heroVideo.muted = !heroVideo.muted;
            isMuted = heroVideo.muted;
        }
        if (heroVideo && window.saiAudio) {
            heroVideo.muted = isMuted;
        }
        const icon = isMuted ? '🔇' : '🔊';
        if (btn) btn.innerHTML = icon;
        document.querySelectorAll('#audioToggleBtn, .sound-control-btn').forEach(b => {
            b.innerHTML = icon;
        });
        this.showToast(isMuted ? 'Audio muted' : 'Japanese audio enabled 🔊');
    }

    toggleSakuraUI(btn) {
        if (!window.sakura) return;
        const enabled = window.sakura.toggle();
        btn.style.opacity = enabled ? '1' : '0.4';
        this.showToast(enabled ? '🌸 Sakura petals drifting' : 'Sakura paused');
    }

    // ── Modals ──────────────────────────────────────────────

    openProfileModal(tab = 'account') {
        const modal = document.getElementById('saikotoProfileModal');
        if (modal) {
            const mobileDrawer = document.getElementById('mobileNavDrawer');
            if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
                const drawerClose = mobileDrawer.querySelector('.mobile-drawer-close');
                if (drawerClose) drawerClose.click();
            }
            this.activeProfileTab = (tab === 'achievements') ? 'achievements' : 'account';
            this.isEditingProfile = false;
            this.updateProfileModalContent();
            modal.style.display = 'flex';
            modal.classList.add('is-open');
            document.body.classList.add('saikoto-modal-open');

            const card = modal.querySelector('.saikoto-modal-card');
            if (card) card.scrollTop = 0;

            const closeBtn = modal.querySelector('.modal-close-btn');
            if (closeBtn) closeBtn.focus();
        }
    }

    switchProfileTab(tab) {
        this.activeProfileTab = (tab === 'achievements') ? 'achievements' : 'account';
        const modal = document.getElementById('saikotoProfileModal');
        if (!modal) return;

        modal.querySelectorAll('.profile-modal-tab').forEach(btn => {
            const isActive = btn.dataset.tab === this.activeProfileTab;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });

        modal.querySelectorAll('.profile-modal-panel').forEach(panel => {
            const isActive = panel.dataset.panel === this.activeProfileTab;
            panel.classList.toggle('active', isActive);
            panel.hidden = !isActive;
        });

        const card = modal.querySelector('.saikoto-modal-card');
        if (card) card.scrollTop = 0;
    }

    closeProfileModal() {
        const modal = document.getElementById('saikotoProfileModal');
        if (modal) {
            this.isEditingProfile = false;
            modal.style.display = 'none';
            modal.classList.remove('is-open');
            const authModal = document.getElementById('saikotoAuthModal');
            if (!authModal || !authModal.classList.contains('is-open')) {
                document.body.classList.remove('saikoto-modal-open');
            }
        }
    }

    openAuthModal(mode = 'login') {
        this.closeProfileModal();
        const modal = document.getElementById('saikotoAuthModal');
        if (modal) {
            this.switchAuthTab(mode);
            modal.style.display = 'flex';
            modal.classList.add('is-open');
            document.body.classList.add('saikoto-modal-open');

            const firstInput = modal.querySelector('input:not([type="hidden"])');
            if (firstInput) setTimeout(() => firstInput.focus(), 50);
        }
    }

    closeAuthModal() {
        const modal = document.getElementById('saikotoAuthModal');
        if (modal) {
            modal.style.display = 'none';
            modal.classList.remove('is-open');
            const profModal = document.getElementById('saikotoProfileModal');
            if (!profModal || !profModal.classList.contains('is-open')) {
                document.body.classList.remove('saikoto-modal-open');
            }
        }
    }

    switchAuthTab(tab) {
        const loginTab = document.getElementById('tabLogin');
        const regTab = document.getElementById('tabRegister');
        const loginForm = document.getElementById('formLogin');
        const regForm = document.getElementById('formRegister');
        const loginErr = document.getElementById('loginError');
        const regErr = document.getElementById('registerError');
        if (loginErr) loginErr.style.display = 'none';
        if (regErr) regErr.style.display = 'none';

        if (tab === 'login') {
            if (loginTab) loginTab.classList.add('active');
            if (regTab) regTab.classList.remove('active');
            if (loginForm) loginForm.style.display = 'block';
            if (regForm) regForm.style.display = 'none';
        } else {
            if (loginTab) loginTab.classList.remove('active');
            if (regTab) regTab.classList.add('active');
            if (loginForm) loginForm.style.display = 'none';
            if (regForm) regForm.style.display = 'block';
        }
    }

    selectProfileEditAvatar(id, el) {
        document.querySelectorAll('#editProfileAvatarGrid .avatar-mini').forEach(m => m.classList.remove('selected'));
        if (el) el.classList.add('selected');
    }

    updateProfileModalContent() {
        const user = this.currentUser || {};
        const el = document.getElementById('profileModalBody');
        if (!el) return;

        const isAuthenticated = this.isAuthenticated();
        const isGuest = !isAuthenticated;
        const userAchievements = this.getUserAchievements();
        const totalCount = userAchievements.length;
        const unlockedCount = userAchievements.filter(a => a.unlocked).length;
        const completionPct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;
        const activeTab = this.activeProfileTab === 'achievements' ? 'achievements' : 'account';
        const learningStats = this.getLearningStatsSummary();

        const escapeHtml = (str) => String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');

        let accountTabHtml = '';

        if (!isAuthenticated) {
            // ── GUEST MODE INTERFACE (No Account Profile, No Personal Account Fields) ──
            accountTabHtml = `
                <div class="modal-account-layout">
                    <div class="modal-account-main-col">
                        <section class="modal-bento-card modal-profile-hero">
                            <div class="modal-hero-content">
                                <div class="modal-hero-kicker">旅の記録</div>
                                <div class="modal-hero-eyebrow">Guest Traveler Session</div>
                                <h1 class="modal-hero-title"><span class="modal-hero-username">Guest Traveler</span> <em class="modal-hero-persona">Guest Mode</em></h1>
                                <p class="modal-hero-subtitle">Explore lessons, quizzes, and achievements freely. Create an account anytime to save your progress permanently.</p>

                                <div class="modal-hero-badges">
                                    <div class="modal-hero-badge">
                                        <span class="modal-hero-badge-icon">⛩️</span>
                                        <div class="modal-hero-badge-text">
                                            <span class="modal-hero-badge-value">${user.level || 1}</span>
                                            <span class="modal-hero-badge-label">Level</span>
                                        </div>
                                    </div>
                                    <div class="modal-hero-badge">
                                        <span class="modal-hero-badge-icon">⭐</span>
                                        <div class="modal-hero-badge-text">
                                            <span class="modal-hero-badge-value">${user.xp || 0}</span>
                                            <span class="modal-hero-badge-label">XP</span>
                                        </div>
                                    </div>
                                    <div class="modal-hero-badge">
                                        <span class="modal-hero-badge-icon">🔥</span>
                                        <div class="modal-hero-badge-text">
                                            <span class="modal-hero-badge-value">${user.dayStreak || 0}</span>
                                            <span class="modal-hero-badge-label">Day Streak</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="modal-hero-actions">
                                    <button type="button" class="modal-btn modal-btn-primary" onclick="saiKotoAuth.closeProfileModal(); saiKotoAuth.reopenOnboarding();">
                                        Edit Preferences
                                    </button>
                                    <button type="button" class="modal-btn modal-btn-ghost" onclick="saiKotoAuth.switchProfileTab('achievements');">
                                        My Achievements (${unlockedCount}/${totalCount})
                                    </button>
                                </div>
                            </div>
                            <div class="modal-hero-avatar is-guest">${user.avatarIcon || '🦊'}</div>
                        </section>

                        <section class="modal-bento-card modal-guest-stats-card">
                            <div class="modal-section-header">
                                <div>
                                    <h2 class="modal-section-title">Guest Session Progress</h2>
                                    <p class="modal-section-subtitle">Temporary learning activity stored in this browser.</p>
                                </div>
                            </div>
                            <div class="modal-learning-stats-grid">
                                <div class="modal-learning-stat-pill">
                                    <span class="modal-learning-stat-val">${learningStats.hiragana} / 46</span>
                                    <span class="modal-learning-stat-lbl">Hiragana</span>
                                </div>
                                <div class="modal-learning-stat-pill">
                                    <span class="modal-learning-stat-val">${learningStats.katakana} / 46</span>
                                    <span class="modal-learning-stat-lbl">Katakana</span>
                                </div>
                                <div class="modal-learning-stat-pill">
                                    <span class="modal-learning-stat-val">${learningStats.kanji} / 30</span>
                                    <span class="modal-learning-stat-lbl">Kanji N5</span>
                                </div>
                                <div class="modal-learning-stat-pill">
                                    <span class="modal-learning-stat-val">${learningStats.quizzes}</span>
                                    <span class="modal-learning-stat-lbl">Quizzes</span>
                                </div>
                            </div>
                        </section>
                    </div>

                    <section class="modal-bento-card modal-account-card">
                        <div class="modal-section-header">
                            <div>
                                <h2 class="modal-section-title">Save Your Journey</h2>
                                <p class="modal-section-subtitle">Sign in or create a permanent account.</p>
                            </div>
                        </div>
                        <div class="modal-account-actions">
                            <button type="button" class="modal-btn modal-btn-primary modal-btn-full" onclick="saiKotoAuth.closeProfileModal(); saiKotoAuth.openAuthModal('register');">Create Account</button>
                            <button type="button" class="modal-btn modal-btn-ghost modal-btn-full" onclick="saiKotoAuth.closeProfileModal(); saiKotoAuth.openAuthModal('login');">Sign In</button>
                            <button type="button" class="modal-btn modal-btn-ghost modal-btn-full" onclick="saiKotoAuth.closeProfileModal();">Continue as Guest</button>
                        </div>
                        <div class="modal-guest-note">
                            <p>Your guest XP, streak, and eligible achievements will be automatically preserved when you create an account.</p>
                        </div>
                    </section>
                </div>
            `;
        } else {
            // ── REGISTERED USER MODE INTERFACE (Authenticated Only) ──
            const displayName = user.fullName || user.username || 'Traveler';
            const displayUsername = user.username || '';
            const displayEmail = user.email || 'Not provided';
            const createdAtFormatted = user.createdAt
                ? new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
                : 'Today';

            accountTabHtml = `
                <div class="modal-account-layout">
                    <div class="modal-account-main-col">
                        <section class="modal-bento-card modal-profile-hero">
                            <div class="modal-hero-content">
                                <div class="modal-hero-kicker">旅の記録</div>
                                <div class="modal-hero-eyebrow">Japanese Journey Passport</div>
                                <h1 class="modal-hero-title"><span class="modal-hero-username">${escapeHtml(displayName)}</span> <em class="modal-hero-persona">${escapeHtml(user.title || 'Japanese Apprentice')}</em></h1>
                                <p class="modal-hero-subtitle">@${escapeHtml(displayUsername)} • Personalized Japanese learning path.</p>

                                <div class="modal-hero-badges">
                                    <div class="modal-hero-badge">
                                        <span class="modal-hero-badge-icon">⛩️</span>
                                        <div class="modal-hero-badge-text">
                                            <span class="modal-hero-badge-value">${user.level || 1}</span>
                                            <span class="modal-hero-badge-label">Level</span>
                                        </div>
                                    </div>
                                    <div class="modal-hero-badge">
                                        <span class="modal-hero-badge-icon">⭐</span>
                                        <div class="modal-hero-badge-text">
                                            <span class="modal-hero-badge-value">${user.xp || 0}</span>
                                            <span class="modal-hero-badge-label">XP</span>
                                        </div>
                                    </div>
                                    <div class="modal-hero-badge">
                                        <span class="modal-hero-badge-icon">🔥</span>
                                        <div class="modal-hero-badge-text">
                                            <span class="modal-hero-badge-value">${user.dayStreak || 0}</span>
                                            <span class="modal-hero-badge-label">Day Streak</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="modal-hero-actions">
                                    <button type="button" class="modal-btn modal-btn-primary" onclick="saiKotoAuth.closeProfileModal(); saiKotoAuth.reopenOnboarding();">
                                        Edit Preferences
                                    </button>
                                    <button type="button" class="modal-btn modal-btn-ghost" onclick="saiKotoAuth.switchProfileTab('achievements');">
                                        My Achievements (${unlockedCount}/${totalCount})
                                    </button>
                                </div>
                            </div>
                            <div class="modal-hero-avatar">${user.avatarIcon || '🦊'}</div>
                        </section>

                        <section class="modal-bento-card modal-account-details-card">
                            <div class="modal-section-header">
                                <div>
                                    <h2 class="modal-section-title">Account Profile</h2>
                                    <p class="modal-section-subtitle">Your registered account details and learning statistics.</p>
                                </div>
                                ${!this.isEditingProfile ? `
                                    <button type="button" class="modal-btn modal-btn-ghost modal-btn-sm" onclick="saiKotoAuth.toggleEditProfile(true)">
                                        Edit Profile
                                    </button>
                                ` : ''}
                            </div>

                            ${this.isEditingProfile ? `
                                <form class="modal-profile-edit-form" onsubmit="saiKotoAuth.handleProfileEditSubmit(event)">
                                    <div class="modal-profile-edit-grid">
                                        <div class="form-group">
                                            <label for="editProfileFullName">Full Name</label>
                                            <input id="editProfileFullName" type="text" value="${escapeHtml(displayName)}" maxlength="60" placeholder="Your full name..." required>
                                        </div>
                                        <div class="form-group">
                                            <label for="editProfileEmail">Email Address</label>
                                            <input id="editProfileEmail" type="email" value="${escapeHtml(user.email || '')}" maxlength="120" placeholder="you@example.com" required>
                                        </div>
                                    </div>
                                    <div class="form-group" style="margin-bottom: 10px;">
                                        <label>Japanese Persona</label>
                                        <div class="avatar-mini-grid" id="editProfileAvatarGrid">
                                            ${AVATARS.map(a => `
                                                <div class="avatar-mini ${a.id === (user.avatar || 'kitsune') ? 'selected' : ''}" data-id="${a.id}" onclick="saiKotoAuth.selectProfileEditAvatar('${a.id}', this)">
                                                    <span>${a.icon}</span>
                                                    <small>${a.name.split(' ')[0]}</small>
                                                </div>
                                            `).join('')}
                                        </div>
                                    </div>
                                    <div id="profileEditError" class="form-error" style="display:none; color: var(--danger); font-size: 12px; margin-bottom: 10px;"></div>
                                    <div class="modal-profile-edit-actions">
                                        <button type="submit" class="modal-btn modal-btn-primary">Save Changes</button>
                                        <button type="button" class="modal-btn modal-btn-ghost" onclick="saiKotoAuth.toggleEditProfile(false)">Cancel</button>
                                    </div>
                                </form>
                            ` : `
                                <div class="modal-account-info-grid">
                                    <div class="modal-account-info-item">
                                        <span class="modal-account-info-label">Full Name</span>
                                        <span class="modal-account-info-value">${escapeHtml(displayName)}</span>
                                    </div>
                                    <div class="modal-account-info-item">
                                        <span class="modal-account-info-label">Username</span>
                                        <span class="modal-account-info-value">@${escapeHtml(displayUsername)}</span>
                                    </div>
                                    <div class="modal-account-info-item">
                                        <span class="modal-account-info-label">Email Address</span>
                                        <span class="modal-account-info-value ${!user.email ? 'is-muted' : ''}">${escapeHtml(displayEmail)}</span>
                                    </div>
                                    <div class="modal-account-info-item">
                                        <span class="modal-account-info-label">Member Since</span>
                                        <span class="modal-account-info-value">${escapeHtml(createdAtFormatted)}</span>
                                    </div>
                                </div>
                            `}

                            <div class="modal-learning-stats-block">
                                <div class="modal-learning-stats-title">Learning Statistics</div>
                                <div class="modal-learning-stats-grid">
                                    <div class="modal-learning-stat-pill">
                                        <span class="modal-learning-stat-val">${learningStats.hiragana} / 46</span>
                                        <span class="modal-learning-stat-lbl">Hiragana</span>
                                    </div>
                                    <div class="modal-learning-stat-pill">
                                        <span class="modal-learning-stat-val">${learningStats.katakana} / 46</span>
                                        <span class="modal-learning-stat-lbl">Katakana</span>
                                    </div>
                                    <div class="modal-learning-stat-pill">
                                        <span class="modal-learning-stat-val">${learningStats.kanji} / 30</span>
                                        <span class="modal-learning-stat-lbl">Kanji N5</span>
                                    </div>
                                    <div class="modal-learning-stat-pill">
                                        <span class="modal-learning-stat-val">${learningStats.quizzes}</span>
                                        <span class="modal-learning-stat-lbl">Quizzes</span>
                                    </div>
                                </div>
                            </div>

                            <div class="modal-learning-stats-block">
                                <div class="modal-account-ach-row">
                                    <span class="modal-learning-stats-title">Achievement Progress</span>
                                    <span class="modal-account-ach-meta">${unlockedCount} / ${totalCount} Unlocked (${completionPct}%)</span>
                                </div>
                                <div class="modal-achievements-progress-track" aria-label="Achievement progress ${completionPct}%">
                                    <div class="modal-achievements-progress-fill" style="width: ${completionPct}%;"></div>
                                </div>
                            </div>
                        </section>
                    </div>

                    <section class="modal-bento-card modal-account-card">
                        <div class="modal-section-header">
                            <div>
                                <h2 class="modal-section-title">Account Actions</h2>
                                <p class="modal-section-subtitle">Manage your SaiKoto account.</p>
                            </div>
                        </div>
                        <div class="modal-account-actions">
                            <button type="button" class="modal-btn modal-btn-ghost modal-btn-full" onclick="saiKotoAuth.closeProfileModal(); saiKotoAuth.openAuthModal('login');">Switch Account</button>
                            <button type="button" class="modal-btn modal-btn-danger modal-btn-full" onclick="saiKotoAuth.closeProfileModal(); saiKotoAuth.logout();">Sign Out</button>
                        </div>
                        <div class="modal-account-summary-foot">
                            <div class="modal-account-foot-row">
                                <span>Study Sessions</span>
                                <strong>${learningStats.sessions}</strong>
                            </div>
                            <div class="modal-account-foot-row">
                                <span>Vocab Mastered</span>
                                <strong>${learningStats.vocab}</strong>
                            </div>
                            <div class="modal-account-foot-row">
                                <span>Achievement Progress</span>
                                <strong>${unlockedCount} / ${totalCount}</strong>
                            </div>
                            ${user.migrationVerified ? `
                            <div class="modal-account-foot-row">
                                <span>Server Verification</span>
                                <strong style="color:#5ee59e;">✓ Verified</strong>
                            </div>
                            ` : ''}
                        </div>
                    </section>
                </div>
            `;
        }

        el.innerHTML = `
            <div class="profile-modal-shell">
                <!-- ── Top Modal Navigation Tabs (Account first, My Achievements second) ── -->
                <div class="profile-modal-header-bar">
                    <div class="profile-modal-tabs" role="tablist" aria-label="Profile sections">
                        <button type="button"
                                class="profile-modal-tab ${activeTab === 'account' ? 'active' : ''}"
                                data-tab="account"
                                role="tab"
                                aria-selected="${activeTab === 'account'}"
                                onclick="saiKotoAuth.switchProfileTab('account')">
                            <span class="profile-tab-icon" aria-hidden="true">⛩️</span>
                            <span>Account</span>
                        </button>
                        <button type="button"
                                class="profile-modal-tab ${activeTab === 'achievements' ? 'active' : ''}"
                                data-tab="achievements"
                                role="tab"
                                aria-selected="${activeTab === 'achievements'}"
                                onclick="saiKotoAuth.switchProfileTab('achievements')">
                            <span class="profile-tab-icon" aria-hidden="true">🏆</span>
                            <span>My Achievements</span>
                            <span class="profile-tab-count">${unlockedCount}/${totalCount}</span>
                        </button>
                    </div>
                </div>

                <!-- ── Tab 1: Account (Default) ── -->
                <section class="profile-modal-panel ${activeTab === 'account' ? 'active' : ''}"
                         data-panel="account"
                         role="tabpanel"
                         ${activeTab === 'account' ? '' : 'hidden'}>
                    ${accountTabHtml}
                </section>

                <!-- ── Tab 2: My Achievements ── -->
                <section class="profile-modal-panel ${activeTab === 'achievements' ? 'active' : ''}"
                         data-panel="achievements"
                         role="tabpanel"
                         ${activeTab === 'achievements' ? '' : 'hidden'}>
                    <div class="modal-achievements-banner">
                        <div class="modal-achievements-heading">
                            <div class="modal-achievements-eyebrow">実績コレクション • MILESTONES</div>
                            <h2 class="modal-achievements-title">My Achievements</h2>
                            <p class="modal-achievements-subtitle">Collectible milestones earned along your Japanese learning journey.</p>
                        </div>
                        <div class="modal-achievements-summary">
                            <div class="modal-achievements-metrics">
                                <div class="modal-ach-metric">
                                    <span class="modal-ach-metric-value">${unlockedCount}</span>
                                    <span class="modal-ach-metric-label">Unlocked</span>
                                </div>
                                <div class="modal-ach-metric">
                                    <span class="modal-ach-metric-value">${totalCount}</span>
                                    <span class="modal-ach-metric-label">Total</span>
                                </div>
                                <div class="modal-ach-metric is-accent">
                                    <span class="modal-ach-metric-value">${completionPct}%</span>
                                    <span class="modal-ach-metric-label">Complete</span>
                                </div>
                            </div>
                            <div class="modal-achievements-progress-track" aria-label="Achievement completion ${completionPct}%">
                                <div class="modal-achievements-progress-fill" style="width: ${completionPct}%;"></div>
                            </div>
                        </div>
                    </div>

                    <div class="modal-achievement-grid">
                        ${userAchievements.map(ach => {
                            const rarityStyle = window.SaiKotoAchievements.getRarityStyle(ach.rarity);
                            const unlockedDate = ach.unlocked && ach.unlockedAt
                                ? new Date(ach.unlockedAt).toLocaleDateString()
                                : '';
                            return `
                                <div class="modal-achievement-card ${ach.unlocked ? 'unlocked' : 'locked'}"
                                     role="button"
                                     tabindex="0"
                                     style="--rarity-color:${rarityStyle.color}; --rarity-glow:${rarityStyle.glow}; --rarity-border:${rarityStyle.border};"
                                     onclick="saiKotoAuth.showAchievementDetail('${ach.id}')"
                                     onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();saiKotoAuth.showAchievementDetail('${ach.id}');}"
                                     title="${ach.unlocked ? 'Unlocked — ' + escapeHtml(ach.name) : 'Locked — ' + escapeHtml(ach.unlockText)}">
                                    <div class="modal-achievement-card-top">
                                        <span class="modal-achievement-rarity" style="color:${rarityStyle.color}; border-color:${rarityStyle.border}; background:${rarityStyle.glow};">${escapeHtml(ach.rarity)}</span>
                                        <span class="modal-achievement-status ${ach.unlocked ? 'is-unlocked' : 'is-locked'}">${ach.unlocked ? '✓ Unlocked' : '🔒 Locked'}</span>
                                    </div>
                                    <div class="modal-achievement-badge-image">
                                        <img src="${ach.image}" alt="${escapeHtml(ach.name)}" class="modal-achievement-badge-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                        <span class="modal-achievement-badge-placeholder" style="display:none;">🏅</span>
                                    </div>
                                    <div class="modal-achievement-info">
                                        <h3 class="modal-achievement-title ${ach.unlocked ? 'unlocked-title' : 'locked-title'}">${escapeHtml(ach.name)}</h3>
                                        <p class="modal-achievement-desc">${escapeHtml(ach.unlockText)}</p>
                                    </div>
                                    <div class="modal-achievement-foot">
                                        ${ach.unlocked
                                            ? `<span class="modal-achievement-unlocked-date">Earned ${escapeHtml(unlockedDate)}</span>`
                                            : `<span class="modal-achievement-locked-hint">View details →</span>`}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </section>
            </div>
        `;
    }

    ensureModals() {
        if (!document.getElementById('saikotoAuthModal')) {
            const authModal = document.createElement('div');
            authModal.id = 'saikotoAuthModal';
            authModal.className = 'saikoto-modal-overlay saikoto-auth-modal';
            authModal.style.display = 'none';
            authModal.innerHTML = `
                <div class="saikoto-modal-card saikoto-auth-card">
                    <button class="modal-close-btn" onclick="saiKotoAuth.closeAuthModal()">✕</button>
                    <div class="modal-tabs">
                        <button id="tabLogin" class="modal-tab active" onclick="saiKotoAuth.switchAuthTab('login')">Sign In</button>
                        <button id="tabRegister" class="modal-tab" onclick="saiKotoAuth.switchAuthTab('register')">Create Account</button>
                    </div>

                    <!-- Login Form -->
                    <form id="formLogin" onsubmit="saiKotoAuth.handleLoginSubmit(event)" novalidate>
                        <div class="auth-form-header">
                            <h3 style="margin: 0 0 4px;">Welcome Back</h3>
                            <p style="color: var(--text-muted); font-size: 13px; margin: 0;">Sign in to continue your Japanese journey.</p>
                        </div>
                        <div class="form-group">
                            <label for="loginUsername">Username or Email</label>
                            <input id="loginUsername" type="text" placeholder="Enter username or email..." autocomplete="username">
                        </div>
                        <div class="form-group">
                            <label for="loginPassword">Password</label>
                            <input id="loginPassword" type="password" placeholder="Enter password..." autocomplete="current-password">
                        </div>
                        <div id="loginError" class="form-error" role="alert" style="display:none; color: var(--danger); font-size: 12px; margin-bottom: 10px;"></div>
                        <button type="submit" class="primary-btn" style="width:100%; margin-top:15px;">Sign In</button>
                        <div style="text-align:center; margin-top:16px;">
                            <a href="javascript:void(0)" onclick="saiKotoAuth.loginAsGuest(); saiKotoAuth.closeAuthModal();" style="color: var(--gold); font-size: 12px; text-decoration: none;">🍃 Continue as Guest Traveler</a>
                        </div>
                    </form>

                    <!-- Register Form -->
                    <form id="formRegister" style="display:none;" onsubmit="saiKotoAuth.handleRegisterSubmit(event)" novalidate>
                        <div class="auth-form-header">
                            <h3 style="margin: 0 0 4px;">Begin Your Odyssey</h3>
                            <p style="color: var(--text-muted); font-size: 13px; margin: 0;">Create your learner profile and save your progress.</p>
                        </div>
                        <div class="auth-form-row">
                            <div class="form-group">
                                <label for="regFullName">Full Name</label>
                                <input id="regFullName" type="text" placeholder="Your full name..." autocomplete="name" maxlength="60" required>
                            </div>
                            <div class="form-group">
                                <label for="regUsername">Username</label>
                                <input id="regUsername" type="text" placeholder="Unique username..." autocomplete="username" maxlength="30" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="regEmail">Email Address</label>
                            <input id="regEmail" type="email" placeholder="you@example.com" autocomplete="email" maxlength="120" required>
                        </div>
                        <div class="auth-form-row">
                            <div class="form-group">
                                <label for="regPassword">Password</label>
                                <input id="regPassword" type="password" placeholder="Min 8 characters..." autocomplete="new-password" required>
                            </div>
                            <div class="form-group">
                                <label for="regConfirmPassword">Confirm Password</label>
                                <input id="regConfirmPassword" type="password" placeholder="Repeat password..." autocomplete="new-password" required>
                            </div>
                        </div>
                        <div id="registerError" class="form-error" role="alert" style="display:none; color: var(--danger); font-size: 12px; margin-bottom: 10px;"></div>
                        <div class="form-group">
                            <label>Choose Starter Persona</label>
                            <div class="avatar-mini-grid" id="regAvatarGrid">
                                ${AVATARS.map((a, i) => `
                                    <div class="avatar-mini ${i === 0 ? 'selected' : ''}" data-id="${a.id}" onclick="saiKotoAuth.selectRegAvatar('${a.id}', this)">
                                        <span>${a.icon}</span>
                                        <small>${a.name.split(' ')[0]}</small>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        <div class="register-migrate-note" style="font-size: 11.5px; color: var(--text-muted); margin: 10px 0; line-height: 1.4;">
                            💡 If you've been learning as a guest, your progress (XP, streak, mastery) can be carried over after registration.
                        </div>
                        <button type="submit" class="primary-btn" style="width:100%; margin-top:15px;">Create Profile & Start</button>
                    </form>
                </div>
            `;
            document.body.appendChild(authModal);
        }

        if (!document.getElementById('saikotoProfileModal')) {
            const profModal = document.createElement('div');
            profModal.id = 'saikotoProfileModal';
            profModal.className = 'saikoto-modal-overlay';
            profModal.setAttribute('role', 'dialog');
            profModal.setAttribute('aria-modal', 'true');
            profModal.setAttribute('aria-label', 'Learner Profile');
            profModal.style.display = 'none';
            profModal.innerHTML = `
                <div class="saikoto-modal-card profile-card-wrap">
                    <button class="modal-close-btn" onclick="saiKotoAuth.closeProfileModal()" aria-label="Close Profile">✕</button>
                    <div id="profileModalBody"></div>
                </div>
            `;
            profModal.addEventListener('click', (e) => {
                if (e.target === profModal) {
                    this.closeProfileModal();
                }
            });
            document.body.appendChild(profModal);
        }

        const authEl = document.getElementById('saikotoAuthModal');
        if (authEl && !authEl._backdropBound) {
            authEl.setAttribute('role', 'dialog');
            authEl.setAttribute('aria-modal', 'true');
            authEl.setAttribute('aria-label', 'Authentication');
            authEl.addEventListener('click', (e) => {
                if (e.target === authEl) {
                    this.closeAuthModal();
                }
            });
            authEl._backdropBound = true;
        }

        if (!this._escapeBound) {
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    this.closeProfileModal();
                    this.closeAuthModal();
                }
                if ((e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.id === 'userPill') {
                    e.preventDefault();
                    this.openProfileModal();
                }
            });
            this._escapeBound = true;
        }
    }

    selectRegAvatar(id, el) {
        document.querySelectorAll('#regAvatarGrid .avatar-mini').forEach(m => m.classList.remove('selected'));
        el.classList.add('selected');
        this.selectedAvatarId = id;
    }

    handleLoginSubmit = async (e) => {
        if (e) e.preventDefault();
        const u = document.getElementById('loginUsername').value;
        const p = document.getElementById('loginPassword').value;
        const errEl = document.getElementById('loginError');
        const btn = document.querySelector('#formLogin .primary-btn');
        const originalText = btn ? btn.textContent : '';
        if (btn) { btn.textContent = 'Signing in…'; btn.disabled = true; }

        try {
            const res = await this.login(u, p);
            if (res.success) {
                if (errEl) errEl.style.display = 'none';
                this.closeAuthModal();
            } else {
                if (errEl) {
                    errEl.textContent = res.message;
                    errEl.style.display = 'block';
                } else {
                    alert(res.message);
                }
            }
        } finally {
            if (btn) { btn.textContent = originalText; btn.disabled = false; }
        }
    }

    handleRegisterSubmit = async (e) => {
        if (e) e.preventDefault();
        const fn = document.getElementById('regFullName') ? document.getElementById('regFullName').value : '';
        const em = document.getElementById('regEmail') ? document.getElementById('regEmail').value : '';
        const u = document.getElementById('regUsername').value;
        const p = document.getElementById('regPassword').value;
        const cp = document.getElementById('regConfirmPassword').value;
        const a = this.selectedAvatarId || 'ninja';
        const errEl = document.getElementById('registerError');
        const btn = document.querySelector('#formRegister .primary-btn');
        const originalText = btn ? btn.textContent : '';
        if (btn) { btn.textContent = 'Creating account…'; btn.disabled = true; }

        try {
            const res = await this.register({
                fullName: fn,
                email: em,
                username: u,
                password: p,
                confirmPassword: cp,
                avatarId: a
            });
            if (res.success) {
                if (errEl) errEl.style.display = 'none';
                this.closeAuthModal();
                setTimeout(() => {
                    if (window.saiKotoOnboarding) {
                        window.saiKotoOnboarding.open(1);
                    }
                }, 600);
            } else {
                if (errEl) {
                    errEl.textContent = res.message;
                    errEl.style.display = 'block';
                } else {
                    alert(res.message);
                }
            }
        } finally {
            if (btn) { btn.textContent = originalText; btn.disabled = false; }
        }
    }

    showGuestMigrationPrompt() {
        if (localStorage.getItem('saikoto_migration_dismissed') === 'true') return;
        const existing = document.getElementById('saikotoMigrationPrompt');
        if (existing) existing.remove();

        const prompt = document.createElement('div');
        prompt.id = 'saikotoMigrationPrompt';
        prompt.className = 'saikoto-migration-prompt';
        prompt.innerHTML = `
            <div class="migration-prompt-card">
                <div class="migration-prompt-header">
                    <span class="migration-prompt-icon">🍃</span>
                    <h3 class="migration-prompt-title">Bring your guest progress?</h3>
                </div>
                <p class="migration-prompt-desc">
                    Your guest session has learning progress (XP, streak, mastery).
                    Carry it over to your new account so nothing is lost.
                </p>
                <div class="migration-prompt-actions">
                    <button type="button" class="migration-prompt-btn migration-prompt-btn-primary" onclick="saiKotoAuth.confirmGuestMigration(); document.getElementById('saikotoMigrationPrompt')?.remove();">
                        Carry Progress Over
                    </button>
                    <button type="button" class="migration-prompt-btn migration-prompt-btn-link" onclick="document.getElementById('saikotoMigrationPrompt')?.remove();">
                        Start Fresh
                    </button>
                    <button type="button" class="migration-prompt-dismiss" onclick="localStorage.setItem('saikoto_migration_dismissed','true'); document.getElementById('saikotoMigrationPrompt')?.remove();">✕</button>
                </div>
            </div>
        `;
        document.body.appendChild(prompt);
    }

    confirmGuestMigration() {
        const target = this.currentUser.username;
        const result = this.migrateGuestData(target, false);
        if (result.success) {
            localStorage.removeItem('saikoto_pending_migration');
            this.showToast(`✨ Guest progress carried over: ${Object.keys(result.migratedFields || {}).length} items restored.`);
            this.renderAuthUI();
            this.updateProfileModalContent();
        } else {
            this.showToast('Migration skipped — starting fresh.');
            localStorage.removeItem('saikoto_pending_migration');
        }
    }
}

// Instantiate auth
document.addEventListener('DOMContentLoaded', () => {
    window.saiKotoAuth = new SaiKotoAuth();
});
