/**
 * SaiKoto Interactive User Onboarding & Personalization Module
 * -------------------------------------------------------------
 * Identity: Japanese Editorial & Pinterest-style visual discovery
 * Features:
 * - 5-Step interactive flow:
 *   1. Discover Your Interests (Pinterest-style multi-select visual cards)
 *   2. Learning Goals (Multi-select goal checklist)
 *   3. Current Japanese Level (Single-select gauge from Beginner to N1)
 *   4. Learning Preferences (Daily duration, learning style, explanation language)
 *   5. Personalized Journey Welcome & curriculum recommendation
 * - Seamless integration with SaiKotoAuth localStorage session
 * - Smooth step navigation with state retention, progress tracking, and skip capability
 * - Extensible payload ready for Sensei AI and adaptive question generators
 */

(function () {
    'use strict';

    // ── ONBOARDING INTERESTS CATALOG ─────────────────────────
    const INTERESTS_DATA = [
        {
            id: 'anime-manga',
            labelEn: 'Anime & Manga',
            labelJp: 'アニメ・漫画',
            img: 'Anime.jpeg',
            desc: 'Subtitles, original manga & cultural tropes'
        },
        {
            id: 'culture',
            labelEn: 'Japanese Culture',
            labelJp: '日本文化',
            img: 'culture.jpeg',
            desc: 'Tea ceremonies, shrines, festivals & etiquette'
        },
        {
            id: 'food',
            labelEn: 'Japanese Food',
            labelJp: '日本料理',
            img: 'food.jpeg',
            desc: 'Ramen, sushi, izakaya menus & regional delicacies'
        },
        {
            id: 'travel',
            labelEn: 'Travelling in Japan',
            labelJp: '日本旅行',
            img: 'images/explore/fushimi-inari.jpg',
            desc: 'Navigating train stations, ryokans & scenic spots'
        },
        {
            id: 'technology',
            labelEn: 'Japanese Tech',
            labelJp: '日本の技術',
            img: 'tech.jpeg',
            desc: 'Shinkansen, robotics, gaming & innovation'
        },
        {
            id: 'history',
            labelEn: 'Japanese History',
            labelJp: '日本の歴史',
            img: 'images/explore/Golden-pavilion.jpeg',
            desc: 'Samurai era, castles, Edo period & folklore'
        },
        {
            id: 'language',
            labelEn: 'Japanese Language',
            labelJp: '日本語の美',
            img: 'images/explore/bamboo.jpeg',
            desc: 'Kanji stroke aesthetics, idioms & calligraphy'
        },
        {
            id: 'music',
            labelEn: 'Japanese Music',
            labelJp: '日本の音楽',
            img: 'music.jpeg',
            desc: 'J-Pop, City Pop, anime OSTs & traditional instruments'
        }
    ];

    // ── LEARNING GOALS ────────────────────────────────────────
    const GOALS_DATA = [
        { id: 'jlpt', title: 'Pass JLPT examinations', sub: 'JLPT合格を目指す', icon: '⛩️' },
        { id: 'speak', title: 'Speak Japanese confidently', sub: '自信を持って会話する', icon: '🗣️' },
        { id: 'anime-sub', title: 'Understand anime without subtitles', sub: '字幕なしでアニメ理解', icon: '🎬' },
        { id: 'travel-goal', title: 'Travel freely across Japan', sub: '現地を自由に旅行する', icon: '🗾' },
        { id: 'read-write', title: 'Read & write Japanese scripts', sub: '漢字・ひらがな・カタカナの完全習得', icon: '✍️' },
        { id: 'communicate', title: 'Communicate with Japanese people', sub: 'ネイティブとの温かい対話', icon: '🍵' }
    ];

    // ── PROFICIENCY LEVELS ───────────────────────────────────
    const LEVELS_DATA = [
        { id: 'beginner', badge: 'ゼロ', name: 'Complete Beginner', desc: 'No prior knowledge, starting from scratch' },
        { id: 'kana', badge: '仮名', name: 'Hiragana & Katakana', desc: 'Know basic alphabets, learning first words' },
        { id: 'n5', badge: 'N5', name: 'JLPT N5 (Basic)', desc: 'Elementary greetings, daily survival phrases' },
        { id: 'n4', badge: 'N4', name: 'JLPT N4 (Elementary)', desc: 'Basic conversations, simple daily topics' },
        { id: 'n3', badge: 'N3', name: 'JLPT N3 (Intermediate)', desc: 'Bridging everyday life and native media' },
        { id: 'n2', badge: 'N2', name: 'JLPT N2 (Upper Intermediate)', desc: 'Comfortable with nuances and newspapers' },
        { id: 'n1', badge: 'N1', name: 'JLPT N1 (Advanced)', desc: 'Near-native fluency across complex contexts' }
    ];

    // ── LEARNING PREFERENCES ─────────────────────────────────
    const PREF_TIMES = [
        { val: 5, title: '5 min / day', sub: 'Casual micro-learning' },
        { val: 15, title: '15 min / day', sub: 'Balanced & steady' },
        { val: 30, title: '30 min / day', sub: 'Focused immersion' },
        { val: 45, title: '45+ min / day', sub: 'Accelerated mastery' }
    ];

    const PREF_STYLES = [
        { id: 'visual', title: 'Visual & Cultural', sub: 'Photography, animations & mnemonics' },
        { id: 'interactive', title: 'Interactive Practice', sub: 'Quizzes, stroke drawing & exercises' },
        { id: 'structured', title: 'Structured Grammar', sub: 'Clear rules, SOV order & patterns' }
    ];

    const PREF_LANGS = [
        { id: 'english', title: 'English (英語)', sub: 'English explanations with Japanese kana' },
        { id: 'japanese', title: 'Japanese (日本語)', sub: 'Direct immersion with bilingual aids' }
    ];

    // ── SAIKOTO ONBOARDING CONTROLLER ────────────────────────
    class SaiKotoOnboarding {
        constructor() {
            this.storageKey = 'saikoto_onboarding_profile';
            this.currentStep = 1;
            this.totalSteps = 5;

            // In-memory selection state
            this.state = {
                interests: ['culture', 'travel', 'food'], // sensible starter defaults
                goals: ['speak', 'travel-goal'],
                level: 'beginner',
                preferences: {
                    dailyMinutes: 15,
                    learningStyle: 'visual',
                    explanationLanguage: 'english'
                },
                completed: false,
                skipped: false,
                completedAt: null
            };

            this.init();
        }

        init() {
            this.loadStoredData();
            this.injectModal();
            this.attachTriggers();
            this.autoPromptFirstVisit();
        }

        loadStoredData() {
            try {
                // First check active user in SaiKotoAuth
                if (window.saiKotoAuth && window.saiKotoAuth.currentUser && window.saiKotoAuth.currentUser.onboarding) {
                    this.state = Object.assign({}, this.state, window.saiKotoAuth.currentUser.onboarding);
                    return;
                }
                // Fallback to standalone localStorage
                const stored = localStorage.getItem(this.storageKey);
                if (stored) {
                    this.state = Object.assign({}, this.state, JSON.parse(stored));
                }
            } catch (err) {
                console.warn('SaiKoto Onboarding: Could not parse stored data', err);
            }
        }

        saveData(markCompleted = false) {
            if (markCompleted) {
                this.state.completed = true;
                this.state.skipped = false;
                this.state.completedAt = new Date().toISOString();
            }

            try {
                // 1. Save to standalone localStorage key
                localStorage.setItem(this.storageKey, JSON.stringify(this.state));

                // 2. Synchronize with active user profile in SaiKotoAuth if available
                if (window.saiKotoAuth && window.saiKotoAuth.currentUser) {
                    window.saiKotoAuth.currentUser.onboarding = Object.assign({}, this.state);
                    const users = window.saiKotoAuth.getUsers();
                    const key = window.saiKotoAuth.currentUser.username.toLowerCase();
                    if (users[key]) {
                        users[key].onboarding = window.saiKotoAuth.currentUser.onboarding;
                        window.saiKotoAuth.saveUsers(users);
                    }
                }
            } catch (err) {
                console.warn('SaiKoto Onboarding: Failed to save onboarding state', err);
            }
        }

        autoPromptFirstVisit() {
            // Prompt automatically on index.html if user has never completed or skipped onboarding
            const isHome = window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/') || window.location.pathname === '';
            const hasSeen = localStorage.getItem('saikoto_onboarding_prompted');
            
            if (isHome && !this.state.completed && !this.state.skipped && !hasSeen) {
                setTimeout(() => {
                    localStorage.setItem('saikoto_onboarding_prompted', 'true');
                    this.open();
                }, 900);
            }
        }

        injectModal() {
            if (document.getElementById('saikotoOnboardingModal')) return;

            const overlay = document.createElement('div');
            overlay.id = 'saikotoOnboardingModal';
            overlay.className = 'sk-onb-overlay';
            overlay.setAttribute('role', 'dialog');
            overlay.setAttribute('aria-modal', 'true');
            overlay.setAttribute('aria-labelledby', 'skOnbStepTitle');

            overlay.innerHTML = `
                <div class="sk-onb-container" onclick="event.stopPropagation()">
                    <!-- HEADER -->
                    <header class="sk-onb-header">
                        <div class="sk-onb-header-top">
                            <div class="sk-onb-brand-badge">
                                <img src="assets/logo.jpg" alt="SaiKoto" class="sk-onb-brand-seal">
                                <span>SaiKoto · 旅の準備</span>
                            </div>
                            <span class="sk-onb-step-tag" id="skOnbStepIndicator">ステップ 1 / 5</span>
                            <button type="button" class="sk-onb-skip-btn" id="skOnbSkipBtn" aria-label="Skip onboarding">
                                スキップ Skip
                            </button>
                        </div>
                        <div class="sk-onb-progress-bar" role="progressbar" aria-valuenow="20" aria-valuemin="0" aria-valuemax="100">
                            <div class="sk-onb-progress-fill" id="skOnbProgressFill" style="width: 20%;"></div>
                        </div>
                    </header>

                    <!-- BODY VIEWPORT -->
                    <main class="sk-onb-body" id="skOnbBody">
                        <!-- STEP 1: INTERESTS -->
                        <section class="sk-onb-step is-active" id="skOnbStep1" data-step="1">
                            <div class="sk-onb-step-header">
                                <span class="sk-onb-step-kicker">STEP 01 — 関心を見つける</span>
                                <h2 class="sk-onb-step-title" id="skOnbStepTitle">Discover Your Interests</h2>
                                <p class="sk-onb-step-subtitle">Select what fascinates you most about Japan to tailor your vocabulary, audio scenes, and reading labs.</p>
                                <div class="sk-onb-selection-hint">✨ Choose all that apply</div>
                            </div>
                            <div class="sk-onb-interests-grid" id="skOnbInterestsGrid">
                                ${INTERESTS_DATA.map(item => `
                                    <div class="sk-onb-card ${this.state.interests.includes(item.id) ? 'is-selected' : ''}" 
                                         data-id="${item.id}" 
                                         role="checkbox" 
                                         aria-checked="${this.state.interests.includes(item.id)}"
                                         tabindex="0">
                                        <div class="sk-onb-card-media">
                                            <img src="${item.img}" alt="${item.labelEn}" class="sk-onb-card-img" loading="lazy">
                                            <div class="sk-onb-card-scrim"></div>
                                            <div class="sk-onb-card-check">✓</div>
                                        </div>
                                        <div class="sk-onb-card-meta">
                                            <span class="sk-onb-card-label-jp">${item.labelJp}</span>
                                            <span class="sk-onb-card-label-en">${item.labelEn}</span>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </section>

                        <!-- STEP 2: LEARNING GOALS -->
                        <section class="sk-onb-step" id="skOnbStep2" data-step="2">
                            <div class="sk-onb-step-header">
                                <span class="sk-onb-step-kicker">STEP 02 — 目標の設定</span>
                                <h2 class="sk-onb-step-title">What is Your Primary Goal?</h2>
                                <p class="sk-onb-step-subtitle">Define what success looks like on your Japanese odyssey so SaiKoto prioritizes the right milestones.</p>
                                <div class="sk-onb-selection-hint">✨ Choose one or more goals</div>
                            </div>
                            <div class="sk-onb-goals-grid" id="skOnbGoalsGrid">
                                ${GOALS_DATA.map(goal => `
                                    <div class="sk-onb-goal-card ${this.state.goals.includes(goal.id) ? 'is-selected' : ''}" 
                                         data-id="${goal.id}" 
                                         role="checkbox" 
                                         aria-checked="${this.state.goals.includes(goal.id)}"
                                         tabindex="0">
                                        <div class="sk-onb-goal-icon">${goal.icon}</div>
                                        <div class="sk-onb-goal-info">
                                            <span class="sk-onb-goal-title">${goal.title}</span>
                                            <span class="sk-onb-goal-sub">${goal.sub}</span>
                                        </div>
                                        <div class="sk-onb-goal-box">✓</div>
                                    </div>
                                `).join('')}
                            </div>
                        </section>

                        <!-- STEP 3: PROFICIENCY LEVEL -->
                        <section class="sk-onb-step" id="skOnbStep3" data-step="3">
                            <div class="sk-onb-step-header">
                                <span class="sk-onb-step-kicker">STEP 03 — 現在の習熟度</span>
                                <h2 class="sk-onb-step-title">Where Are You Starting From?</h2>
                                <p class="sk-onb-step-subtitle">We will configure your starter lessons, calligraphy guides, and JLPT deck accordingly.</p>
                            </div>
                            <div class="sk-onb-levels-list" id="skOnbLevelsList">
                                ${LEVELS_DATA.map(lvl => `
                                    <div class="sk-onb-level-card ${this.state.level === lvl.id ? 'is-selected' : ''}" 
                                         data-id="${lvl.id}" 
                                         role="radio" 
                                         aria-checked="${this.state.level === lvl.id}"
                                         tabindex="0">
                                        <div class="sk-onb-level-badge">${lvl.badge}</div>
                                        <div class="sk-onb-level-info">
                                            <span class="sk-onb-level-name">${lvl.name}</span>
                                            <span class="sk-onb-level-desc">${lvl.desc}</span>
                                        </div>
                                        <div class="sk-onb-level-radio"></div>
                                    </div>
                                `).join('')}
                            </div>
                        </section>

                        <!-- STEP 4: PREFERENCES -->
                        <section class="sk-onb-step" id="skOnbStep4" data-step="4">
                            <div class="sk-onb-step-header">
                                <span class="sk-onb-step-kicker">STEP 04 — 学習のリズム</span>
                                <h2 class="sk-onb-step-title">Customize Your Daily Habit</h2>
                                <p class="sk-onb-step-subtitle">Set your pacing, immersion preference, and explanation style for a frictionless learning journey.</p>
                            </div>
                            <div class="sk-onb-prefs-wrap">
                                <!-- Study Time -->
                                <div class="sk-onb-pref-group">
                                    <div class="sk-onb-pref-label">
                                        <span>⏰</span> Preferred Daily Study Duration
                                    </div>
                                    <div class="sk-onb-pill-row" id="skOnbPrefTimeRow">
                                        ${PREF_TIMES.map(t => `
                                            <div class="sk-onb-pill-btn ${this.state.preferences.dailyMinutes === t.val ? 'is-selected' : ''}" 
                                                 data-val="${t.val}" role="radio" tabindex="0">
                                                <span class="sk-onb-pill-title">${t.title}</span>
                                                <span class="sk-onb-pill-sub">${t.sub}</span>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>

                                <!-- Learning Style -->
                                <div class="sk-onb-pref-group">
                                    <div class="sk-onb-pref-label">
                                        <span>🎨</span> Preferred Learning Style
                                    </div>
                                    <div class="sk-onb-pill-row" id="skOnbPrefStyleRow">
                                        ${PREF_STYLES.map(s => `
                                            <div class="sk-onb-pill-btn ${this.state.preferences.learningStyle === s.id ? 'is-selected' : ''}" 
                                                 data-id="${s.id}" role="radio" tabindex="0">
                                                <span class="sk-onb-pill-title">${s.title}</span>
                                                <span class="sk-onb-pill-sub">${s.sub}</span>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>

                                <!-- Explanation Language -->
                                <div class="sk-onb-pref-group">
                                    <div class="sk-onb-pref-label">
                                        <span>🌐</span> Explanation Language
                                    </div>
                                    <div class="sk-onb-pill-row" id="skOnbPrefLangRow">
                                        ${PREF_LANGS.map(l => `
                                            <div class="sk-onb-pill-btn ${this.state.preferences.explanationLanguage === l.id ? 'is-selected' : ''}" 
                                                 data-id="${l.id}" role="radio" tabindex="0">
                                                <span class="sk-onb-pill-title">${l.title}</span>
                                                <span class="sk-onb-pill-sub">${l.sub}</span>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>
                            </div>
                        </section>

                        <!-- STEP 5: WELCOME TO SAIKOTO -->
                        <section class="sk-onb-step" id="skOnbStep5" data-step="5">
                            <div class="sk-onb-welcome-wrap">
                                <div class="sk-onb-crest-circle">
                                    <img src="assets/logo.jpg" alt="SaiKoto Crest">
                                </div>
                                <h2 class="sk-onb-welcome-headline">Your Japanese Journey Begins</h2>
                                <p class="sk-onb-welcome-lead">
                                    We have personalized your SaiKoto path. From character strokes to real-world culture, every word you learn brings you closer to Japan.
                                </p>

                                <!-- Personalized Summary Card -->
                                <div class="sk-onb-plan-card">
                                    <div class="sk-onb-plan-header">
                                        <span class="sk-onb-plan-title">⛩️ PERSONALIZED CURRICULUM ARCHITECTURE</span>
                                        <span class="sk-onb-plan-badge" id="skOnbSummaryLevel">JLPT N5 Path</span>
                                    </div>
                                    <div class="sk-onb-plan-grid">
                                        <div class="sk-onb-plan-item">
                                            <span class="sk-onb-plan-item-label">Focus Areas</span>
                                            <span class="sk-onb-plan-item-val" id="skOnbSummaryInterests">Culture, Food, Travel</span>
                                        </div>
                                        <div class="sk-onb-plan-item">
                                            <span class="sk-onb-plan-item-label">Primary Goal</span>
                                            <span class="sk-onb-plan-item-val" id="skOnbSummaryGoal">Speak Japanese Confidently</span>
                                        </div>
                                        <div class="sk-onb-plan-item">
                                            <span class="sk-onb-plan-item-label">Daily Rhythm</span>
                                            <span class="sk-onb-plan-item-val" id="skOnbSummaryPace">15 min / day</span>
                                        </div>
                                    </div>
                                </div>

                                <!-- Recommended Starter Recommendation -->
                                <div class="sk-onb-recom-card" id="skOnbRecomCard">
                                    <div class="sk-onb-recom-icon" id="skOnbRecomIcon">🌸</div>
                                    <div class="sk-onb-recom-info">
                                        <div class="sk-onb-recom-tag" id="skOnbRecomTag">RECOMMENDED START</div>
                                        <div class="sk-onb-recom-title" id="skOnbRecomTitle">Master 46 Foundational Hiragana Characters</div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </main>

                    <!-- FOOTER CONTROLS -->
                    <footer class="sk-onb-footer">
                        <button type="button" class="sk-onb-btn-back" id="skOnbBtnBack" disabled>
                            ← 戻る Back
                        </button>
                        <button type="button" class="sk-onb-btn-next" id="skOnbBtnNext">
                            次へ進む Continue →
                        </button>
                    </footer>
                </div>
            `;

            document.body.appendChild(overlay);

            // Bind Events
            this.bindEvents(overlay);
        }

        bindEvents(overlay) {
            // Overlay Backdrop Close
            overlay.addEventListener('click', () => this.close());

            // Skip Button
            const skipBtn = overlay.querySelector('#skOnbSkipBtn');
            if (skipBtn) {
                skipBtn.addEventListener('click', () => {
                    this.state.skipped = true;
                    this.state.completed = false;
                    this.state.completedAt = null;
                    this.saveData(false);
                    this.close();
                    if (window.saiKotoAuth && typeof window.saiKotoAuth.showToast === 'function') {
                        window.saiKotoAuth.showToast('🪧 Preferences skipped. You can set them anytime from your Traveler Profile.');
                    }
                });
            }

            // Back Button
            const backBtn = overlay.querySelector('#skOnbBtnBack');
            if (backBtn) {
                backBtn.addEventListener('click', () => this.prevStep());
            }

            // Next / Continue Button
            const nextBtn = overlay.querySelector('#skOnbBtnNext');
            if (nextBtn) {
                nextBtn.addEventListener('click', () => {
                    if (this.currentStep === this.totalSteps) {
                        this.completeAndExit();
                    } else {
                        this.nextStep();
                    }
                });
            }

            // Escape Key Listener
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
                    this.close();
                }
            });

            // Step 1: Interests Card Clicks (Multi-Select)
            const cards = overlay.querySelectorAll('.sk-onb-card');
            cards.forEach(card => {
                const toggle = () => {
                    const id = card.getAttribute('data-id');
                    if (this.state.interests.includes(id)) {
                        this.state.interests = this.state.interests.filter(i => i !== id);
                        card.classList.remove('is-selected');
                        card.setAttribute('aria-checked', 'false');
                    } else {
                        this.state.interests.push(id);
                        card.classList.add('is-selected');
                        card.setAttribute('aria-checked', 'true');
                    }
                    this.saveData(false);
                };
                card.addEventListener('click', toggle);
                card.addEventListener('keydown', (e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        toggle();
                    }
                });
            });

            // Step 2: Goal Cards Clicks (Multi-Select)
            const goalCards = overlay.querySelectorAll('.sk-onb-goal-card');
            goalCards.forEach(card => {
                const toggle = () => {
                    const id = card.getAttribute('data-id');
                    if (this.state.goals.includes(id)) {
                        this.state.goals = this.state.goals.filter(g => g !== id);
                        card.classList.remove('is-selected');
                        card.setAttribute('aria-checked', 'false');
                    } else {
                        this.state.goals.push(id);
                        card.classList.add('is-selected');
                        card.setAttribute('aria-checked', 'true');
                    }
                    this.saveData(false);
                };
                card.addEventListener('click', toggle);
                card.addEventListener('keydown', (e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        toggle();
                    }
                });
            });

            // Step 3: Level Cards (Single-Select Radio)
            const levelCards = overlay.querySelectorAll('.sk-onb-level-card');
            levelCards.forEach(card => {
                const select = () => {
                    const id = card.getAttribute('data-id');
                    this.state.level = id;
                    levelCards.forEach(c => {
                        c.classList.remove('is-selected');
                        c.setAttribute('aria-checked', 'false');
                    });
                    card.classList.add('is-selected');
                    card.setAttribute('aria-checked', 'true');
                    this.saveData(false);
                };
                card.addEventListener('click', select);
                card.addEventListener('keydown', (e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        select();
                    }
                });
            });

            // Step 4: Time preference
            const timeBtns = overlay.querySelectorAll('#skOnbPrefTimeRow .sk-onb-pill-btn');
            timeBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const val = parseInt(btn.getAttribute('data-val'), 10);
                    this.state.preferences.dailyMinutes = val;
                    timeBtns.forEach(b => b.classList.remove('is-selected'));
                    btn.classList.add('is-selected');
                    this.saveData(false);
                });
            });

            // Step 4: Style preference
            const styleBtns = overlay.querySelectorAll('#skOnbPrefStyleRow .sk-onb-pill-btn');
            styleBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-id');
                    this.state.preferences.learningStyle = id;
                    styleBtns.forEach(b => b.classList.remove('is-selected'));
                    btn.classList.add('is-selected');
                    this.saveData(false);
                });
            });

            // Step 4: Language preference
            const langBtns = overlay.querySelectorAll('#skOnbPrefLangRow .sk-onb-pill-btn');
            langBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-id');
                    this.state.preferences.explanationLanguage = id;
                    langBtns.forEach(b => b.classList.remove('is-selected'));
                    btn.classList.add('is-selected');
                    this.saveData(false);
                });
            });
        }

        goToStep(stepNumber) {
            if (stepNumber < 1 || stepNumber > this.totalSteps) return;
            this.currentStep = stepNumber;

            // Update panels
            for (let i = 1; i <= this.totalSteps; i++) {
                const el = document.getElementById(`skOnbStep${i}`);
                if (el) {
                    if (i === this.currentStep) {
                        el.classList.add('is-active');
                    } else {
                        el.classList.remove('is-active');
                    }
                }
            }

            // Scroll top
            const bodyEl = document.getElementById('skOnbBody');
            if (bodyEl) bodyEl.scrollTop = 0;

            // Update indicator & progress bar
            const indicator = document.getElementById('skOnbStepIndicator');
            if (indicator) {
                indicator.textContent = `ステップ ${this.currentStep} / ${this.totalSteps}`;
            }

            const fill = document.getElementById('skOnbProgressFill');
            if (fill) {
                const pct = (this.currentStep / this.totalSteps) * 100;
                fill.style.width = `${pct}%`;
            }

            // Update Back Button state
            const backBtn = document.getElementById('skOnbBtnBack');
            if (backBtn) {
                backBtn.disabled = this.currentStep === 1;
            }

            // Update Next Button label
            const nextBtn = document.getElementById('skOnbBtnNext');
            if (nextBtn) {
                if (this.currentStep === this.totalSteps) {
                    nextBtn.innerHTML = 'Enter SaiKoto · 旅に出る ↗';
                } else {
                    nextBtn.innerHTML = '次へ進む Continue →';
                }
            }

            // Populate Step 5 Summary if arriving on Step 5
            if (this.currentStep === 5) {
                this.renderStep5Summary();
            }
        }

        nextStep() {
            if (this.currentStep < this.totalSteps) {
                this.goToStep(this.currentStep + 1);
            }
        }

        prevStep() {
            if (this.currentStep > 1) {
                this.goToStep(this.currentStep - 1);
            }
        }

        renderStep5Summary() {
            // Level label
            const lvlObj = LEVELS_DATA.find(l => l.id === this.state.level) || LEVELS_DATA[0];
            const sumLvl = document.getElementById('skOnbSummaryLevel');
            if (sumLvl) sumLvl.textContent = `${lvlObj.name} (${lvlObj.badge})`;

            // Interests label
            const interestNames = this.state.interests.map(id => {
                const item = INTERESTS_DATA.find(i => i.id === id);
                return item ? item.labelEn : id;
            });
            const sumInt = document.getElementById('skOnbSummaryInterests');
            if (sumInt) {
                sumInt.textContent = interestNames.length > 0 ? interestNames.slice(0, 3).join(', ') + (interestNames.length > 3 ? ` +${interestNames.length - 3}` : '') : 'All Japanese Topics';
            }

            // Goals label
            const firstGoalObj = GOALS_DATA.find(g => this.state.goals.includes(g.id)) || GOALS_DATA[0];
            const sumGoal = document.getElementById('skOnbSummaryGoal');
            if (sumGoal) sumGoal.textContent = firstGoalObj.title;

            // Rhythm label
            const sumPace = document.getElementById('skOnbSummaryPace');
            if (sumPace) sumPace.textContent = `${this.state.preferences.dailyMinutes} min / day`;

            // Recommendation Card logic
            const recomIcon = document.getElementById('skOnbRecomIcon');
            const recomTag = document.getElementById('skOnbRecomTag');
            const recomTitle = document.getElementById('skOnbRecomTitle');

            if (this.state.level === 'beginner') {
                if (recomIcon) recomIcon.textContent = '🌸';
                if (recomTag) recomTag.textContent = 'RECOMMENDED FIRST STEP · LEVEL 1';
                if (recomTitle) recomTitle.textContent = 'Master 46 Foundational Hiragana Characters in the Brush Lab';
            } else if (this.state.level === 'kana') {
                if (recomIcon) recomIcon.textContent = '⚡';
                if (recomTag) recomTag.textContent = 'RECOMMENDED NEXT STEP · LEVEL 2';
                if (recomTitle) recomTitle.textContent = 'Unlock Katakana Loanwords & First 50 JLPT N5 Vocab Cards';
            } else if (this.state.interests.includes('culture') || this.state.interests.includes('travel')) {
                if (recomIcon) recomIcon.textContent = '🗾';
                if (recomTag) recomTag.textContent = 'CURATED CULTURAL JOURNEY';
                if (recomTitle) recomTitle.textContent = 'Explore Kyoto, Osaka & Nara in the Interactive Prefecture Lab';
            } else {
                if (recomIcon) recomIcon.textContent = '⛩️';
                if (recomTag) recomTag.textContent = 'CURRICULUM ARCHITECTURE';
                if (recomTitle) recomTitle.textContent = 'Begin JLPT N5 Core Grammar & Animated Theater';
            }
        }

        completeAndExit() {
            this.saveData(true);
            this.state.skipped = false;
            this.saveData(false);
            this.close();

            if (window.saiKotoAuth && typeof window.saiKotoAuth.showToast === 'function') {
                window.saiKotoAuth.showToast('🌸 Welcome to SaiKoto! Your personalized journey is ready.');
            }

            // If user selected beginner or kana, smoothly route to recommended first step if on home
            if (this.state.level === 'beginner' && window.location.pathname.endsWith('index.html')) {
                const target = document.getElementById('explore-saikoto');
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        }

        open(stepNumber = 1) {
            const overlay = document.getElementById('saikotoOnboardingModal');
            if (overlay) {
                this.goToStep(stepNumber);
                overlay.classList.add('is-open');
                document.body.style.overflow = 'hidden';
            }
        }

        close() {
            const overlay = document.getElementById('saikotoOnboardingModal');
            if (overlay) {
                overlay.classList.remove('is-open');
                document.body.style.overflow = '';
            }
        }

        attachTriggers() {
            // Check for buttons with attribute data-open-onboarding
            document.querySelectorAll('[data-open-onboarding]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.open(1);
                });
            });
        }
    }

    // Initialize once DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.saiKotoOnboarding = new SaiKotoOnboarding();
        });
    } else {
        window.saiKotoOnboarding = new SaiKotoOnboarding();
    }
})();
