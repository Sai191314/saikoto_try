/**
 * SaiKoto Authentication & User Profile System
 * Supports multi-account registration, local persistence, guest mode,
 * Japanese avatar selection, and unified progress tracking across all labs.
 */

const AVATARS = [
    { id: 'ninja', name: 'Sakura Shinobi', icon: '🌸', title: 'Shadow of the Cherry Blossom' },
    { id: 'kitsune', name: 'Kitsune Spirit', icon: '🦊', title: 'Guardian of Inari' },
    { id: 'samurai', name: 'Ronin Blade', icon: '⚔️', title: 'Wandering Swordsman' },
    { id: 'miko', name: 'Shrine Maiden', icon: '⛩️', title: 'Keeper of Sacred Whispers' },
    { id: 'sensei', name: 'Dojo Sensei', icon: '🥋', title: 'Master of the Script' },
    { id: 'shogun', name: 'Imperial Shogun', icon: '🏯', title: 'Ruler of Kanji Realms' }
];

class SaiKotoAuth {
    constructor() {
        this.usersKey = 'saikoto_users_db';
        this.currentSessionKey = 'saikoto_current_user_session';
        this.currentUser = null;

        this.init();
    }

    init() {
        this.loadCurrentSession();
        this.renderAuthUI();
        this.updateStreak();
    }

    // Load users from storage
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

    loadCurrentSession() {
        const username = localStorage.getItem(this.currentSessionKey);
        const users = this.getUsers();
        if (username && users[username]) {
            this.currentUser = users[username];
        } else {
            // Check if existing guest or create default guest
            if (!users['Guest']) {
                users['Guest'] = this.createNewUserTemplate('Guest', 'guest', 'kitsune', true);
                this.saveUsers(users);
            }
            this.currentUser = users['Guest'];
            localStorage.setItem(this.currentSessionKey, 'Guest');
        }
    }

    createNewUserTemplate(username, password, avatarId = 'kitsune', isGuest = false) {
        const avatar = AVATARS.find(a => a.id === avatarId) || AVATARS[0];
        return {
            username: username,
            password: password, // In production backed with backend hash
            avatar: avatar.id,
            avatarIcon: avatar.icon,
            title: avatar.title,
            isGuest: isGuest,
            xp: 0,
            level: 1,
            dayStreak: 1,
            lastStudyDate: new Date().toISOString().split('T')[0],
            createdAt: new Date().toISOString(),
            stats: {
                hiraganaMastered: 0,
                katakanaMastered: 0,
                kanjiMastered: 0,
                vocabMastered: 0,
                quizAccuracy: 100,
                totalQuizzesTaken: 0,
                badges: ['first_step']
            }
        };
    }

    register(username, password, avatarId) {
        username = username.trim();
        if (!username || username.length < 2) {
            return { success: false, message: 'Username must be at least 2 characters.' };
        }
        if (!password || password.length < 4) {
            return { success: false, message: 'Password must be at least 4 characters.' };
        }
        const users = this.getUsers();
        if (users[username.toLowerCase()]) {
            return { success: false, message: 'Username already exists. Please login.' };
        }

        const newUser = this.createNewUserTemplate(username, password, avatarId, false);
        users[username.toLowerCase()] = newUser;
        this.saveUsers(users);

        this.currentUser = newUser;
        localStorage.setItem(this.currentSessionKey, username.toLowerCase());
        this.renderAuthUI();
        this.showToast(`🌸 Welcome to SaiKoto, ${username}!`);
        return { success: true };
    }

    login(username, password) {
        username = username.trim().toLowerCase();
        const users = this.getUsers();
        if (!users[username]) {
            return { success: false, message: 'User not found. Check username or sign up.' };
        }
        if (users[username].password !== password) {
            return { success: false, message: 'Incorrect password.' };
        }

        this.currentUser = users[username];
        localStorage.setItem(this.currentSessionKey, username);
        this.updateStreak();
        this.renderAuthUI();
        this.showToast(`✨ Welcome back, ${this.currentUser.username}!`);
        return { success: true };
    }

    loginAsGuest() {
        const users = this.getUsers();
        if (!users['guest']) {
            users['guest'] = this.createNewUserTemplate('Traveler', 'guest', 'kitsune', true);
            this.saveUsers(users);
        }
        this.currentUser = users['guest'];
        localStorage.setItem(this.currentSessionKey, 'guest');
        this.renderAuthUI();
        this.showToast('🍃 Continuing as Guest Traveler');
        return { success: true };
    }

    logout() {
        this.loginAsGuest();
        this.showToast('Logged out to Guest profile');
    }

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
    }

    syncUser() {
        if (!this.currentUser) return;
        const users = this.getUsers();
        const key = this.currentUser.username.toLowerCase();
        users[key] = this.currentUser;
        this.saveUsers(users);
    }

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

    // Render Auth buttons and profile modal
    renderAuthUI() {
        const user = this.currentUser || { username: 'Guest', level: 1, avatarIcon: '🦊', dayStreak: 1, xp: 0 };
        
        // 1. Update Desktop User Pill (Screenshot 2)
        const nameEl = document.getElementById('userPillName');
        const levelEl = document.getElementById('userPillLevel');
        const avatarEl = document.getElementById('userPillAvatar');
        if (nameEl) nameEl.textContent = user.username;
        if (levelEl) levelEl.textContent = `Lv.${user.level || 1} • 🔥 ${user.dayStreak || 0}`;
        if (avatarEl) avatarEl.textContent = user.avatarIcon || '🦊';

        // 2. Update Mobile Profile Icon (Screenshot 1)
        const mobileAvatar = document.getElementById('mobileAvatarIcon');
        if (mobileAvatar) mobileAvatar.textContent = user.avatarIcon || '🦊';

        // 3. Update Audio Button State
        const audioBtn = document.getElementById('audioToggleBtn');
        if (audioBtn) {
            audioBtn.innerHTML = window.saiAudio && window.saiAudio.muted ? '🔇' : '🔊';
        }

        // 4. Update Sakura Button State
        const sakuraBtn = document.getElementById('sakuraToggleBtn');
        if (sakuraBtn && window.sakura) {
            sakuraBtn.style.opacity = window.sakura.enabled ? '1' : '0.4';
        }

        // 5. Update Legacy Pill if present on other pages
        const profileArea = document.getElementById('navUserPill');
        if (profileArea && !document.getElementById('userPill')) {
            profileArea.innerHTML = `
                <button class="nav-control-btn" id="audioToggleBtn" title="Toggle Japanese Audio & Sounds" onclick="saiKotoAuth.toggleAudioUI(this)">
                    ${window.saiAudio && window.saiAudio.muted ? '🔇' : '🔊'}
                </button>
                <button class="nav-control-btn" id="sakuraToggleBtn" title="Toggle Falling Sakura Petals" onclick="saiKotoAuth.toggleSakuraUI(this)">
                    🌸
                </button>
                <div class="user-pill ${user.isGuest ? 'guest-pill' : ''}" onclick="saiKotoAuth.openProfileModal()">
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

    openProfileModal() {
        const modal = document.getElementById('saikotoProfileModal');
        if (modal) {
            // Close mobile nav drawer if open to prevent layout conflict
            const mobileDrawer = document.getElementById('mobileNavDrawer');
            if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
                const drawerClose = mobileDrawer.querySelector('.mobile-drawer-close');
                if (drawerClose) drawerClose.click();
            }

            this.updateProfileModalContent();
            modal.style.display = 'flex';
            modal.classList.add('is-open');
            document.body.classList.add('saikoto-modal-open');

            // Keyboard accessibility focus
            const closeBtn = modal.querySelector('.modal-close-btn');
            if (closeBtn) closeBtn.focus();
        }
    }

    closeProfileModal() {
        const modal = document.getElementById('saikotoProfileModal');
        if (modal) {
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
        
        if (tab === 'login') {
            loginTab.classList.add('active');
            regTab.classList.remove('active');
            loginForm.style.display = 'block';
            regForm.style.display = 'none';
        } else {
            loginTab.classList.remove('active');
            regTab.classList.add('active');
            loginForm.style.display = 'none';
            regForm.style.display = 'block';
        }
    }

    updateProfileModalContent() {
        const user = this.currentUser || {};
        const el = document.getElementById('profileModalBody');
        if (!el) return;

        // Calculate progress stats from localStorage
        let hCount = 0;
        let kCount = 0;
        let kanjiCount = 0;
        try {
            const hSaved = JSON.parse(localStorage.getItem('saikotoHiragana')) || {};
            if (hSaved.mastery) hCount = Object.values(hSaved.mastery).filter(v => v >= 80).length;
            const kSaved = JSON.parse(localStorage.getItem('saikotoKatakana')) || {};
            if (kSaved.mastery) kCount = Object.values(kSaved.mastery).filter(v => v >= 80).length;
            const kanjiSaved = JSON.parse(localStorage.getItem('saikotoKanji')) || {};
            if (kanjiSaved.learned) kanjiCount = kanjiSaved.learned.length;
        } catch (e) {}

        const currentAvatar = user.avatar || 'kitsune';

        el.innerHTML = `
            <div class="profile-header">
                <div class="profile-avatar-big">${user.avatarIcon || '🦊'}</div>
                <div class="profile-title-block">
                    <h2>${user.username}</h2>
                    <p class="profile-rank">${user.title || 'Japanese Apprentice'}</p>
                    <div class="profile-chips">
                        <span class="profile-chip">Level ${user.level || 1}</span>
                        <span class="profile-chip">⭐ ${user.xp || 0} XP</span>
                        <span class="profile-chip">🔥 ${user.dayStreak || 0} Day Streak</span>
                    </div>
                </div>
            </div>

            <div class="profile-section">
                <h4>Choose Your Japanese Persona</h4>
                <div class="avatar-picker">
                    ${AVATARS.map(a => `
                        <div class="avatar-option ${a.id === currentAvatar ? 'selected' : ''}" onclick="saiKotoAuth.setAvatar('${a.id}')">
                            <span class="avatar-opt-icon">${a.icon}</span>
                            <span class="avatar-opt-name">${a.name}</span>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="profile-section">
                <h4>Learning Foundation</h4>
                <div class="mastery-meters">
                    <div class="meter-card">
                        <div class="meter-label"><span>Hiragana</span> <span>${hCount} / 46</span></div>
                        <div class="meter-bar"><div class="meter-fill" style="width:${(hCount/46)*100}%"></div></div>
                    </div>
                    <div class="meter-card">
                        <div class="meter-label"><span>Katakana</span> <span>${kCount} / 46</span></div>
                        <div class="meter-bar"><div class="meter-fill" style="width:${(kCount/46)*100}%"></div></div>
                    </div>
                    <div class="meter-card">
                        <div class="meter-label"><span>Kanji (N5)</span> <span>${kanjiCount} / 30</span></div>
                        <div class="meter-bar"><div class="meter-fill" style="width:${(kanjiCount/30)*100}%"></div></div>
                    </div>
                    <div class="meter-card">
                        <div class="meter-label"><span>JLPT N5 Vocab</span> <span>718 Words Deck</span></div>
                        <div class="meter-bar"><div class="meter-fill" style="width:100%; background: linear-gradient(90deg, #e5b95a, #ff6b9d);"></div></div>
                    </div>
                </div>
            </div>

            <!-- Onboarding & Personalization Status -->
            <div class="profile-section">
                <h4>Personalized Odyssey</h4>
                <div style="background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 12px; padding: 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
                    <div>
                        <div style="font-size: 13px; font-weight: 700; color: #fff;">
                            ${user.onboarding && user.onboarding.completed ? '✨ Personalized Journey Active' : '⛩️ Tailor Your Japanese Journey'}
                        </div>
                        <div style="font-size: 11.5px; color: #9595a6; margin-top: 2px;">
                            ${user.onboarding && user.onboarding.completed ? 'Level: ' + (user.onboarding.level ? user.onboarding.level.toUpperCase() : 'N5') + ' • ' + (user.onboarding.interests ? user.onboarding.interests.length : 0) + ' Interests selected' : 'Customize interests, JLPT goals, and daily pace.'}
                        </div>
                    </div>
                    <button type="button" class="secondary-btn" style="padding: 8px 14px; font-size: 12px; border-color: rgba(217, 74, 56, 0.4); color: #fff; background: rgba(217, 74, 56, 0.12); flex-shrink: 0;" onclick="saiKotoAuth.closeProfileModal(); if(window.saiKotoOnboarding) window.saiKotoOnboarding.open(1);">
                        ${user.onboarding && user.onboarding.completed ? 'Edit Preferences' : 'Begin Onboarding →'}
                    </button>
                </div>
            </div>

            <div class="profile-actions">
                ${user.isGuest ? `
                    <button class="primary-btn" onclick="saiKotoAuth.openAuthModal('register')">Create Account & Save Data</button>
                    <button class="secondary-btn" onclick="saiKotoAuth.openAuthModal('login')">Sign In</button>
                ` : `
                    <button class="secondary-btn" onclick="saiKotoAuth.openAuthModal('login')">Switch Account</button>
                    <button class="secondary-btn" style="color:#ff6f91; border-color:#5c2432;" onclick="saiKotoAuth.logout()">Log Out</button>
                `}
            </div>
        `;
    }

    ensureModals() {
        if (!document.getElementById('saikotoAuthModal')) {
            const authModal = document.createElement('div');
            authModal.id = 'saikotoAuthModal';
            authModal.className = 'saikoto-modal-overlay';
            authModal.style.display = 'none';
            authModal.innerHTML = `
                <div class="saikoto-modal-card">
                    <button class="modal-close-btn" onclick="saiKotoAuth.closeAuthModal()">✕</button>
                    <div class="modal-tabs">
                        <button id="tabLogin" class="modal-tab active" onclick="saiKotoAuth.switchAuthTab('login')">Sign In</button>
                        <button id="tabRegister" class="modal-tab" onclick="saiKotoAuth.switchAuthTab('register')">Create Profile</button>
                    </div>

                    <!-- Login Form -->
                    <div id="formLogin">
                        <h3 style="margin: 15px 0 5px;">🌸 Welcome Back</h3>
                        <p style="color:#888; font-size:13px; margin-bottom:20px;">Sign in to continue your Japanese journey.</p>
                        
                        <div class="form-group">
                            <label>Username</label>
                            <input id="loginUsername" type="text" placeholder="Enter username..." autocomplete="off">
                        </div>
                        <div class="form-group">
                            <label>Password</label>
                            <input id="loginPassword" type="password" placeholder="Enter password...">
                        </div>
                        <button class="primary-btn" style="width:100%; margin-top:15px;" onclick="saiKotoAuth.handleLoginSubmit()">Sign In</button>
                        
                        <div style="text-align:center; margin-top:15px;">
                            <a href="javascript:void(0)" onclick="saiKotoAuth.loginAsGuest(); saiKotoAuth.closeAuthModal();" style="color:#e5b95a; font-size:12px; text-decoration:none;">
                                🍃 Continue as Guest Traveler
                            </a>
                        </div>
                    </div>

                    <!-- Register Form -->
                    <div id="formRegister" style="display:none;">
                        <h3 style="margin: 15px 0 5px;">⛩️ Begin Your Odyssey</h3>
                        <p style="color:#888; font-size:13px; margin-bottom:20px;">Select your avatar and create your learner profile.</p>
                        
                        <div class="form-group">
                            <label>Username</label>
                            <input id="regUsername" type="text" placeholder="Your traveler name..." autocomplete="off">
                        </div>
                        <div class="form-group">
                            <label>Password</label>
                            <input id="regPassword" type="password" placeholder="Create password (min 4 chars)...">
                        </div>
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
                        <button class="primary-btn" style="width:100%; margin-top:15px;" onclick="saiKotoAuth.handleRegisterSubmit()">Create Profile & Start</button>
                    </div>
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

        // Add backdrop click to Auth modal if present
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

        // Keyboard navigation (Escape key & Enter on User Pill)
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

    handleLoginSubmit() {
        const u = document.getElementById('loginUsername').value;
        const p = document.getElementById('loginPassword').value;
        const res = this.login(u, p);
        if (res.success) {
            this.closeAuthModal();
        } else {
            alert(res.message);
        }
    }

    handleRegisterSubmit() {
        const u = document.getElementById('regUsername').value;
        const p = document.getElementById('regPassword').value;
        const a = this.selectedAvatarId || 'ninja';
        const res = this.register(u, p, a);
        if (res.success) {
            this.closeAuthModal();
        } else {
            alert(res.message);
        }
    }
}

// Instantiate auth
document.addEventListener('DOMContentLoaded', () => {
    window.saiKotoAuth = new SaiKotoAuth();
});
