/**
 * SaiKoto Practice Arena — Reusable Targeted Practice & Daily Challenge Engine
 * ---------------------------------------------------------------------------
 * Reuses SaiKoto's audio, auth, and question-data architecture without modifying
 * or duplicating the existing JLPT N5 Proficiency Exam.
 */

(function () {
    'use strict';

    const STATS_KEY = 'saikoto_practice_arena_stats';
    const SESSION_STORAGE_KEY = 'saikoto_practice_arena_session';

    function getTodayKey() {
        const d = new Date();
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function shuffle(arr, rng = Math.random) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(rng() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function createSeededRng(seedStr) {
        let h = 2166136261 >>> 0;
        for (let i = 0; i < seedStr.length; i++) {
            h ^= seedStr.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return function () {
            h += 0x6D2B79F5;
            let t = Math.imul(h ^ (h >>> 15), 1 | h);
            t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    // ── Session persistence helpers (sessionStorage) ──────────────────────

    function saveSessionToStorage(session) {
        try {
            sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
        } catch (e) {}
    }

    function loadSessionFromStorage() {
        try {
            const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
            if (!raw) return null;
            const session = JSON.parse(raw);
            if (!session || !session.items || !session.items.length) return null;
            return session;
        } catch (e) {
            return null;
        }
    }

    function clearSessionStorage() {
        try {
            sessionStorage.removeItem(SESSION_STORAGE_KEY);
        } catch (e) {}
    }

    function loadArenaStats() {
        try {
            const raw = JSON.parse(localStorage.getItem(STATS_KEY));
            if (raw && typeof raw === 'object') {
                return {
                    sessionsCompleted: raw.sessionsCompleted || 0,
                    masteredIds: Array.isArray(raw.masteredIds) ? raw.masteredIds : [],
                    missedIds: Array.isArray(raw.missedIds) ? raw.missedIds : [],
                    bestScores: raw.bestScores && typeof raw.bestScores === 'object' ? raw.bestScores : {}
                };
            }
        } catch (e) {}
        return { sessionsCompleted: 0, masteredIds: [], missedIds: [], bestScores: {} };
    }

    function saveArenaStats(stats) {
        try {
            localStorage.setItem(STATS_KEY, JSON.stringify(stats));
        } catch (e) {}
    }

    class PracticeArenaEngine {
        constructor() {
            this.session = null;
            this.timer = null;
            this.secondsLeft = 0;
            this.audioRate = 0.9;
        }

        // ── Session persistence (class methods) ───────────────────────────

        saveSessionToStorage() {
            if (!this.session) return;
            saveSessionToStorage(this.session);
        }

        loadSessionFromStorage() {
            const session = loadSessionFromStorage();
            if (!session) return false;
            this.session = session;
            return true;
        }

        clearSessionStorage() {
            this.session = null;
            clearSessionStorage();
        }

        /**
         * Regenerate Question 1 with a different random question from the bank,
         * avoiding duplicates with questions already queued in items[1..].
         * Only applies to Sentence Ordering exam mode on Question 1.
         */
        regenerateFirstQuestion() {
            const s = this.session;
            if (!s || s.key !== 'sentence_ordering' || s.subMode !== 'exam') return;
            const bank = this.data.SENTENCE_ORDERING_BANK;
            if (!bank || !bank.length) return;

            const usedIds = new Set(s.items.slice(1).map(item => item.data && item.data.id));
            const available = bank.filter(q => !usedIds.has(q.id));
            if (!available.length) return;

            const newItem = available[Math.floor(Math.random() * available.length)];
            s.items[0] = {
                kind: 'sentence_ordering',
                starIndex: 2,
                shuffledFragments: shuffle(newItem.correctOrder),
                data: newItem
            };
            this.saveSessionToStorage();
        }

        get data() {
            return window.SaiKotoPracticeData || {
                SENTENCE_ORDERING_BANK: [],
                DOKKAI_BANK: [],
                GRAMMAR_CHALLENGES_BANK: [],
                LISTENING_CHALLENGES_BANK: []
            };
        }

        initDashboardStats() {
            const stats = loadArenaStats();
            const soCountEl = document.getElementById('arenaSoBankCount');
            if (soCountEl) soCountEl.textContent = `${this.data.SENTENCE_ORDERING_BANK.length} Questions`;

            const dkTotalQ = this.data.DOKKAI_BANK.reduce((acc, p) => acc + p.questions.length, 0);
            const dkCountEl = document.getElementById('arenaDokkaiBankCount');
            if (dkCountEl) dkCountEl.textContent = `${this.data.DOKKAI_BANK.length} Passages • ${dkTotalQ} Qs`;

            const gcCountEl = document.getElementById('arenaGrammarBankCount');
            if (gcCountEl) gcCountEl.textContent = `${this.data.GRAMMAR_CHALLENGES_BANK.length} Challenges`;

            const lcCountEl = document.getElementById('arenaListeningBankCount');
            if (lcCountEl) lcCountEl.textContent = `${this.data.LISTENING_CHALLENGES_BANK.length} Audio Tasks`;

            const bestSo = document.getElementById('arenaSoBest');
            if (bestSo && stats.bestScores.sentence_ordering !== undefined) {
                bestSo.textContent = `Best: ${stats.bestScores.sentence_ordering}%`;
            }
            const bestDk = document.getElementById('arenaDokkaiBest');
            if (bestDk && stats.bestScores.dokkai !== undefined) {
                bestDk.textContent = `Best: ${stats.bestScores.dokkai}%`;
            }
            const bestGc = document.getElementById('arenaGrammarBest');
            if (bestGc && stats.bestScores.grammar !== undefined) {
                bestGc.textContent = `Best: ${stats.bestScores.grammar}%`;
            }
            const bestLc = document.getElementById('arenaListeningBest');
            if (bestLc && stats.bestScores.listening !== undefined) {
                bestLc.textContent = `Best: ${stats.bestScores.listening}%`;
            }

            this.refreshDailyCard();
        }

        refreshDailyCard() {
            const today = getTodayKey();
            const dailyDateEl = document.getElementById('dailyChallengeDate');
            if (dailyDateEl) dailyDateEl.textContent = today;

            const statusEl = document.getElementById('dailyChallengeStatus');
            const btnEl = document.getElementById('btnStartDaily');
            let saved = null;
            try {
                saved = JSON.parse(localStorage.getItem(`saikoto_daily_challenge_${today}`));
            } catch (e) {}

            if (statusEl) {
                if (saved && saved.completed) {
                    statusEl.innerHTML = `<span class="arena-daily-badge is-done">✓ Completed Today (${saved.score}/${saved.total} • ${saved.pct}%)</span>`;
                } else {
                    statusEl.innerHTML = `<span class="arena-daily-badge">✨ Ready • 6 Mixed Questions</span>`;
                }
            }
            if (btnEl && saved && saved.completed) {
                btnEl.textContent = 'Replay Daily Challenge ⚔️';
            }
        }

        // ── Session Builders ─────────────────────────────────────────────

        startSentenceOrdering(mode = 'exam') {
            const bank = this.data.SENTENCE_ORDERING_BANK;
            if (!bank.length) return;

            const stats = loadArenaStats();
            const count = mode === 'challenge' ? Math.min(15, bank.length) : Math.min(10, bank.length);

            let orderedPool;
            if (mode === 'smart') {
                // Prioritize missed, then unseen, then mastered
                const missedSet = new Set(stats.missedIds);
                const masteredSet = new Set(stats.masteredIds);
                const missed = shuffle(bank.filter(q => missedSet.has(q.id)));
                const unseen = shuffle(bank.filter(q => !missedSet.has(q.id) && !masteredSet.has(q.id)));
                const mastered = shuffle(bank.filter(q => masteredSet.has(q.id) && !missedSet.has(q.id)));
                orderedPool = [...missed, ...unseen, ...mastered];
            } else {
                orderedPool = shuffle(bank);
            }

            const items = orderedPool.slice(0, count).map(item => {
                const starIndex = mode === 'exam' ? 2 : Math.floor(Math.random() * 4);
                return {
                    kind: 'sentence_ordering',
                    starIndex,
                    shuffledFragments: shuffle(item.correctOrder),
                    data: item
                };
            });

            const modeLabels = {
                exam: 'Sentence Ordering (★) — Actual Exam Mode',
                smart: 'Sentence Ordering (★) — Smart Practice',
                challenge: 'Sentence Ordering (★) — Timed Challenge'
            };

            this.launchSession({
                key: 'sentence_ordering',
                subMode: mode,
                title: modeLabels[mode] || modeLabels.exam,
                timedSeconds: mode === 'challenge' ? 25 : 0,
                xpPerCorrect: mode === 'challenge' ? 8 : 5,
                items
            });
        }

        startDokkai(difficulty = 'All') {
            const bank = this.data.DOKKAI_BANK;
            const filtered = difficulty === 'All'
                ? bank
                : bank.filter(p => p.difficulty === difficulty);
            const pool = filtered.length ? filtered : bank;

            const selectedPassages = shuffle(pool).slice(0, Math.min(4, pool.length));
            const items = [];
            selectedPassages.forEach(passage => {
                passage.questions.forEach((q, qIdx) => {
                    items.push({
                        kind: 'dokkai',
                        passage,
                        questionIndexInPassage: qIdx + 1,
                        totalQuestionsInPassage: passage.questions.length,
                        shuffledOptions: shuffle(q.options),
                        data: { ...q, id: `${passage.id}-q${qIdx + 1}` }
                    });
                });
            });

            this.launchSession({
                key: 'dokkai',
                subMode: difficulty,
                title: `Dokkai Reading — ${difficulty === 'All' ? 'Mixed Levels' : difficulty}`,
                timedSeconds: 0,
                xpPerCorrect: 7,
                items
            });
        }

        startGrammarChallenges(category = 'All') {
            const bank = this.data.GRAMMAR_CHALLENGES_BANK;
            const filtered = category === 'All' ? bank : bank.filter(q => q.category === category);
            const pool = filtered.length ? filtered : bank;

            const items = shuffle(pool).slice(0, Math.min(10, pool.length)).map(item => ({
                kind: 'grammar',
                shuffledOptions: shuffle(item.options),
                data: item
            }));

            this.launchSession({
                key: 'grammar',
                subMode: category,
                title: 'Grammar Challenges — Context & Contrasts',
                timedSeconds: 0,
                xpPerCorrect: 6,
                items
            });
        }

        startListeningChallenges(subType = 'All') {
            const bank = this.data.LISTENING_CHALLENGES_BANK;
            const filtered = subType === 'All' ? bank : bank.filter(q => q.subType === subType);
            const pool = filtered.length ? filtered : bank;

            const items = shuffle(pool).slice(0, Math.min(8, pool.length)).map(item => ({
                kind: 'listening',
                shuffledOptions: shuffle(item.options),
                data: item
            }));

            this.launchSession({
                key: 'listening',
                subMode: subType,
                title: 'Listening Challenges — Audio Comprehension',
                timedSeconds: 0,
                xpPerCorrect: 7,
                items
            });
        }

        startDailyChallenge(forceRandom = false) {
            const today = getTodayKey();
            const rng = forceRandom
                ? Math.random
                : createSeededRng(`saikoto-daily-${today}`);

            const soItems = shuffle(this.data.SENTENCE_ORDERING_BANK, rng).slice(0, 2).map(item => ({
                kind: 'sentence_ordering',
                starIndex: Math.floor(rng() * 4),
                shuffledFragments: shuffle(item.correctOrder, rng),
                data: item
            }));

            const gcItems = shuffle(this.data.GRAMMAR_CHALLENGES_BANK, rng).slice(0, 2).map(item => ({
                kind: 'grammar',
                shuffledOptions: shuffle(item.options, rng),
                data: item
            }));

            const dkPassage = shuffle(this.data.DOKKAI_BANK, rng)[0];
            const dkQ = dkPassage.questions[0];
            const dkItems = [{
                kind: 'dokkai',
                passage: dkPassage,
                questionIndexInPassage: 1,
                totalQuestionsInPassage: 1,
                shuffledOptions: shuffle(dkQ.options, rng),
                data: { ...dkQ, id: `${dkPassage.id}-daily` }
            }];

            const lcItem = shuffle(this.data.LISTENING_CHALLENGES_BANK, rng)[0];
            const lcItems = [{
                kind: 'listening',
                shuffledOptions: shuffle(lcItem.options, rng),
                data: lcItem
            }];

            this.launchSession({
                key: 'daily',
                subMode: forceRandom ? 'bonus' : today,
                title: forceRandom ? 'Daily Challenge — Bonus Random Mix' : `Daily Challenge — ${today}`,
                timedSeconds: 0,
                xpPerCorrect: 10,
                isDaily: !forceRandom,
                items: [...soItems, ...gcItems, ...dkItems, ...lcItems]
            });
        }

        // ── Session Runner Lifecycle ─────────────────────────────────────

        launchSession(config) {
            if (!config.items || config.items.length === 0) return;

            this.clearTimer();
            this.session = {
                ...config,
                index: 0,
                score: 0,
                startTime: Date.now(),
                answered: false,
                placedIndices: [null, null, null, null],
                hintVisible: false,
                transcriptVisible: false
            };

            const dash = document.getElementById('practiceDashboard');
            const runner = document.getElementById('practiceRunner');
            if (dash) dash.style.display = 'none';
            if (runner) {
                runner.style.display = 'block';
                if (typeof runner.scrollIntoView === 'function') {
                    runner.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }

            this.renderCurrentItem();
            this.saveSessionToStorage();
        }

        exitToDashboard() {
            this.clearTimer();
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
            this.session = null;
            this.clearSessionStorage();
            const dash = document.getElementById('practiceDashboard');
            const runner = document.getElementById('practiceRunner');
            if (runner) runner.style.display = 'none';
            if (dash) dash.style.display = '';
            this.initDashboardStats();
        }

        clearTimer() {
            if (this.timer) {
                clearInterval(this.timer);
                this.timer = null;
            }
        }

        startTimer(seconds) {
            this.clearTimer();
            if (!seconds || seconds <= 0) return;
            this.secondsLeft = seconds;
            this.updateTimerUi();

            this.timer = setInterval(() => {
                this.secondsLeft--;
                this.updateTimerUi();
                if (this.secondsLeft <= 0) {
                    this.clearTimer();
                    this.handleTimeout();
                }
            }, 1000);
        }

        updateTimerUi() {
            const el = document.getElementById('arenaTimerBadge');
            if (!el) return;
            const s = Math.max(0, this.secondsLeft);
            el.textContent = `⏱️ 00:${s < 10 ? '0' : ''}${s}`;
            el.classList.toggle('is-urgent', s <= 6);
        }

        handleTimeout() {
            if (!this.session || this.session.answered) return;
            const item = this.session.items[this.session.index];
            if (item.kind === 'sentence_ordering') {
                this.submitSentenceOrdering(true);
            } else {
                this.selectMultipleChoice('__TIMEOUT__', null);
            }
        }

        renderCurrentItem() {
            const s = this.session;
            if (!s) return;
            if (s.index >= s.items.length) {
                this.finishSession();
                return;
            }

            s.answered = false;
            s.hintVisible = false;
            s.transcriptVisible = false;

            const item = s.items[s.index];
            const total = s.items.length;
            const pct = Math.round(((s.index) / total) * 100);
            const runner = document.getElementById('practiceRunner');
            if (!runner) return;

            let bodyHtml = '';
            if (item.kind === 'sentence_ordering') {
                bodyHtml = this.buildSentenceOrderingHtml(item);
            } else if (item.kind === 'dokkai') {
                bodyHtml = this.buildDokkaiHtml(item);
            } else if (item.kind === 'grammar') {
                bodyHtml = this.buildGrammarHtml(item);
            } else if (item.kind === 'listening') {
                bodyHtml = this.buildListeningHtml(item);
            }

            runner.innerHTML = `
                <div class="arena-runner-shell">
                    <div class="arena-runner-topbar">
                        <button type="button" class="secondary-btn arena-back-btn" onclick="SaiKotoPracticeArena.exitToDashboard()">
                            ← Back to Practice Arena
                        </button>
                        <div class="arena-runner-meta">
                            <span class="arena-runner-title">${escapeHtml(s.title)}</span>
                            <div class="arena-runner-pills">
                                <span class="arena-pill">Question ${s.index + 1} / ${total}</span>
                                <span class="arena-pill is-gold">Score: ${s.score}</span>
                                ${s.timedSeconds > 0 ? `<span class="timer-badge" id="arenaTimerBadge">⏱️ 00:${s.timedSeconds < 10 ? '0' : ''}${s.timedSeconds}</span>` : ''}
                            </div>
                        </div>
                    </div>

                    <div class="arena-progress-track" aria-label="Session progress ${pct}%">
                        <div class="arena-progress-fill" style="width: ${pct}%;"></div>
                    </div>

                    <div class="arena-question-card" id="arenaQuestionCard">
                        ${bodyHtml}
                        <div id="arenaFeedbackArea" class="arena-feedback-area" style="display:none;"></div>
                    </div>
                </div>
            `;

            if (s.timedSeconds > 0) {
                this.startTimer(s.timedSeconds);
            }
            if (item.kind === 'listening') {
                setTimeout(() => this.speakCurrentAudio(), 250);
            }
        }

        // ── 1. Sentence Ordering (★) Component ───────────────────────────

        buildSentenceOrderingHtml(item) {
            const s = this.session;
            const d = item.data;
            const starLabel = ['1st', '2nd', '3rd', '4th'][item.starIndex] || '3rd';

            const slotsHtml = [0, 1, 2, 3].map(slotIdx => {
                const isStar = slotIdx === item.starIndex;
                const fragIdx = s.placedIndices[slotIdx];
                const fragText = fragIdx !== null ? item.shuffledFragments[fragIdx] : '';
                return `
                    <button type="button"
                            class="so-slot ${isStar ? 'is-star' : ''} ${fragText ? 'is-filled' : ''}"
                            onclick="SaiKotoPracticeArena.removeFragmentAtSlot(${slotIdx})"
                            aria-label="Slot ${slotIdx + 1}${isStar ? ' (Star position)' : ''}">
                        <span class="so-slot-num">${isStar ? '★' : (slotIdx + 1)}</span>
                        <span class="so-slot-text">${fragText ? escapeHtml(fragText) : '＿＿＿'}</span>
                    </button>
                `;
            }).join('');

            const usedSet = new Set(s.placedIndices.filter(i => i !== null));
            const trayHtml = item.shuffledFragments.map((frag, fragIdx) => {
                const isUsed = usedSet.has(fragIdx);
                return `
                    <button type="button"
                            class="so-frag-btn ${isUsed ? 'is-used' : ''}"
                            ${isUsed ? 'disabled' : ''}
                            onclick="SaiKotoPracticeArena.placeFragment(${fragIdx})">
                        <span class="so-frag-num">${fragIdx + 1}</span>
                        <span class="so-frag-text">${escapeHtml(frag)}</span>
                    </button>
                `;
            }).join('');

            const allPlaced = s.placedIndices.every(v => v !== null);

            return `
                <div class="arena-q-header">
                    <span class="arena-q-tag">SENTENCE ORDERING (★) • ${escapeHtml(d.level)}</span>
                    <span class="arena-q-badge">${escapeHtml(d.grammarPoint)}</span>
                </div>
                <p class="arena-q-instruction">
                    Arrange all 4 fragments into the correct grammatical order. Pay special attention to the <strong>${starLabel} slot (★)</strong>!
                </p>

                <div class="so-sentence-stage">
                    <span class="so-context-text">${escapeHtml(d.prefix)}</span>
                    <div class="so-slots-row" id="soSlotsRow">${slotsHtml}</div>
                    <span class="so-context-text">${escapeHtml(d.suffix)}</span>
                </div>

                <div class="so-tray-label">Available Fragments (tap to place in next empty slot, tap a placed slot to remove)</div>
                <div class="so-tray-grid" id="soTrayGrid">${trayHtml}</div>

                <div class="so-actions-row">
                    <button type="button" class="secondary-btn" onclick="SaiKotoPracticeArena.clearSentenceSlots()">Clear Slots</button>
                    <button type="button" class="primary-btn" id="btnCheckOrdering" ${allPlaced ? '' : 'disabled'} onclick="SaiKotoPracticeArena.submitSentenceOrdering(false)">
                        Check Arrangement ✓
                    </button>
                </div>
            `;
        }

        placeFragment(fragIdx) {
            const s = this.session;
            if (!s || s.answered) return;
            const emptySlot = s.placedIndices.indexOf(null);
            if (emptySlot === -1) return;
            if (s.placedIndices.includes(fragIdx)) return;
            s.placedIndices[emptySlot] = fragIdx;
            this.rerenderSentenceOrderingArea();
            this.saveSessionToStorage();
        }

        removeFragmentAtSlot(slotIdx) {
            const s = this.session;
            if (!s || s.answered) return;
            if (s.placedIndices[slotIdx] === null) return;
            s.placedIndices[slotIdx] = null;
            this.rerenderSentenceOrderingArea();
            this.saveSessionToStorage();
        }

        clearSentenceSlots() {
            const s = this.session;
            if (!s || s.answered) return;
            s.placedIndices = [null, null, null, null];
            this.rerenderSentenceOrderingArea();
            this.saveSessionToStorage();
        }

        rerenderSentenceOrderingArea() {
            const s = this.session;
            const item = s.items[s.index];
            const card = document.getElementById('arenaQuestionCard');
            if (!card) return;
            card.innerHTML = this.buildSentenceOrderingHtml(item) + `<div id="arenaFeedbackArea" class="arena-feedback-area" style="display:none;"></div>`;
        }

        submitSentenceOrdering(isTimeout = false) {
            const s = this.session;
            if (!s || s.answered) return;
            this.clearTimer();
            s.answered = true;

            const item = s.items[s.index];
            const d = item.data;
            const arranged = s.placedIndices.map(i => (i !== null ? item.shuffledFragments[i] : ''));
            const isCorrect = !isTimeout && arranged.every((txt, idx) => txt === d.correctOrder[idx]);
            const starFragment = d.correctOrder[item.starIndex];

            const stats = loadArenaStats();
            if (isCorrect) {
                s.score++;
                if (!stats.masteredIds.includes(d.id)) stats.masteredIds.push(d.id);
                stats.missedIds = stats.missedIds.filter(id => id !== d.id);
                if (window.saiAudio) window.saiAudio.playCorrectSound();
            } else {
                if (!stats.missedIds.includes(d.id)) stats.missedIds.push(d.id);
                if (window.saiAudio) window.saiAudio.playWrongSound();
            }
            saveArenaStats(stats);
            this.saveSessionToStorage();

            // Disable tray & show slot status
            document.querySelectorAll('#soSlotsRow .so-slot').forEach((slotEl, idx) => {
                slotEl.disabled = true;
                if (arranged[idx] === d.correctOrder[idx]) {
                    slotEl.classList.add('is-correct');
                } else {
                    slotEl.classList.add('is-wrong');
                }
            });
            document.querySelectorAll('#soTrayGrid .so-frag-btn').forEach(btn => { btn.disabled = true; });
            const checkBtn = document.getElementById('btnCheckOrdering');
            if (checkBtn) checkBtn.disabled = true;

            const fullSentence = `${d.prefix}${d.correctOrder.join(' ')}${d.suffix}`;
            this.showFeedback({
                isCorrect,
                isTimeout,
                headline: isCorrect ? '✓ Correct Arrangement!' : (isTimeout ? '⏱️ Time Expired!' : '✕ Not Quite Right'),
                extraHtml: `
                    <div class="arena-feedback-answer-box">
                        <div class="arena-fb-row">
                            <span class="arena-fb-label">Correct Sentence</span>
                            <div class="arena-fb-ja">${escapeHtml(fullSentence)}</div>
                        </div>
                        <div class="arena-fb-row-inline">
                            <span class="arena-fb-pill">★ Fragment: <strong>${escapeHtml(starFragment)}</strong></span>
                            <button type="button" class="audio-icon-btn" onclick="SaiKotoPracticeArena.speakText('${escapeHtml(fullSentence).replace(/'/g, "\\'")}')">🔊 Listen</button>
                        </div>
                        <div class="arena-fb-en">"${escapeHtml(d.translation)}"</div>
                    </div>
                `,
                explanation: d.explanation
            });
        }

        // ── 2. Dokkai (Reading Comprehension) Component ──────────────────

        buildDokkaiHtml(item) {
            const p = item.passage;
            const q = item.data;
            const optsHtml = item.shuffledOptions.map(opt => `
                <button type="button" class="exam-btn-opt arena-mc-opt" data-opt="${escapeHtml(opt)}" onclick="SaiKotoPracticeArena.selectMultipleChoice(this.dataset.opt, this)">
                    <span>${escapeHtml(opt)}</span>
                    <span>→</span>
                </button>
            `).join('');

            return `
                <div class="arena-q-header">
                    <span class="arena-q-tag">DOKKAI READING • ${escapeHtml(p.category.toUpperCase())}</span>
                    <span class="arena-q-badge is-diff-${escapeHtml(p.difficulty.toLowerCase())}">${escapeHtml(p.difficulty)}</span>
                </div>

                <div class="dokkai-layout">
                    <div class="dokkai-passage-box">
                        <div class="dokkai-passage-head">
                            <h3>${escapeHtml(p.title)}</h3>
                            <div class="dokkai-passage-tools">
                                <button type="button" class="arena-mini-btn" onclick="SaiKotoPracticeArena.toggleHint()">💡 Vocab Hint</button>
                                <button type="button" class="arena-mini-btn" onclick="SaiKotoPracticeArena.speakCurrentAudio()">🔊 Read</button>
                            </div>
                        </div>
                        <div class="dokkai-passage-text">${escapeHtml(p.passageJa).replace(/\n/g, '<br>')}</div>
                        <div id="arenaHintBox" class="arena-hint-box" style="display:none;">${escapeHtml(p.readingHint)}</div>
                    </div>

                    <div class="dokkai-question-box">
                        <div class="dokkai-q-meta">Passage Question ${item.questionIndexInPassage} of ${item.totalQuestionsInPassage}</div>
                        <h4 class="arena-mc-prompt">${escapeHtml(q.prompt)}</h4>
                        <div class="exam-options-grid" id="arenaOptionsGrid">${optsHtml}</div>
                    </div>
                </div>
            `;
        }

        // ── 3. Grammar Challenges Component ──────────────────────────────

        buildGrammarHtml(item) {
            const d = item.data;
            const optsHtml = item.shuffledOptions.map(opt => `
                <button type="button" class="exam-btn-opt arena-mc-opt" data-opt="${escapeHtml(opt)}" onclick="SaiKotoPracticeArena.selectMultipleChoice(this.dataset.opt, this)">
                    <span>${escapeHtml(opt)}</span>
                    <span>→</span>
                </button>
            `).join('');

            return `
                <div class="arena-q-header">
                    <span class="arena-q-tag">GRAMMAR CHALLENGE • ${escapeHtml(d.category.toUpperCase())}</span>
                    <span class="arena-q-badge is-diff-${escapeHtml(d.difficulty.toLowerCase())}">${escapeHtml(d.difficulty)}</span>
                </div>

                <div class="grammar-prompt-box">
                    <div class="grammar-prompt-ja">${escapeHtml(d.promptJa)}</div>
                    <div class="grammar-tools">
                        <button type="button" class="arena-mini-btn" onclick="SaiKotoPracticeArena.toggleHint()">💡 Context Hint</button>
                        <button type="button" class="arena-mini-btn" onclick="SaiKotoPracticeArena.speakCurrentAudio()">🔊 Hear Sentence</button>
                    </div>
                    <div id="arenaHintBox" class="arena-hint-box" style="display:none;">${escapeHtml(d.hintEn)}</div>
                </div>

                <div class="exam-options-grid" id="arenaOptionsGrid">${optsHtml}</div>
            `;
        }

        // ── 4. Listening Challenges Component ────────────────────────────

        buildListeningHtml(item) {
            const d = item.data;
            const optsHtml = item.shuffledOptions.map(opt => `
                <button type="button" class="exam-btn-opt arena-mc-opt" data-opt="${escapeHtml(opt)}" onclick="SaiKotoPracticeArena.selectMultipleChoice(this.dataset.opt, this)">
                    <span>${escapeHtml(opt)}</span>
                    <span>→</span>
                </button>
            `).join('');

            return `
                <div class="arena-q-header">
                    <span class="arena-q-tag">LISTENING CHALLENGE • ${escapeHtml(d.subType.toUpperCase())}</span>
                    <span class="arena-q-badge">${escapeHtml(d.situation)}</span>
                </div>

                <div class="listening-player-box">
                    <div class="listening-controls">
                        <button type="button" class="primary-btn" onclick="SaiKotoPracticeArena.speakCurrentAudio()">
                            🔊 Play Audio
                        </button>
                        <button type="button" class="arena-mini-btn" id="btnSpeedToggle" onclick="SaiKotoPracticeArena.toggleAudioSpeed()">
                            Speed: ${this.audioRate < 0.85 ? '0.7x Slow' : '0.9x Normal'}
                        </button>
                        <button type="button" class="arena-mini-btn" onclick="SaiKotoPracticeArena.toggleTranscript()">
                            📄 Peek Transcript
                        </button>
                    </div>
                    <div id="arenaTranscriptBox" class="arena-hint-box" style="display:none;">
                        <div>${escapeHtml(d.transcriptReading).replace(/\n/g, '<br>')}</div>
                    </div>
                </div>

                <h4 class="arena-mc-prompt">${escapeHtml(d.question)}</h4>
                <div class="exam-options-grid" id="arenaOptionsGrid">${optsHtml}</div>
            `;
        }

        // ── Shared Multiple Choice Validation & Helpers ──────────────────

        selectMultipleChoice(selectedOpt, btnEl) {
            const s = this.session;
            if (!s || s.answered) return;
            this.clearTimer();
            s.answered = true;

            const item = s.items[s.index];
            const d = item.data;
            const isTimeout = selectedOpt === '__TIMEOUT__';
            const isCorrect = !isTimeout && selectedOpt === d.answer;

            document.querySelectorAll('#arenaOptionsGrid .arena-mc-opt').forEach(btn => {
                btn.disabled = true;
                if (btn.dataset.opt === d.answer) {
                    btn.classList.add('correct');
                } else if (btn === btnEl && !isCorrect) {
                    btn.classList.add('wrong');
                }
            });

            if (isCorrect) {
                s.score++;
                if (window.saiAudio) window.saiAudio.playCorrectSound();
            } else {
                if (window.saiAudio) window.saiAudio.playWrongSound();
            }

            let extraHtml = '';
            if (item.kind === 'dokkai') {
                extraHtml = `
                    <div class="arena-feedback-answer-box">
                        <div class="arena-fb-en"><strong>Passage Translation:</strong> ${escapeHtml(item.passage.translation)}</div>
                    </div>
                `;
            } else if (item.kind === 'listening') {
                extraHtml = `
                    <div class="arena-feedback-answer-box">
                        <div class="arena-fb-ja">${escapeHtml(d.audioJa).replace(/\n/g, '<br>')}</div>
                        <div class="arena-fb-en">${escapeHtml(d.transcriptEn)}</div>
                    </div>
                `;
            }

            this.showFeedback({
                isCorrect,
                isTimeout,
                headline: isCorrect ? '✓ Correct!' : (isTimeout ? '⏱️ Time Expired!' : `✕ Correct Answer: ${d.answer}`),
                extraHtml,
                explanation: d.explanation
            });
        }

        showFeedback({ isCorrect, headline, extraHtml = '', explanation }) {
            const area = document.getElementById('arenaFeedbackArea');
            if (!area) return;
            const s = this.session;
            const isLast = s.index >= s.items.length - 1;

            area.style.display = 'block';
            area.className = `arena-feedback-area ${isCorrect ? 'is-correct' : 'is-wrong'}`;
            area.innerHTML = `
                <div class="arena-feedback-head">${escapeHtml(headline)}</div>
                ${extraHtml}
                <p class="arena-feedback-expl">${escapeHtml(explanation)}</p>
                <div class="arena-feedback-next">
                    <button type="button" class="primary-btn" onclick="SaiKotoPracticeArena.nextQuestion()">
                        ${isLast ? 'Finish & View Score 🏆' : 'Next Question →'}
                    </button>
                </div>
            `;
        }

        nextQuestion() {
            if (!this.session) return;
            this.session.index++;
            this.session.placedIndices = [null, null, null, null];
            this.session.answered = false;
            this.saveSessionToStorage();
            this.renderCurrentItem();
        }

        toggleHint() {
            const box = document.getElementById('arenaHintBox');
            if (!box) return;
            box.style.display = box.style.display === 'none' ? 'block' : 'none';
        }

        toggleTranscript() {
            const box = document.getElementById('arenaTranscriptBox');
            if (!box) return;
            box.style.display = box.style.display === 'none' ? 'block' : 'none';
        }

        toggleAudioSpeed() {
            this.audioRate = this.audioRate < 0.85 ? 0.9 : 0.7;
            const btn = document.getElementById('btnSpeedToggle');
            if (btn) btn.textContent = `Speed: ${this.audioRate < 0.85 ? '0.7x Slow' : '0.9x Normal'}`;
        }

        speakText(text) {
            if (window.saiAudio && text) {
                window.saiAudio.speak(text, this.audioRate);
            }
        }

        speakCurrentAudio() {
            const s = this.session;
            if (!s) return;
            const item = s.items[s.index];
            let text = '';
            if (item.kind === 'listening') {
                text = item.data.audioJa.replace(/[「」]/g, '');
            } else if (item.kind === 'dokkai') {
                text = item.passage.passageJa;
            } else if (item.kind === 'grammar') {
                text = item.data.promptJa.replace('【　　】', item.data.answer);
            } else if (item.kind === 'sentence_ordering') {
                const d = item.data;
                text = `${d.prefix}${d.correctOrder.join('')}${d.suffix}`;
            }
            this.speakText(text);
        }

        // ── Finish & Summary ─────────────────────────────────────────────

        finishSession() {
            this.clearTimer();
            this.clearSessionStorage();
            const s = this.session;
            const total = s.items.length;
            const pct = total > 0 ? Math.round((s.score / total) * 100) : 0;
            const earnedXP = s.score * (s.xpPerCorrect || 5);
            const totalSecs = Math.max(1, Math.round((Date.now() - s.startTime) / 1000));
            const mins = Math.floor(totalSecs / 60);
            const secs = totalSecs % 60;

            // Update Arena local stats
            const stats = loadArenaStats();
            stats.sessionsCompleted = (stats.sessionsCompleted || 0) + 1;
            const prevBest = stats.bestScores[s.key] || 0;
            if (pct > prevBest) stats.bestScores[s.key] = pct;
            saveArenaStats(stats);

            // Save Daily Challenge completion
            if (s.isDaily) {
                const today = getTodayKey();
                try {
                    localStorage.setItem(`saikoto_daily_challenge_${today}`, JSON.stringify({
                        completed: true,
                        score: s.score,
                        total,
                        pct,
                        completedAt: new Date().toISOString()
                    }));
                } catch (e) {}
            }

            // Reward XP & update user stats without disturbing existing badge rules
            if (window.saiKotoAuth && window.saiKotoAuth.currentUser) {
                const uStats = window.saiKotoAuth.currentUser.stats || {};
                uStats.totalQuizzesTaken = (uStats.totalQuizzesTaken || 0) + 1;
                uStats.totalStudySessions = (uStats.totalStudySessions || 0) + 1;
                window.saiKotoAuth.currentUser.stats = uStats;
                window.saiKotoAuth.addXP(earnedXP);
            }

            if (window.saiAudio && pct >= 70) {
                window.saiAudio.playLevelUpSound();
            }

            let rankLabel = '🌱 Keep Practicing, Young Shinobi';
            if (pct === 100) rankLabel = '🌟 Flawless Mastery • Dojo Champion';
            else if (pct >= 80) rankLabel = '🌸 Superior Japanese Precision';
            else if (pct >= 60) rankLabel = '🎌 Solid Progress';

            const runner = document.getElementById('practiceRunner');
            if (!runner) return;

            runner.innerHTML = `
                <div class="arena-runner-shell">
                    <div class="exam-card arena-results-card">
                        <div style="font-size: 46px;">🏆</div>
                        <div class="arena-results-tag">${escapeHtml(s.title)}</div>
                        <h2 style="font-size: 26px; margin-top: 6px;">Session Complete!</h2>
                        <div class="results-score-big">${pct}%</div>
                        <div style="font-size: 14px; color: var(--sakura-pink); font-weight: 700;">${rankLabel}</div>

                        <div class="results-summary-grid">
                            <div class="summary-box">
                                <div style="font-size: 11px; color: var(--text-muted);">CORRECT</div>
                                <div style="font-size: 20px; font-weight: 800; color: var(--success);">${s.score} / ${total}</div>
                            </div>
                            <div class="summary-box">
                                <div style="font-size: 11px; color: var(--text-muted);">XP EARNED</div>
                                <div style="font-size: 20px; font-weight: 800; color: var(--gold);">+${earnedXP} XP</div>
                            </div>
                            <div class="summary-box">
                                <div style="font-size: 11px; color: var(--text-muted);">TIME SPENT</div>
                                <div style="font-size: 20px; font-weight: 800; color: #fff;">${mins}m ${secs}s</div>
                            </div>
                        </div>

                        <div class="arena-results-actions">
                            <button type="button" class="primary-btn" onclick="SaiKotoPracticeArena.replayLast()">Practice Again ⚔️</button>
                            <button type="button" class="secondary-btn" onclick="SaiKotoPracticeArena.exitToDashboard()">Back to Practice Arena</button>
                        </div>
                    </div>
                </div>
            `;
        }

        replayLast() {
            const s = this.session;
            if (!s) return this.exitToDashboard();
            if (s.key === 'sentence_ordering') return this.startSentenceOrdering(s.subMode);
            if (s.key === 'dokkai') return this.startDokkai(s.subMode);
            if (s.key === 'grammar') return this.startGrammarChallenges(s.subMode);
            if (s.key === 'listening') return this.startListeningChallenges(s.subMode);
            if (s.key === 'daily') return this.startDailyChallenge(!s.isDaily);
            return this.exitToDashboard();
        }
    }

    window.SaiKotoPracticeArena = new PracticeArenaEngine();

    document.addEventListener('DOMContentLoaded', () => {
        const arena = window.SaiKotoPracticeArena;
        const runner = document.getElementById('practiceRunner');
        const dash = document.getElementById('practiceDashboard');

        // Restore an in-progress session on refresh / direct URL access
        if (arena.loadSessionFromStorage()) {
            // If still on Question 1 of Sentence Ordering exam mode,
            // load a different random question from the bank.
            if (
                arena.session.key === 'sentence_ordering' &&
                arena.session.subMode === 'exam' &&
                arena.session.index === 0
            ) {
                arena.regenerateFirstQuestion();
            }

            if (dash) dash.style.display = 'none';
            if (runner) {
                runner.style.display = 'block';
                if (typeof runner.scrollIntoView === 'function') {
                    runner.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
            arena.renderCurrentItem();
            return;
        }

        arena.initDashboardStats();
    });
})();
