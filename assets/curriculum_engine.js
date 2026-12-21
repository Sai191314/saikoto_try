/**
 * SaiKoto JLPT N5 Curriculum Engine
 * Core interactivity: 10-step lesson player, Mode A (Learn) & Mode B (JLPT),
 * Star unscrambler, Mistake Rescue Vault, Readiness radar, and audio synthesis.
 */

(function () {
    'use strict';

    class SaiKotoCurriculumEngine {
        constructor() {
            this.data = window.SAIKOTO_CURRICULUM || null;
            this.storageKey = 'saikoto_curriculum_progress_v1';
            this.mistakesKey = 'saikoto_curriculum_mistakes_v1';
            
            this.state = {
                mode: 'learn', // 'learn' | 'jlpt'
                levelFilter: 'all', // 'all' | 1 | 2 | 3 | 4 | 5 | 6
                skillFilter: 'all',
                searchQuery: '',
                activeLesson: null,
                activeStep: 1, // 1 to 10
                activeDrill: null,
                activeDrillIndex: 0,
                drillAnswers: {},
                starOrderSelection: [],
                rescueMode: false,
                rescueQuestions: []
            };

            this.progress = this.loadProgress();
            this.mistakes = this.loadMistakes();

            this.init();
        }

        loadProgress() {
            try {
                return JSON.parse(localStorage.getItem(this.storageKey)) || {
                    completedLessons: [],
                    completedDrills: [],
                    skillScores: { vocabulary: 10, grammar: 10, kanji: 10, reading: 10, listening: 10, production: 10 }
                };
            } catch (e) {
                return { completedLessons: [], completedDrills: [], skillScores: {} };
            }
        }

        saveProgress() {
            try {
                localStorage.setItem(this.storageKey, JSON.stringify(this.progress));
            } catch (e) {}
        }

        loadMistakes() {
            try {
                return JSON.parse(localStorage.getItem(this.mistakesKey)) || [];
            } catch (e) {
                return [];
            }
        }

        saveMistakes() {
            try {
                localStorage.setItem(this.mistakesKey, JSON.stringify(this.mistakes));
            } catch (e) {}
        }

        logMistake(mistakeObj) {
            const entry = {
                id: 'm_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
                timestamp: new Date().toISOString(),
                ...mistakeObj
            };
            this.mistakes.unshift(entry);
            // Keep maximum 50 most recent mistakes
            if (this.mistakes.length > 50) this.mistakes.pop();
            this.saveMistakes();
            this.renderHeaderStats();
        }

        clearMistake(mistakeId) {
            this.mistakes = this.mistakes.filter(m => m.id !== mistakeId);
            this.saveMistakes();
            this.renderHeaderStats();
        }

        init() {
            if (!this.data) {
                console.error("SaiKoto Curriculum Data not loaded!");
                return;
            }
            this.bindGlobalEvents();
            this.renderHeaderStats();
            this.renderRoadmap();
        }

        bindGlobalEvents() {
            // Level Filter Buttons
            const levelButtons = document.querySelectorAll('.curriculum-level-pill');
            levelButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    levelButtons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.state.levelFilter = btn.dataset.level;
                    this.renderRoadmap();
                });
            });

            // Mode Switcher (Learn vs JLPT)
            const modeTabs = document.querySelectorAll('.curriculum-mode-tab');
            modeTabs.forEach(tab => {
                tab.addEventListener('click', (e) => {
                    modeTabs.forEach(t => t.classList.remove('active'));
                    tab.classList.add('active');
                    this.state.mode = tab.dataset.mode;
                    this.renderRoadmap();
                });
            });

            // Search input
            const searchInput = document.getElementById('curriculumSearchInput');
            if (searchInput) {
                searchInput.addEventListener('input', (e) => {
                    this.state.searchQuery = e.target.value.toLowerCase().trim();
                    this.renderRoadmap();
                });
            }

            // Rescue Mission Launcher
            const rescueBtn = document.getElementById('launchRescueBtn');
            if (rescueBtn) {
                rescueBtn.addEventListener('click', () => this.launchRescueMission());
            }

            // Modal Close Buttons
            document.querySelectorAll('.modal-close-curriculum').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.closeModals();
                });
            });

            // Global Escape key
            window.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') this.closeModals();
            });
        }

        closeModals() {
            const playerModal = document.getElementById('curriculumPlayerModal');
            if (playerModal) playerModal.classList.remove('active');
            const drillModal = document.getElementById('curriculumDrillModal');
            if (drillModal) drillModal.classList.remove('active');
            const rescueModal = document.getElementById('curriculumRescueModal');
            if (rescueModal) rescueModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }

        speak(text) {
            if (window.saiAudio && typeof window.saiAudio.speak === 'function') {
                window.saiAudio.speak(text);
            } else if ('speechSynthesis' in window) {
                const u = new SpeechSynthesisUtterance(text);
                u.lang = 'ja-JP';
                window.speechSynthesis.speak(u);
            }
        }

        playChime(isCorrect) {
            if (window.saiAudio) {
                if (isCorrect && typeof window.saiAudio.playCorrectSound === 'function') {
                    window.saiAudio.playCorrectSound();
                } else if (!isCorrect && typeof window.saiAudio.playWrongSound === 'function') {
                    window.saiAudio.playWrongSound();
                }
            }
        }

        // Calculate Readiness & Stats
        calculateReadiness() {
            const total = this.data.lessons.length;
            const completedCount = this.progress.completedLessons.length;
            const drillCount = this.progress.completedDrills.length;
            const mistakeCount = this.mistakes.length;

            const lessonWeight = (completedCount / total) * 55;
            const drillWeight = (drillCount / total) * 35;
            const mistakePenalty = Math.min(mistakeCount * 1.5, 20);

            const score = Math.max(0, Math.min(100, Math.round(lessonWeight + drillWeight - mistakePenalty + (completedCount > 0 ? 5 : 0))));
            return {
                score,
                completedCount,
                drillCount,
                total,
                mistakesCount: mistakeCount
            };
        }

        renderHeaderStats() {
            const stats = this.calculateReadiness();

            const scoreEl = document.getElementById('statReadinessScore');
            if (scoreEl) scoreEl.textContent = `${stats.score}%`;

            const gaugeFill = document.getElementById('statReadinessBar');
            if (gaugeFill) gaugeFill.style.width = `${stats.score}%`;

            const compEl = document.getElementById('statCompletedCount');
            if (compEl) compEl.textContent = `${stats.completedCount} / ${stats.total}`;

            const drillsEl = document.getElementById('statDrillsCount');
            if (drillsEl) drillsEl.textContent = `${stats.drillCount} / ${stats.total}`;

            const mistakesEl = document.getElementById('statMistakesCount');
            if (mistakesEl) mistakesEl.textContent = `${stats.mistakesCount}`;

            const rescueBtn = document.getElementById('launchRescueBtn');
            if (rescueBtn) {
                if (stats.mistakesCount > 0) {
                    rescueBtn.classList.remove('hidden');
                    rescueBtn.innerHTML = `<span>🚨 Launch Rescue Mission</span> <span class="badge-count">${stats.mistakesCount}</span>`;
                } else {
                    rescueBtn.innerHTML = `<span>⚡ Practice Drill</span> <span class="badge-count">0</span>`;
                }
            }

            // Radar/Category score updates
            const categories = ['vocabulary', 'grammar', 'kanji', 'reading', 'listening', 'production'];
            categories.forEach(cat => {
                const el = document.getElementById(`radar-${cat}`);
                if (el) {
                    const val = Math.min(100, Math.round((stats.completedCount / stats.total) * 90 + 10));
                    el.style.width = `${val}%`;
                    const label = document.getElementById(`radar-val-${cat}`);
                    if (label) label.textContent = `${val}%`;
                }
            });
        }

        // Render Level Sections and Cards
        renderRoadmap() {
            const container = document.getElementById('curriculumRoadmapGrid');
            if (!container) return;

            const { metadata, lessons } = this.data;
            const selectedLevel = this.state.levelFilter;
            const query = this.state.searchQuery;

            container.innerHTML = '';

            metadata.levels.forEach(levelInfo => {
                if (selectedLevel !== 'all' && String(levelInfo.level) !== String(selectedLevel)) {
                    return;
                }

                // Filter lessons for this level
                const levelLessons = lessons.filter(l => l.level === levelInfo.level).filter(l => {
                    if (!query) return true;
                    return (
                        l.title.toLowerCase().includes(query) ||
                        l.titleJa.toLowerCase().includes(query) ||
                        l.canDo.toLowerCase().includes(query) ||
                        l.id.toLowerCase().includes(query)
                    );
                });

                if (levelLessons.length === 0 && query) return;

                // Level Section
                const section = document.createElement('div');
                section.className = 'curriculum-level-section';

                const completedInLevel = levelLessons.filter(l => this.progress.completedLessons.includes(l.id)).length;
                const totalInLevel = levelLessons.length;
                const progressPct = totalInLevel > 0 ? Math.round((completedInLevel / totalInLevel) * 100) : 0;

                section.innerHTML = `
                    <div class="curriculum-level-header">
                        <div class="level-header-left">
                            <span class="level-icon-badge">${levelInfo.icon}</span>
                            <div>
                                <div class="level-badge-tag">${levelInfo.badge} • LEVEL ${levelInfo.level}</div>
                                <h2 class="level-heading">${levelInfo.titleJa} <span class="level-heading-en">${levelInfo.title}</span></h2>
                                <p class="level-subtitle">${levelInfo.subtitle}</p>
                            </div>
                        </div>
                        <div class="level-header-right">
                            <div class="level-progress-status">
                                <span>${completedInLevel} of ${totalInLevel} Completed</span>
                                <span class="level-pct-badge">${progressPct}%</span>
                            </div>
                            <div class="level-mini-bar">
                                <div class="level-mini-bar-fill" style="width: ${progressPct}%"></div>
                            </div>
                            <div class="level-cando-summary">
                                <strong>Can-Do Milestone:</strong> ${levelInfo.canDoSummary}
                            </div>
                        </div>
                    </div>
                    <div class="curriculum-lesson-cards-grid" id="level-grid-${levelInfo.level}"></div>
                `;

                container.appendChild(section);

                const cardsGrid = section.querySelector(`#level-grid-${levelInfo.level}`);

                levelLessons.forEach(lesson => {
                    const card = this.createLessonCard(lesson);
                    cardsGrid.appendChild(card);
                });
            });
        }

        createLessonCard(lesson) {
            const card = document.createElement('div');
            card.className = 'curriculum-lesson-card';
            
            // Check prerequisites
            const isUnlocked = lesson.prerequisites.length === 0 || 
                lesson.prerequisites.every(preId => this.progress.completedLessons.includes(preId));
            
            const isCompleted = this.progress.completedLessons.includes(lesson.id);
            const isDrillCompleted = this.progress.completedDrills.includes(lesson.id);

            if (!isUnlocked) {
                card.classList.add('locked');
            }
            if (isCompleted) {
                card.classList.add('completed');
            }

            card.innerHTML = `
                <div class="card-top-row">
                    <span class="lesson-id-tag">${lesson.id}</span>
                    <div class="card-status-badges">
                        ${isCompleted ? '<span class="badge-status done">✓ Learned</span>' : ''}
                        ${isDrillCompleted ? '<span class="badge-status jlpt-pass">🎯 JLPT Mastered</span>' : ''}
                        ${!isUnlocked ? '<span class="badge-status locked">🔒 Locked</span>' : ''}
                    </div>
                </div>
                <h3 class="lesson-title-ja">${lesson.titleJa}</h3>
                <div class="lesson-title-en">${lesson.title}</div>
                
                <div class="lesson-cando-box">
                    <div class="cando-label">🎯 Can-Do Target</div>
                    <div class="cando-text">${lesson.canDo}</div>
                </div>

                <div class="lesson-features-chips">
                    <span class="feat-chip">📖 ${lesson.vocabulary.length} Vocab</span>
                    <span class="feat-chip">✍️ ${lesson.kanji.length} Kanji</span>
                    <span class="feat-chip">🧩 ${lesson.grammar.length} Patterns</span>
                    <span class="feat-chip">🎧 Audio Dialogue</span>
                </div>

                <div class="lesson-actions-row">
                    ${isUnlocked ? `
                        <button class="btn-lesson-primary" data-action="learn" data-id="${lesson.id}">
                            🗾 Learn Lesson (10 Steps)
                        </button>
                        <button class="btn-lesson-secondary" data-action="jlpt" data-id="${lesson.id}">
                            🎯 JLPT Drill
                        </button>
                    ` : `
                        <div class="locked-hint-text">
                            Requires: ${lesson.prerequisites.join(', ')}
                        </div>
                    `}
                </div>
            `;

            if (isUnlocked) {
                const learnBtn = card.querySelector('[data-action="learn"]');
                if (learnBtn) {
                    learnBtn.addEventListener('click', () => this.openLessonPlayer(lesson.id));
                }
                const drillBtn = card.querySelector('[data-action="jlpt"]');
                if (drillBtn) {
                    drillBtn.addEventListener('click', () => this.openJLPTDrill(lesson.id));
                }
            }

            return card;
        }

        // ==========================================
        // 10-STEP LESSON PLAYER
        // ==========================================
        openLessonPlayer(lessonId) {
            const lesson = this.data.lessons.find(l => l.id === lessonId);
            if (!lesson) return;

            this.state.activeLesson = lesson;
            this.state.activeStep = 1;

            const modal = document.getElementById('curriculumPlayerModal');
            if (!modal) return;

            modal.classList.add('active');
            document.body.style.overflow = 'hidden';

            this.renderLessonPlayerHeader();
            this.renderLessonPlayerTabs();
            this.renderCurrentLessonStep();
        }

        renderLessonPlayerHeader() {
            const { activeLesson } = this.state;
            const headerEl = document.getElementById('playerLessonTitle');
            if (headerEl) {
                headerEl.innerHTML = `
                    <span class="player-lid">${activeLesson.id}</span>
                    <span class="player-ja">${activeLesson.titleJa}</span>
                    <span class="player-en">${activeLesson.title}</span>
                `;
            }

            const canDoEl = document.getElementById('playerCanDoBox');
            if (canDoEl) {
                canDoEl.innerHTML = `
                    <strong>🎯 Can-Do Objective:</strong> ${activeLesson.canDo}
                    <div class="player-context-tag">📍 ${activeLesson.situation.location}</div>
                `;
            }
        }

        renderLessonPlayerTabs() {
            const steps = [
                { num: 1, name: "Context", icon: "🎯" },
                { num: 2, name: "Diagnostic", icon: "🔥" },
                { num: 3, name: "Vocab", icon: "📖" },
                { num: 4, name: "Kanji", icon: "✍️" },
                { num: 5, name: "Grammar", icon: "🧩" },
                { num: 6, name: "Dialogue", icon: "💬" },
                { num: 7, name: "See & Know", icon: "👁️" },
                { num: 8, name: "Recall", icon: "🧠" },
                { num: 9, name: "Star ★", icon: "⚡" },
                { num: 10, name: "Real & Cult", icon: "📜" }
            ];

            const navContainer = document.getElementById('playerStepNav');
            if (!navContainer) return;

            navContainer.innerHTML = '';
            steps.forEach(s => {
                const tab = document.createElement('button');
                tab.className = `player-step-tab ${s.num === this.state.activeStep ? 'active' : ''} ${s.num < this.state.activeStep ? 'passed' : ''}`;
                tab.innerHTML = `<span class="tab-icon">${s.icon}</span> <span class="tab-num">${s.num}.</span> ${s.name}`;
                tab.addEventListener('click', () => {
                    this.state.activeStep = s.num;
                    this.renderLessonPlayerTabs();
                    this.renderCurrentLessonStep();
                });
                navContainer.appendChild(tab);
            });
        }

        renderCurrentLessonStep() {
            const container = document.getElementById('playerStepContent');
            if (!container) return;

            container.innerHTML = '';
            const { activeLesson, activeStep } = this.state;

            const stepWrapper = document.createElement('div');
            stepWrapper.className = 'player-step-container animate-fade-in';

            switch (activeStep) {
                case 1:
                    stepWrapper.innerHTML = this.buildStep1Content(activeLesson);
                    break;
                case 2:
                    stepWrapper.innerHTML = this.buildStep2Content(activeLesson);
                    break;
                case 3:
                    stepWrapper.innerHTML = this.buildStep3Content(activeLesson);
                    break;
                case 4:
                    stepWrapper.innerHTML = this.buildStep4Content(activeLesson);
                    break;
                case 5:
                    stepWrapper.innerHTML = this.buildStep5Content(activeLesson);
                    break;
                case 6:
                    stepWrapper.innerHTML = this.buildStep6Content(activeLesson);
                    break;
                case 7:
                    stepWrapper.innerHTML = this.buildStep7Content(activeLesson);
                    break;
                case 8:
                    stepWrapper.innerHTML = this.buildStep8Content(activeLesson);
                    break;
                case 9:
                    stepWrapper.innerHTML = this.buildStep9Content(activeLesson);
                    break;
                case 10:
                    stepWrapper.innerHTML = this.buildStep10Content(activeLesson);
                    break;
            }

            container.appendChild(stepWrapper);
            this.bindStepInteractions(activeStep, stepWrapper);

            // Bottom Nav Controls
            this.renderStepNavigationControls(container);
        }

        renderStepNavigationControls(container) {
            const controls = document.createElement('div');
            controls.className = 'player-footer-controls';

            const prevBtn = document.createElement('button');
            prevBtn.className = 'btn-step-nav prev';
            prevBtn.innerHTML = `← Previous Step`;
            prevBtn.disabled = this.state.activeStep === 1;
            prevBtn.addEventListener('click', () => {
                if (this.state.activeStep > 1) {
                    this.state.activeStep--;
                    this.renderLessonPlayerTabs();
                    this.renderCurrentLessonStep();
                }
            });

            const nextBtn = document.createElement('button');
            nextBtn.className = 'btn-step-nav next';
            if (this.state.activeStep < 10) {
                nextBtn.innerHTML = `Next Step (${this.state.activeStep + 1}/10) →`;
                nextBtn.addEventListener('click', () => {
                    this.state.activeStep++;
                    this.renderLessonPlayerTabs();
                    this.renderCurrentLessonStep();
                });
            } else {
                nextBtn.innerHTML = `🎉 Complete Lesson & Claim XP!`;
                nextBtn.classList.add('celebration');
                nextBtn.addEventListener('click', () => this.finishLesson());
            }

            controls.appendChild(prevBtn);
            controls.appendChild(nextBtn);
            container.appendChild(controls);
        }

        // ==========================================
        // STEP BUILDERS (1 to 10)
        // ==========================================
        buildStep1Content(lesson) {
            return `
                <div class="step-header-banner">
                    <span class="step-badge">STEP 1 OF 10</span>
                    <h2>Can-Do Milestone & Real-World Setting</h2>
                    <p>Anchor yourself in authentic Japanese communication.</p>
                </div>
                <div class="step-card-glass">
                    <div class="situation-grid">
                        <div class="situation-col">
                            <h3>📍 Real-World Location</h3>
                            <div class="situation-tag">${lesson.situation.location}</div>
                            <h3 style="margin-top: 16px;">🎌 Social Context</h3>
                            <p class="situation-desc">${lesson.situation.context}</p>
                        </div>
                        <div class="situation-col">
                            <h3>⛩️ Cultural Insight</h3>
                            <div class="cultural-insight-box">
                                ${lesson.situation.culture}
                            </div>
                        </div>
                    </div>
                </div>
                <div class="step-card-glass target-card">
                    <h3>🏆 Your Can-Do Target for this Lesson:</h3>
                    <div class="cando-hero-statement">
                        "${lesson.canDo}"
                    </div>
                </div>
            `;
        }

        buildStep2Content(lesson) {
            const w = lesson.warmUp;
            return `
                <div class="step-header-banner">
                    <span class="step-badge">STEP 2 OF 10</span>
                    <h2>Diagnostic Warm-Up</h2>
                    <p>Test your intuition before we dive into the core mechanics.</p>
                </div>
                <div class="step-card-glass">
                    <p class="diagnostic-prompt">${w.prompt}</p>
                    <div class="diagnostic-question">${w.question}</div>
                    <div class="diagnostic-options-list" id="diagnosticOptions">
                        ${w.options.map((opt, idx) => `
                            <button class="diagnostic-option-btn" data-idx="${idx}">${opt}</button>
                        `).join('')}
                    </div>
                    <div id="diagnosticFeedback" class="diagnostic-feedback-box hidden"></div>
                </div>
            `;
        }

        buildStep3Content(lesson) {
            return `
                <div class="step-header-banner">
                    <span class="step-badge">STEP 3 OF 10</span>
                    <h2>Essential Vocabulary in Context</h2>
                    <p>High-frequency words with authentic audio and practical usage notes.</p>
                </div>
                <div class="vocab-cards-grid">
                    ${lesson.vocabulary.map(v => `
                        <div class="vocab-item-card">
                            <div class="vocab-card-header">
                                <span class="vocab-word">${v.kanji !== v.word ? `${v.kanji} <span class="furigana-sub">(${v.furigana})</span>` : v.word}</span>
                                <button class="btn-audio-circle" data-speak="${v.audioText || v.word}" title="Listen Pronunciation">🔊</button>
                            </div>
                            <div class="vocab-romaji">${v.romaji}</div>
                            <div class="vocab-meaning">${v.meaning}</div>
                            ${v.usageNote ? `<div class="vocab-note">💡 ${v.usageNote}</div>` : ''}
                        </div>
                    `).join('')}
                </div>
            `;
        }

        buildStep4Content(lesson) {
            return `
                <div class="step-header-banner">
                    <span class="step-badge">STEP 4 OF 10</span>
                    <h2>Kanji Roots & Authentic Compounds</h2>
                    <p>Build characters through stroke count, On/Kun readings, and real-world compound words.</p>
                </div>
                <div class="kanji-cards-grid">
                    ${lesson.kanji.map(k => `
                        <div class="kanji-mastery-card">
                            <div class="kanji-big-char">${k.character}</div>
                            <div class="kanji-meta">
                                <div class="kanji-meaning">${k.meaning}</div>
                                <div class="kanji-readings">
                                    <span><strong>On:</strong> ${k.onYomi}</span>
                                    <span><strong>Kun:</strong> ${k.kunYomi}</span>
                                    <span class="strokes-pill">${k.strokes} strokes</span>
                                </div>
                            </div>
                            <div class="kanji-compounds-list">
                                <div class="compounds-title">Authentic Compounds:</div>
                                ${k.compounds.map(c => `
                                    <div class="compound-item">
                                        <span class="c-word">${c.word} (${c.reading})</span>
                                        <span class="c-mean">${c.meaning}</span>
                                        <button class="btn-mini-audio" data-speak="${c.reading || c.word}">🔊</button>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        buildStep5Content(lesson) {
            return `
                <div class="step-header-banner">
                    <span class="step-badge">STEP 5 OF 10</span>
                    <h2>Grammar Formulas & Mental Models</h2>
                    <p>Understand the underlying cognitive model behind Japanese sentence mechanics.</p>
                </div>
                <div class="grammar-points-container">
                    ${lesson.grammar.map(g => `
                        <div class="grammar-card-glass">
                            <div class="grammar-formula-badge">${g.formula}</div>
                            <h3 class="grammar-point-title">${g.title}</h3>
                            
                            <div class="mental-model-box">
                                <div class="model-badge">🧠 Mental Model</div>
                                <p>${g.mentalModel}</p>
                            </div>

                            <p class="grammar-explanation-text">${g.explanation}</p>

                            <div class="grammar-examples-shelf">
                                <div class="examples-header">Target Examples:</div>
                                ${g.examples.map(ex => `
                                    <div class="example-row">
                                        <div class="ex-top">
                                            <span class="ex-ja">${ex.ja}</span>
                                            <button class="btn-mini-audio" data-speak="${ex.ja}">🔊</button>
                                        </div>
                                        <div class="ex-romaji">${ex.romaji}</div>
                                        <div class="ex-en">${ex.en}</div>
                                        ${ex.breakdown ? `<div class="ex-breakdown">🔍 ${ex.breakdown}</div>` : ''}
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        buildStep6Content(lesson) {
            const d = lesson.dialogue;
            return `
                <div class="step-header-banner">
                    <span class="step-badge">STEP 6 OF 10</span>
                    <h2>Real-World Dialogue: ${d.title}</h2>
                    <p>Setting: ${d.setting}</p>
                    <div style="margin-top: 12px;">
                        <button class="btn-play-all-dialogue" id="playAllDialogueBtn">▶️ Play Full Audio Dialogue</button>
                    </div>
                </div>
                <div class="dialogue-chat-container" id="dialogueChatBox">
                    ${d.lines.map((line, idx) => `
                        <div class="chat-bubble-row ${idx % 2 === 0 ? 'speaker-a' : 'speaker-b'}">
                            <div class="speaker-avatar" title="${line.speaker} (${line.role})">${line.avatar || '🗣️'}</div>
                            <div class="chat-bubble-body">
                                <div class="speaker-name">${line.speaker} <span class="speaker-role">(${line.role})</span></div>
                                <div class="line-japanese">${line.ja}</div>
                                <div class="line-romaji">${line.romaji}</div>
                                <div class="line-english">${line.en}</div>
                            </div>
                            <button class="btn-audio-bubble" data-speak="${line.ja}">🔊</button>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        buildStep7Content(lesson) {
            return `
                <div class="step-header-banner">
                    <span class="step-badge">STEP 7 OF 10</span>
                    <h2>See & Recognize (Recognition Drills)</h2>
                    <p>Detect grammar patterns and contextual meaning in active challenges.</p>
                </div>
                <div class="recognition-questions-list">
                    ${lesson.recognition.map((rec, qIdx) => `
                        <div class="recognition-card" id="rec-q-${qIdx}">
                            <div class="rec-q-num">QUESTION ${qIdx + 1} OF ${lesson.recognition.length}</div>
                            <div class="rec-question-text">${rec.question}</div>
                            <div class="rec-options-grid">
                                ${rec.options.map((opt, oIdx) => `
                                    <button class="rec-opt-btn" data-q="${qIdx}" data-opt="${oIdx}">${opt}</button>
                                `).join('')}
                            </div>
                            <div class="rec-feedback-box hidden" id="rec-feedback-${qIdx}"></div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        buildStep8Content(lesson) {
            return `
                <div class="step-header-banner">
                    <span class="step-badge">STEP 8 OF 10</span>
                    <h2>Active Recall & Sentence Retrieval</h2>
                    <p>Retrieve Japanese directly from memory. Test your active production speed.</p>
                </div>
                <div class="recall-cards-container">
                    ${lesson.recall.map((rc, idx) => `
                        <div class="recall-card" id="recall-card-${idx}">
                            <div class="recall-header">
                                <span class="recall-badge">RECALL #${idx + 1}</span>
                            </div>
                            <div class="recall-prompt">${rc.prompt}</div>
                            
                            <div class="recall-hints-row">
                                <button class="btn-reveal-hint" data-recall="${idx}">💡 Reveal Word Hints</button>
                                <div class="hints-tags-box hidden" id="recall-hints-${idx}">
                                    ${rc.hints ? rc.hints.map(h => `<span class="hint-tag">${h}</span>`).join('') : ''}
                                </div>
                            </div>

                            <div class="recall-answer-box hidden" id="recall-ans-${idx}">
                                <div class="ans-label">Expected Japanese:</div>
                                <div class="ans-japanese">${rc.expected}</div>
                                <button class="btn-mini-audio" data-speak="${rc.expected}">🔊 Listen</button>
                            </div>

                            <div class="recall-actions">
                                <button class="btn-show-answer" data-recall="${idx}">Check Expected Answer</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        buildStep9Content(lesson) {
            const prod = lesson.production[0] || null;
            if (!prod) return `<div class="step-card-glass">No Star Questions defined.</div>`;

            return `
                <div class="step-header-banner">
                    <span class="step-badge">STEP 9 OF 10</span>
                    <h2>JLPT Star Unscramble (文の組み立て ★)</h2>
                    <p>Official JLPT Mondai 2 format. Arrange the word chips into grammatical order.</p>
                </div>
                <div class="star-interactive-container">
                    <div class="star-prompt-text">${prod.prompt}</div>

                    <div class="star-slots-row" id="starSlotsRow">
                        <div class="star-slot" data-slot="0"><span class="slot-num">1</span><span class="slot-content"></span></div>
                        <div class="star-slot" data-slot="1"><span class="slot-num">2</span><span class="slot-content"></span></div>
                        <div class="star-slot star-target-slot" data-slot="2"><span class="slot-num">★ 3</span><span class="slot-content"></span></div>
                        <div class="star-slot" data-slot="3"><span class="slot-num">4</span><span class="slot-content"></span></div>
                    </div>

                    <div class="star-chips-pool" id="starChipsPool">
                        ${prod.parts.map((p, idx) => `
                            <button class="star-word-chip" data-part-idx="${idx}" data-word="${p}">${p}</button>
                        `).join('')}
                    </div>

                    <div class="star-controls-row">
                        <button class="btn-star-reset" id="resetStarBtn">↺ Reset Chips</button>
                        <button class="btn-star-check" id="checkStarBtn">Check Sentence Order</button>
                    </div>

                    <div class="star-feedback-box hidden" id="starFeedbackBox"></div>
                </div>
            `;
        }

        buildStep10Content(lesson) {
            const r = lesson.reading;
            const l = lesson.listening;
            const c = lesson.cultureNote;
            const m = lesson.mistakeAnalysis;

            return `
                <div class="step-header-banner">
                    <span class="step-badge">STEP 10 OF 10</span>
                    <h2>Realia Reading, Listening Comprehension & Traps</h2>
                    <p>Real documents, authentic notices, listening comprehension, and error immunity.</p>
                </div>
                
                <div class="step10-layout-grid">
                    <!-- Realia Reading -->
                    <div class="step10-card">
                        <div class="step10-header">📜 Realia Reading: ${r.title}</div>
                        <div class="realia-notice-paper">
                            <pre class="realia-text">${r.text}</pre>
                        </div>
                        <div class="realia-questions-box">
                            ${r.questions.map((rq, qIdx) => `
                                <div class="rq-item">
                                    <div class="rq-q">${rq.question}</div>
                                    <div class="rq-opts">
                                        ${rq.options.map((opt, oIdx) => `
                                            <button class="rq-opt-btn" data-correct="${oIdx === rq.correctIndex}" data-exp="${encodeURIComponent(rq.explanation)}">${opt}</button>
                                        `).join('')}
                                    </div>
                                    <div class="rq-feedback hidden"></div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Listening Comprehension -->
                    <div class="step10-card">
                        <div class="step10-header">🎧 Listening Task: ${l.title}</div>
                        <p class="audio-prompt-instruction">${l.audioPrompt}</p>
                        <button class="btn-play-listening-audio" data-speak="${l.dialogue}">
                            🔊 Listen Spoken Audio
                        </button>
                        <div class="listening-questions-box">
                            ${l.questions.map((lq, qIdx) => `
                                <div class="rq-item">
                                    <div class="rq-q">${lq.question}</div>
                                    <div class="rq-opts">
                                        ${lq.options.map((opt, oIdx) => `
                                            <button class="lq-opt-btn" data-correct="${oIdx === lq.correctIndex}" data-exp="${encodeURIComponent(lq.explanation)}">${opt}</button>
                                        `).join('')}
                                    </div>
                                    <div class="lq-feedback hidden"></div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>

                <!-- Culture & Mistake Analysis -->
                <div class="step10-footer-grid">
                    <div class="culture-card-glass">
                        <h3>⛩️ ${c.title}</h3>
                        <p>${c.content}</p>
                        <div class="culture-tip">💡 <strong>Practical Pro-Tip:</strong> ${c.practicalTip}</div>
                    </div>
                    <div class="mistake-analysis-card">
                        <h3>⚠️ Common Pitfall & Trap Analysis</h3>
                        <div class="mistake-title">${m.commonMistake}</div>
                        <p class="mistake-why"><strong>Why it happens:</strong> ${m.whyItHappens}</p>
                        <div class="mistake-correction"><strong>Correction:</strong> ${m.correction}</div>
                        <div class="mistake-contrast-badge">${m.contrastExample}</div>
                    </div>
                </div>
            `;
        }

        // Bind interactive events within each step
        bindStepInteractions(stepNum, container) {
            // Audio button clicks
            container.querySelectorAll('[data-speak]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const text = btn.dataset.speak;
                    this.speak(text);
                });
            });

            // Step 2: Diagnostic Option selection
            if (stepNum === 2) {
                const warmUp = this.state.activeLesson.warmUp;
                const options = container.querySelectorAll('.diagnostic-option-btn');
                const feedback = container.querySelector('#diagnosticFeedback');

                options.forEach(optBtn => {
                    optBtn.addEventListener('click', () => {
                        const chosen = parseInt(optBtn.dataset.idx, 10);
                        const isCorrect = chosen === warmUp.correctIndex;
                        options.forEach(b => b.classList.remove('selected', 'correct', 'wrong'));
                        optBtn.classList.add(isCorrect ? 'correct' : 'wrong');

                        feedback.classList.remove('hidden', 'success', 'error');
                        feedback.classList.add(isCorrect ? 'success' : 'error');
                        feedback.innerHTML = `
                            <strong>${isCorrect ? '🎉 正解 (Correct)!' : '❌ 惜しい (Not quite)!'}</strong>
                            <p>${warmUp.explanation}</p>
                        `;
                        this.playChime(isCorrect);
                    });
                });
            }

            // Step 6: Play All Dialogue
            if (stepNum === 6) {
                const playAllBtn = container.querySelector('#playAllDialogueBtn');
                if (playAllBtn) {
                    playAllBtn.addEventListener('click', () => {
                        const lines = this.state.activeLesson.dialogue.lines;
                        let current = 0;
                        const speakNext = () => {
                            if (current < lines.length) {
                                this.speak(lines[current].ja);
                                current++;
                                setTimeout(speakNext, 3200);
                            }
                        };
                        speakNext();
                    });
                }
            }

            // Step 7: Recognition Quiz Options
            if (stepNum === 7) {
                const recData = this.state.activeLesson.recognition;
                container.querySelectorAll('.rec-opt-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const qIdx = parseInt(btn.dataset.q, 10);
                        const oIdx = parseInt(btn.dataset.opt, 10);
                        const qItem = recData[qIdx];
                        const isCorrect = oIdx === qItem.correctIndex;

                        const parentCard = container.querySelector(`#rec-q-${qIdx}`);
                        parentCard.querySelectorAll('.rec-opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
                        btn.classList.add(isCorrect ? 'correct' : 'wrong');

                        const fb = parentCard.querySelector(`#rec-feedback-${qIdx}`);
                        fb.classList.remove('hidden', 'correct', 'wrong');
                        fb.classList.add(isCorrect ? 'correct' : 'wrong');
                        fb.innerHTML = `
                            <strong>${isCorrect ? '✓ Correct!' : '✗ Incorrect'}</strong>
                            <p>${qItem.explanation}</p>
                        `;
                        this.playChime(isCorrect);

                        if (!isCorrect) {
                            this.logMistake({
                                lessonId: this.state.activeLesson.id,
                                skill: 'recognition',
                                question: qItem.question,
                                userAnswer: qItem.options[oIdx],
                                correctAnswer: qItem.options[qItem.correctIndex],
                                explanation: qItem.explanation
                            });
                        }
                    });
                });
            }

            // Step 8: Active Recall Flashcard interactions
            if (stepNum === 8) {
                container.querySelectorAll('.btn-reveal-hint').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const idx = btn.dataset.recall;
                        const hintsBox = container.querySelector(`#recall-hints-${idx}`);
                        if (hintsBox) hintsBox.classList.toggle('hidden');
                    });
                });

                container.querySelectorAll('.btn-show-answer').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const idx = btn.dataset.recall;
                        const ansBox = container.querySelector(`#recall-ans-${idx}`);
                        if (ansBox) ansBox.classList.remove('hidden');
                    });
                });
            }

            // Step 9: Star Unscramble
            if (stepNum === 9) {
                this.initStarInteractive(container);
            }

            // Step 10: Realia and Listening quiz buttons
            if (stepNum === 10) {
                container.querySelectorAll('.rq-opt-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const isCorrect = btn.dataset.correct === 'true';
                        const exp = decodeURIComponent(btn.dataset.exp);
                        const parent = btn.closest('.rq-item');
                        parent.querySelectorAll('.rq-opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
                        btn.classList.add(isCorrect ? 'correct' : 'wrong');
                        const fb = parent.querySelector('.rq-feedback');
                        fb.classList.remove('hidden', 'correct', 'wrong');
                        fb.classList.add(isCorrect ? 'correct' : 'wrong');
                        fb.innerHTML = `<strong>${isCorrect ? '✓ Correct!' : '✗ Review notice'}</strong> <p>${exp}</p>`;
                        this.playChime(isCorrect);
                    });
                });

                container.querySelectorAll('.lq-opt-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const isCorrect = btn.dataset.correct === 'true';
                        const exp = decodeURIComponent(btn.dataset.exp);
                        const parent = btn.closest('.rq-item');
                        parent.querySelectorAll('.lq-opt-btn').forEach(b => b.classList.remove('correct', 'wrong'));
                        btn.classList.add(isCorrect ? 'correct' : 'wrong');
                        const fb = parent.querySelector('.lq-feedback');
                        fb.classList.remove('hidden', 'correct', 'wrong');
                        fb.classList.add(isCorrect ? 'correct' : 'wrong');
                        fb.innerHTML = `<strong>${isCorrect ? '✓ Correct!' : '✗ Listen again'}</strong> <p>${exp}</p>`;
                        this.playChime(isCorrect);
                    });
                });
            }
        }

        initStarInteractive(container) {
            const prod = this.state.activeLesson.production[0];
            if (!prod) return;

            let placedParts = [];
            const pool = container.querySelector('#starChipsPool');
            const slots = container.querySelectorAll('.star-slot');
            const feedback = container.querySelector('#starFeedbackBox');
            const checkBtn = container.querySelector('#checkStarBtn');
            const resetBtn = container.querySelector('#resetStarBtn');

            const refreshSlots = () => {
                slots.forEach((slot, idx) => {
                    const contentSpan = slot.querySelector('.slot-content');
                    if (placedParts[idx]) {
                        contentSpan.textContent = placedParts[idx].word;
                        slot.classList.add('filled');
                    } else {
                        contentSpan.textContent = '';
                        slot.classList.remove('filled');
                    }
                });
            };

            pool.querySelectorAll('.star-word-chip').forEach(chip => {
                chip.addEventListener('click', () => {
                    if (chip.classList.contains('used')) return;
                    if (placedParts.length >= 4) return;

                    const idx = parseInt(chip.dataset.partIdx, 10);
                    const word = chip.dataset.word;
                    placedParts.push({ idx, word, chipEl: chip });
                    chip.classList.add('used');
                    refreshSlots();
                });
            });

            resetBtn.addEventListener('click', () => {
                placedParts = [];
                pool.querySelectorAll('.star-word-chip').forEach(c => c.classList.remove('used'));
                slots.forEach(s => s.classList.remove('filled', 'correct', 'wrong'));
                feedback.classList.add('hidden');
                refreshSlots();
            });

            checkBtn.addEventListener('click', () => {
                if (placedParts.length < 4) {
                    alert("Please arrange all 4 word blocks before checking!");
                    return;
                }

                const userOrder = placedParts.map(p => p.idx);
                const isMatch = JSON.stringify(userOrder) === JSON.stringify(prod.correctOrder);

                slots.forEach((s, i) => {
                    s.classList.remove('correct', 'wrong');
                    if (isMatch) s.classList.add('correct');
                    else s.classList.add('wrong');
                });

                feedback.classList.remove('hidden', 'correct', 'wrong');
                feedback.classList.add(isMatch ? 'correct' : 'wrong');

                const starWord = prod.parts[prod.correctOrder[prod.starIndex]];

                feedback.innerHTML = `
                    <div class="star-fb-headline">${isMatch ? '🎉 正解 (Correct Sentence Order)!' : '❌ Incorrect Order'}</div>
                    <div class="star-fb-full">${prod.fullSentence}</div>
                    <div class="star-fb-solution">★ Star Word (Slot ${prod.starIndex + 1}): <strong>${starWord}</strong></div>
                    <p class="star-fb-exp">${prod.explanation}</p>
                `;

                this.playChime(isMatch);

                if (!isMatch) {
                    this.logMistake({
                        lessonId: this.state.activeLesson.id,
                        skill: 'production',
                        question: prod.prompt,
                        userAnswer: placedParts.map(p => p.word).join(' '),
                        correctAnswer: prod.fullSentence,
                        explanation: prod.explanation
                    });
                }
            });
        }

        finishLesson() {
            const { activeLesson } = this.state;
            if (!this.progress.completedLessons.includes(activeLesson.id)) {
                this.progress.completedLessons.push(activeLesson.id);
                this.saveProgress();
            }

            // Award XP through auth system
            if (window.saiKotoAuth && typeof window.saiKotoAuth.addXP === 'function') {
                window.saiKotoAuth.addXP(activeLesson.xp || 35);
            }

            this.playChime(true);
            this.renderHeaderStats();
            this.renderRoadmap();

            // Render Celebration Screen inside modal
            const container = document.getElementById('playerStepContent');
            if (container) {
                container.innerHTML = `
                    <div class="celebration-hero-screen animate-fade-in">
                        <div class="celebration-confetti">🌸 ✨ ⛩️ 🏆 🌸</div>
                        <h2 class="celebration-title">Lesson ${activeLesson.id} Mastered!</h2>
                        <h3 class="celebration-title-ja">${activeLesson.titleJa}</h3>
                        <p class="celebration-subtitle">You have successfully satisfied the Can-Do objective:</p>
                        <div class="celebration-cando-badge">"${activeLesson.canDo}"</div>

                        <div class="celebration-xp-award">
                            <span class="xp-icon">⚡</span>
                            <span class="xp-amount">+${activeLesson.xp || 35} XP Awarded!</span>
                        </div>

                        <div class="celebration-buttons-shelf">
                            <button class="btn-celebration-primary" id="btnTakeDrillNow">🎯 Take JLPT Drill for ${activeLesson.id}</button>
                            <button class="btn-celebration-secondary" id="btnNextLessonNow">Next Lesson ➔</button>
                            <button class="btn-celebration-text" id="btnCloseCelebration">Return to Roadmap ⛩️</button>
                        </div>
                    </div>
                `;

                document.getElementById('btnTakeDrillNow')?.addEventListener('click', () => {
                    this.closeModals();
                    this.openJLPTDrill(activeLesson.id);
                });

                document.getElementById('btnNextLessonNow')?.addEventListener('click', () => {
                    const currentIndex = this.data.lessons.findIndex(l => l.id === activeLesson.id);
                    if (currentIndex >= 0 && currentIndex < this.data.lessons.length - 1) {
                        const nextLesson = this.data.lessons[currentIndex + 1];
                        this.openLessonPlayer(nextLesson.id);
                    } else {
                        this.closeModals();
                    }
                });

                document.getElementById('btnCloseCelebration')?.addEventListener('click', () => {
                    this.closeModals();
                });
            }
        }

        // ==========================================
        // MODE B: JLPT DRILL RUNNER
        // ==========================================
        openJLPTDrill(lessonId) {
            const lesson = this.data.lessons.find(l => l.id === lessonId);
            if (!lesson) return;

            this.state.activeDrill = lesson;
            this.state.activeDrillIndex = 0;
            this.state.drillAnswers = {};

            const modal = document.getElementById('curriculumDrillModal');
            if (!modal) return;

            modal.classList.add('active');
            document.body.style.overflow = 'hidden';

            this.renderJLPTDrillView();
        }

        buildDrillQuestions(lesson) {
            // Assembles 5 targeted JLPT exam items from the lesson
            const list = [];

            // 1. Vocabulary / Kanji reading (Mondai 1)
            if (lesson.kanji.length > 0 && lesson.kanji[0].compounds.length > 0) {
                const k = lesson.kanji[0];
                const c = k.compounds[0];
                list.push({
                    type: "Mondai 1: 漢字読み (Kanji Reading)",
                    question: `下線の 言葉は どう 書きますか。<br>「<strong>${c.word}</strong>」`,
                    options: [c.reading, c.reading + 'い', c.reading.slice(0, -1), c.reading + 'ん'],
                    correctIndex: 0,
                    explanation: `「${c.word}」の 正しい 読み方は 「${c.reading}」です。意味：${c.meaning}`,
                    skill: 'kanji'
                });
            }

            // 2. Grammar Particle Selection (Mondai 1)
            if (lesson.recognition.length > 0) {
                const rec = lesson.recognition[0];
                list.push({
                    type: "Mondai 1: 文の文法 (Grammar Form & Particles)",
                    question: rec.question,
                    options: rec.options,
                    correctIndex: rec.correctIndex,
                    explanation: rec.explanation,
                    skill: 'grammar'
                });
            }

            // 3. Star Unscramble (Mondai 2 ★)
            if (lesson.production.length > 0) {
                const prod = lesson.production[0];
                const starWord = prod.parts[prod.correctOrder[prod.starIndex]];
                list.push({
                    type: "Mondai 2: 文の組み立て ★ (Star Sentence Composition)",
                    question: `${prod.prompt}<br>【★】に 入る ものは どれですか。<br><span style="font-size:0.9rem; color:var(--text-muted);">Options: 1: ${prod.parts[0]} | 2: ${prod.parts[1]} | 3: ${prod.parts[2]} | 4: ${prod.parts[3]}</span>`,
                    options: prod.parts,
                    correctIndex: prod.correctOrder[prod.starIndex],
                    explanation: `Full sentence: ${prod.fullSentence}<br>${prod.explanation}`,
                    skill: 'production'
                });
            }

            // 4. Realia Reading (Mondai 4-6)
            if (lesson.reading.questions.length > 0) {
                const rq = lesson.reading.questions[0];
                list.push({
                    type: `Mondai 6: 情報検索 (Realia: ${lesson.reading.title})`,
                    question: `${lesson.reading.text.split('\n').slice(0, 3).join('<br>')}<br><br><strong>Q: ${rq.question}</strong>`,
                    options: rq.options,
                    correctIndex: rq.correctIndex,
                    explanation: rq.explanation,
                    skill: 'reading'
                });
            }

            // 5. Listening Comprehension (Mondai 1-4)
            if (lesson.listening.questions.length > 0) {
                const lq = lesson.listening.questions[0];
                list.push({
                    type: "Mondai 1: 課題理解 (Task-Based Listening)",
                    question: `<strong>Audio Dialogue:</strong> 「${lesson.listening.dialogue}」<br><br><strong>Q: ${lq.question}</strong>`,
                    options: lq.options,
                    correctIndex: lq.correctIndex,
                    explanation: lq.explanation,
                    audio: lesson.listening.dialogue,
                    skill: 'listening'
                });
            }

            return list;
        }

        renderJLPTDrillView() {
            const container = document.getElementById('drillModalContent');
            if (!container) return;

            const lesson = this.state.activeDrill;
            const questions = this.buildDrillQuestions(lesson);
            const currentQ = questions[this.state.activeDrillIndex];

            if (!currentQ) {
                this.renderDrillSummary(questions);
                return;
            }

            container.innerHTML = `
                <div class="drill-view-container animate-fade-in">
                    <div class="drill-header-row">
                        <div>
                            <span class="drill-tag">🎯 JLPT N5 PRACTICE DRILL</span>
                            <span class="drill-lid">${lesson.id} • ${lesson.titleJa}</span>
                        </div>
                        <div class="drill-progress-tag">
                            Question ${this.state.activeDrillIndex + 1} of ${questions.length}
                        </div>
                    </div>

                    <div class="drill-question-box">
                        <div class="drill-q-type">${currentQ.type}</div>
                        <div class="drill-q-text">${currentQ.question}</div>
                        ${currentQ.audio ? `
                            <div style="margin: 12px 0;">
                                <button class="btn-play-listening-audio" data-speak="${currentQ.audio}">🔊 Play Dialogue Audio</button>
                            </div>
                        ` : ''}
                    </div>

                    <div class="drill-options-grid" id="drillOptionsGrid">
                        ${currentQ.options.map((opt, idx) => `
                            <button class="drill-opt-btn" data-idx="${idx}">
                                <span class="opt-num">${idx + 1}</span>
                                <span class="opt-text">${opt}</span>
                            </button>
                        `).join('')}
                    </div>

                    <div class="drill-explanation-box hidden" id="drillExpBox"></div>

                    <div class="drill-footer-nav">
                        <button class="btn-drill-next hidden" id="drillNextBtn">
                            ${this.state.activeDrillIndex < questions.length - 1 ? 'Next Question →' : 'Complete Drill & View Scorecard 🎉'}
                        </button>
                    </div>
                </div>
            `;

            const audioBtn = container.querySelector('[data-speak]');
            if (audioBtn) {
                audioBtn.addEventListener('click', () => this.speak(audioBtn.dataset.speak));
            }

            const optButtons = container.querySelectorAll('.drill-opt-btn');
            const expBox = container.querySelector('#drillExpBox');
            const nextBtn = container.querySelector('#drillNextBtn');

            optButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const chosen = parseInt(btn.dataset.idx, 10);
                    const isCorrect = chosen === currentQ.correctIndex;
                    this.state.drillAnswers[this.state.activeDrillIndex] = {
                        chosen,
                        correct: isCorrect,
                        question: currentQ
                    };

                    optButtons.forEach(b => b.classList.remove('selected', 'correct', 'wrong'));
                    btn.classList.add(isCorrect ? 'correct' : 'wrong');

                    expBox.classList.remove('hidden', 'correct', 'wrong');
                    expBox.classList.add(isCorrect ? 'correct' : 'wrong');
                    expBox.innerHTML = `
                        <div class="drill-exp-header">
                            ${isCorrect ? '🎉 正解 (Correct Answer)!' : '❌ 不正解 (Incorrect)'}
                        </div>
                        <div class="drill-contrast-row">
                            <span class="contrast-your">Your Answer: ${currentQ.options[chosen]}</span>
                            <span class="contrast-correct">Correct Answer: ${currentQ.options[currentQ.correctIndex]}</span>
                        </div>
                        <div class="drill-exp-why">
                            <strong>Why?</strong> ${currentQ.explanation}
                        </div>
                    `;

                    this.playChime(isCorrect);
                    nextBtn.classList.remove('hidden');

                    if (!isCorrect) {
                        this.logMistake({
                            lessonId: lesson.id,
                            skill: currentQ.skill || 'general',
                            question: currentQ.question,
                            userAnswer: currentQ.options[chosen],
                            correctAnswer: currentQ.options[currentQ.correctIndex],
                            explanation: currentQ.explanation
                        });
                    }
                });
            });

            nextBtn.addEventListener('click', () => {
                this.state.activeDrillIndex++;
                this.renderJLPTDrillView();
            });
        }

        renderDrillSummary(questions) {
            const container = document.getElementById('drillModalContent');
            if (!container) return;

            const lesson = this.state.activeDrill;
            let correctCount = 0;
            const mistakeItems = [];

            questions.forEach((q, i) => {
                const ans = this.state.drillAnswers[i];
                if (ans && ans.correct) {
                    correctCount++;
                } else if (ans) {
                    mistakeItems.push(ans);
                }
            });

            const total = questions.length;
            const scorePct = Math.round((correctCount / total) * 100);
            const isPassed = scorePct >= 60;

            if (isPassed && !this.progress.completedDrills.includes(lesson.id)) {
                this.progress.completedDrills.push(lesson.id);
                this.saveProgress();
                if (window.saiKotoAuth && typeof window.saiKotoAuth.addXP === 'function') {
                    window.saiKotoAuth.addXP(30);
                }
            }

            this.renderHeaderStats();
            this.renderRoadmap();

            container.innerHTML = `
                <div class="drill-summary-container animate-fade-in">
                    <div class="summary-badge">${isPassed ? '🏆 PASSED' : '⚠️ REVIEW NEEDED'}</div>
                    <h2>JLPT N5 Drill Scorecard: ${lesson.id}</h2>
                    <div class="summary-score-large">${scorePct}%</div>
                    <p class="summary-score-detail">${correctCount} of ${total} Questions Correct</p>

                    ${isPassed ? `
                        <div class="summary-pass-box">
                            🎉 Excellent mastery! You demonstrated solid competency in this lesson's official JLPT format.
                            <br><strong>+30 Bonus XP Awarded!</strong>
                        </div>
                    ` : `
                        <div class="summary-retry-box">
                            Keep going! The questions you missed have been saved to your <strong>Mistake Vault</strong> for targeted contrast training.
                        </div>
                    `}

                    ${mistakeItems.length > 0 ? `
                        <div class="summary-mistakes-breakdown">
                            <h3>🔍 Deep Error Analysis (${mistakeItems.length} items logged):</h3>
                            ${mistakeItems.map(m => `
                                <div class="mistake-breakdown-card">
                                    <div class="mb-q">${m.question.type}</div>
                                    <div class="mb-contrast">
                                        <span class="mb-wrong">Your answer: ${m.question.options[m.chosen]}</span>
                                        <span class="mb-right">Correct answer: ${m.question.options[m.question.correctIndex]}</span>
                                    </div>
                                    <div class="mb-exp">${m.question.explanation}</div>
                                </div>
                            `).join('')}
                        </div>
                    ` : ''}

                    <div class="summary-buttons-row">
                        <button class="btn-summary-primary" id="btnRetryDrill">↺ Retry Drill</button>
                        <button class="btn-summary-secondary" id="btnCloseDrill">Close to Roadmap ⛩️</button>
                    </div>
                </div>
            `;

            document.getElementById('btnRetryDrill')?.addEventListener('click', () => {
                this.openJLPTDrill(lesson.id);
            });

            document.getElementById('btnCloseDrill')?.addEventListener('click', () => {
                this.closeModals();
            });
        }

        // ==========================================
        // MISTAKE RESCUE MISSION
        // ==========================================
        launchRescueMission() {
            if (this.mistakes.length === 0) {
                alert("Awesome! Your Mistake Vault is completely clear right now. Keep learning lessons to build your Japanese strength!");
                return;
            }

            const modal = document.getElementById('curriculumRescueModal');
            if (!modal) return;

            modal.classList.add('active');
            document.body.style.overflow = 'hidden';

            // Pick up to 5 mistakes
            this.state.rescueQuestions = this.mistakes.slice(0, 5);
            this.renderRescueView(0);
        }

        renderRescueView(index) {
            const container = document.getElementById('rescueModalContent');
            if (!container) return;

            const qList = this.state.rescueQuestions;
            const item = qList[index];

            if (!item) {
                // Completed Rescue Mission
                container.innerHTML = `
                    <div class="rescue-cleared-screen animate-fade-in">
                        <div class="rescue-trophy">⚡ 🏆 ⚡</div>
                        <h2>Rescue Mission Accomplished!</h2>
                        <p>You confronted your previous mistakes and corrected them through active recall.</p>
                        <div class="rescue-xp-pill">+25 XP Rescue Bonus Awarded!</div>
                        <button class="btn-rescue-done" id="btnFinishRescue">Return to Dashboard ⛩️</button>
                    </div>
                `;

                if (window.saiKotoAuth && typeof window.saiKotoAuth.addXP === 'function') {
                    window.saiKotoAuth.addXP(25);
                }

                document.getElementById('btnFinishRescue')?.addEventListener('click', () => {
                    this.closeModals();
                });
                return;
            }

            container.innerHTML = `
                <div class="rescue-mission-card animate-fade-in">
                    <div class="rescue-header">
                        <span class="rescue-badge-tag">🚨 MISTAKE RESCUE DRILL (${index + 1}/${qList.length})</span>
                        <span class="rescue-skill-tag">${item.skill.toUpperCase()}</span>
                    </div>

                    <div class="rescue-question-prompt">
                        ${item.question}
                    </div>

                    <div class="rescue-previous-error">
                        ⚠️ <strong>Your Previous Choice:</strong> ${item.userAnswer}
                    </div>

                    <div class="rescue-prompt-input-row">
                        <label>State the Correct Answer:</label>
                        <input type="text" id="rescueInput" placeholder="Type or state the correct Japanese..." autocomplete="off">
                        <button class="btn-rescue-submit" id="btnSubmitRescue">Verify Correction</button>
                    </div>

                    <div class="rescue-solution-box hidden" id="rescueSolutionBox">
                        <div class="solution-correct"><strong>Correct Solution:</strong> ${item.correctAnswer}</div>
                        <p class="solution-exp">${item.explanation}</p>
                        <div class="rescue-actions">
                            <button class="btn-clear-mistake-entry" id="btnClearMistakeBtn">✓ Mark Mistake Cleared!</button>
                            <button class="btn-next-rescue-q" id="btnNextRescueBtn">Next Rescue Item →</button>
                        </div>
                    </div>
                </div>
            `;

            const input = container.querySelector('#rescueInput');
            const submitBtn = container.querySelector('#btnSubmitRescue');
            const solBox = container.querySelector('#rescueSolutionBox');
            const clearBtn = container.querySelector('#btnClearMistakeBtn');
            const nextBtn = container.querySelector('#btnNextRescueBtn');

            submitBtn.addEventListener('click', () => {
                solBox.classList.remove('hidden');
                this.playChime(true);
            });

            clearBtn.addEventListener('click', () => {
                this.clearMistake(item.id);
                clearBtn.textContent = 'Cleared! ✓';
                clearBtn.disabled = true;
            });

            nextBtn.addEventListener('click', () => {
                this.renderRescueView(index + 1);
            });
        }
    }

    // Auto-init on DOMContentLoaded
    document.addEventListener('DOMContentLoaded', () => {
        window.saiCurriculumEngine = new SaiKotoCurriculumEngine();
    });

})();
