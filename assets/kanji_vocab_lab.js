/**
 * SaiKoto Kanji Vocabulary & Combination Explorer Engine
 * Handles:
 * 1. Selected Kanji related vocabulary panel
 * 2. Multi-kanji combination explorer (Jukugo) with component breakdown & linguistic insights
 * 3. 4-mode vocabulary practice quiz with immediate feedback & scoring
 * 4. Separate vocabulary progress tracking & persistent storage
 */

(function () {
    'use strict';

    // State extensions for vocabulary
    const VocabState = {
        learnedWords: new Set(),
        quizStats: {
            total: 0,
            correct: 0
        },
        quizSession: {
            active: false,
            currentQuestion: null,
            questionIndex: 0,
            totalQuestions: 10,
            correctCount: 0,
            answered: false,
            history: []
        },
        comboFilter: 'All',
        comboSearch: ''
    };

    // Load saved vocabulary progress
    function loadVocabProgress() {
        try {
            const raw = localStorage.getItem('saikotoKanjiVocab');
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed.learned)) {
                    VocabState.learnedWords = new Set(parsed.learned);
                }
                if (parsed.stats) {
                    VocabState.quizStats = parsed.stats;
                }
            } else if (window.state && Array.isArray(window.state.vocabLearned)) {
                VocabState.learnedWords = new Set(window.state.vocabLearned);
            }
        } catch (e) {
            console.warn('Could not parse saikotoKanjiVocab from storage:', e);
        }
    }

    // Save vocabulary progress
    function saveVocabProgress() {
        try {
            const data = {
                learned: Array.from(VocabState.learnedWords),
                stats: VocabState.quizStats
            };
            localStorage.setItem('saikotoKanjiVocab', JSON.stringify(data));

            // Sync with main state if available
            if (window.state) {
                window.state.vocabLearned = Array.from(VocabState.learnedWords);
                window.state.vocabStats = VocabState.quizStats;
                if (typeof window.save === 'function') {
                    window.save();
                }
            }
        } catch (e) {
            console.warn('Could not save saikotoKanjiVocab:', e);
        }
    }

    // Audio helper
    function playAudio(text, e) {
        if (e && e.stopPropagation) e.stopPropagation();
        if (!text) return;

        if (window.saiAudio && typeof window.saiAudio.speak === 'function') {
            window.saiAudio.speak(text);
        } else if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utt = new SpeechSynthesisUtterance(text);
            utt.lang = 'ja-JP';
            utt.rate = 0.9;
            window.speechSynthesis.speak(utt);
        }
    }

    // Jump to kanji in main study lab
    function selectKanji(char) {
        if (!char) return;
        
        // Find in KANJI_DB
        let found = null;
        if (window.KANJI_DB) {
            for (const lvl of ['N5', 'N4']) {
                if (Array.isArray(window.KANJI_DB[lvl])) {
                    const match = window.KANJI_DB[lvl].find(k => k.kanji === char);
                    if (match) {
                        found = match;
                        if (window.currentLevel !== lvl && typeof window.switchLevel === 'function') {
                            window.switchLevel(lvl);
                        }
                        break;
                    }
                }
            }
        }

        if (found) {
            window.currentKanji = found;
        } else if (window.kanjiData) {
            const m = window.kanjiData.find(k => k.kanji === char);
            if (m) window.currentKanji = m;
        }

        // Switch to study mode
        if (typeof window.switchKanjiMode === 'function') {
            window.switchKanjiMode('study');
        }

        if (typeof window.displayKanji === 'function') {
            window.displayKanji();
        }

        renderRelatedVocab(char);
        window.scrollTo({ top: 0, behavior: 'smooth' });

        if (window.saiAudio && typeof window.saiAudio.playCorrectSound === 'function') {
            window.saiAudio.playCorrectSound();
        }
    }

    // Toggle learned status for a word
    function toggleWordLearned(wordId, e) {
        if (e && e.stopPropagation) e.stopPropagation();
        const isLearned = VocabState.learnedWords.has(wordId);
        if (isLearned) {
            VocabState.learnedWords.delete(wordId);
        } else {
            VocabState.learnedWords.add(wordId);
            if (window.saiKotoAuth && typeof window.saiKotoAuth.addXP === 'function') {
                window.saiKotoAuth.addXP(5);
            }
            if (window.state) {
                window.state.xp = (window.state.xp || 0) + 5;
            }
            if (window.saiAudio && typeof window.saiAudio.playCorrectSound === 'function') {
                window.saiAudio.playCorrectSound();
            }
        }
        saveVocabProgress();
        updateVocabStatsUI();

        // Refresh buttons
        document.querySelectorAll(`.vocab-learn-btn[data-id="${wordId}"]`).forEach(btn => {
            btn.classList.toggle('learned', !isLearned);
            btn.innerHTML = !isLearned ? '✓ Learned' : '+ Mark Learned';
        });
    }

    // Update stats bar if vocab stat is present
    function updateVocabStatsUI() {
        const learnedCount = VocabState.learnedWords.size;
        const vocabStatEl = document.getElementById('statVocabLearned');
        if (vocabStatEl) {
            vocabStatEl.textContent = learnedCount;
        }
        const accuracyEl = document.getElementById('statVocabAccuracy');
        if (accuracyEl) {
            const rate = VocabState.quizStats.total > 0
                ? Math.round((VocabState.quizStats.correct / VocabState.quizStats.total) * 100)
                : 100;
            accuracyEl.textContent = rate + '%';
        }
    }

    // --- FEATURE 1: WORDS CONTAINING SELECTED KANJI ---
    function renderRelatedVocab(kanjiChar) {
        const container = document.getElementById('kanjiVocabContainer');
        const countBadge = document.getElementById('kanjiVocabCount');
        const kanjiSymbol = document.getElementById('kanjiVocabSymbol');

        if (!container) return;

        const char = kanjiChar || (window.currentKanji ? window.currentKanji.kanji : '日');
        if (kanjiSymbol) kanjiSymbol.textContent = `「${char}」`;

        if (!window.SaiKanjiVocab) {
            container.innerHTML = '<p class="vocab-empty">Vocabulary database loading...</p>';
            return;
        }

        const words = window.SaiKanjiVocab.getWordsForKanji(char);
        if (countBadge) countBadge.textContent = `${words.length} Word${words.length === 1 ? '' : 's'}`;

        if (words.length === 0) {
            container.innerHTML = `
                <div class="vocab-empty-card">
                    <span style="font-size:32px; display:block; margin-bottom:8px;">🌸</span>
                    <p style="color:#FAF7F2; font-weight:600; margin-bottom:4px;">No standard N5 vocabulary compound found for ${char}.</p>
                    <p style="color:#9595a6; font-size:12px;">This ideogram is often used as a single stem or in advanced N4–N1 compounds.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = words.map(w => {
            const isLearned = VocabState.learnedWords.has(w.id);
            return `
                <div class="vocab-card ${isLearned ? 'is-learned' : ''}" data-word-id="${w.id}">
                    <div class="vocab-card-header">
                        <div class="vocab-word-block">
                            <span class="vocab-word-ruby">${w.reading}</span>
                            <span class="vocab-word-main">${w.word}</span>
                            <span class="vocab-word-romaji">${w.romaji}</span>
                        </div>
                        <div class="vocab-card-badges">
                            <span class="vocab-jlpt-badge">${w.jlpt || 'N5'}</span>
                            <button class="vocab-audio-btn" onclick="window.SaiKanjiVocabLab.playAudio('${w.word}', event)" title="Listen to ${w.word}">
                                🔊
                            </button>
                            <button class="vocab-learn-btn ${isLearned ? 'learned' : ''}" data-id="${w.id}" onclick="window.SaiKanjiVocabLab.toggleWordLearned('${w.id}', event)">
                                ${isLearned ? '✓ Learned' : '+ Mark Learned'}
                            </button>
                        </div>
                    </div>

                    <div class="vocab-meaning-line">
                        <span class="vocab-meaning-label">Meaning:</span>
                        <span class="vocab-meaning-text">${w.meaning}</span>
                    </div>

                    <!-- Component Kanji Pills if multi -->
                    ${w.kanjiList && w.kanjiList.length > 1 ? `
                        <div class="vocab-components-row">
                            <span class="vocab-components-label">Components:</span>
                            <div class="vocab-pills">
                                ${w.kanjiList.map(k => `
                                    <button class="kanji-component-pill ${k === char ? 'active' : ''}" onclick="window.SaiKanjiVocabLab.selectKanji('${k}')" title="Inspect character ${k}">
                                        ${k}
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}

                    <!-- Natural Japanese Example Sentence -->
                    ${w.sentenceJa ? `
                        <div class="vocab-sentence-box">
                            <div class="vocab-sentence-ja">
                                <span>${w.sentenceJa}</span>
                                <button class="vocab-sentence-audio" onclick="window.SaiKanjiVocabLab.playAudio('${w.sentenceJa.replace(/'/g, "\\'")}', event)" title="Listen to example sentence">
                                    🔊
                                </button>
                            </div>
                            <div class="vocab-sentence-reading">${w.sentenceReading || ''}</div>
                            <div class="vocab-sentence-en">${w.sentenceEn || ''}</div>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    // --- FEATURE 2: KANJI COMBINATION EXPLORER ---
    function renderCombinations() {
        const container = document.getElementById('comboGrid');
        const filterContainer = document.getElementById('comboCategoryFilters');
        if (!container || !window.SaiKanjiVocab) return;

        // Render category filters once
        if (filterContainer && !filterContainer._initialized) {
            const categories = window.SaiKanjiVocab.getCategories();
            filterContainer.innerHTML = categories.map(cat => `
                <button class="cat-chip ${cat === VocabState.comboFilter ? 'active' : ''}" onclick="window.SaiKanjiVocabLab.setComboFilter('${cat}')">
                    ${cat}
                </button>
            `).join('');
            filterContainer._initialized = true;
        }

        let combos = window.SaiKanjiVocab.getCombinations(VocabState.comboFilter);

        // Search query filter
        if (VocabState.comboSearch.trim()) {
            const q = VocabState.comboSearch.toLowerCase().trim();
            combos = combos.filter(c => 
                c.word.includes(q) ||
                c.reading.includes(q) ||
                c.romaji.toLowerCase().includes(q) ||
                c.meaning.toLowerCase().includes(q)
            );
        }

        const countEl = document.getElementById('comboCountBadge');
        if (countEl) countEl.textContent = `${combos.length} Compound${combos.length === 1 ? '' : 's'}`;

        if (combos.length === 0) {
            container.innerHTML = `
                <div class="combo-empty-state">
                    <span style="font-size:36px; display:block; margin-bottom:10px;">🔍</span>
                    <p style="color:#FAF7F2; font-weight:700; font-size:16px;">No kanji combinations matched "${VocabState.comboSearch}"</p>
                    <p style="color:#9595a6; font-size:13px; margin-top:4px;">Try searching by another character, reading, or English keyword.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = combos.map(item => {
            const isLearned = VocabState.learnedWords.has(item.id);
            return `
                <div class="combo-card ${isLearned ? 'is-learned' : ''}">
                    <div class="combo-card-top">
                        <div class="combo-word-display">
                            <span class="combo-word-furigana">${item.reading}</span>
                            <h3 class="combo-word-kanji">${item.word}</h3>
                            <span class="combo-word-romaji">${item.romaji}</span>
                        </div>
                        <div class="combo-actions">
                            <span class="vocab-jlpt-badge">${item.jlpt || 'N5'}</span>
                            <button class="vocab-audio-btn" onclick="window.SaiKanjiVocabLab.playAudio('${item.word}', event)" title="Listen to pronunciation">
                                🔊
                            </button>
                            <button class="vocab-learn-btn ${isLearned ? 'learned' : ''}" data-id="${item.id}" onclick="window.SaiKanjiVocabLab.toggleWordLearned('${item.id}', event)">
                                ${isLearned ? '✓ Learned' : '+ Learn'}
                            </button>
                        </div>
                    </div>

                    <div class="combo-meaning-bar">
                        <span class="combo-meaning-text">${item.meaning}</span>
                        <span class="combo-category-tag">${item.category || 'Compound'}</span>
                    </div>

                    <!-- Component Kanji Breakdown -->
                    <div class="combo-breakdown-section">
                        <div class="combo-breakdown-title">Component Characters (Click to Study):</div>
                        <div class="combo-breakdown-grid">
                            ${(item.breakdown || item.kanjiList.map(k => ({ kanji: k, meaning: '', reading: '' }))).map(b => `
                                <button class="combo-component-btn" onclick="window.SaiKanjiVocabLab.selectKanji('${b.kanji}')" title="Inspect character ${b.kanji} in Kanji Lab">
                                    <span class="comp-kanji">${b.kanji}</span>
                                    <span class="comp-details">
                                        <small class="comp-meaning">${b.meaning || ''}</small>
                                        <small class="comp-reading">${b.reading || ''}</small>
                                    </span>
                                </button>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Linguistic Explanation Note -->
                    ${item.linguisticNote ? `
                        <div class="combo-linguistic-note">
                            <div class="note-header">
                                <span class="note-icon">💡</span>
                                <span class="note-title">Character Contribution & Insight:</span>
                            </div>
                            <p class="note-body">${item.linguisticNote}</p>
                        </div>
                    ` : ''}

                    <!-- Natural Japanese Example Sentence -->
                    ${item.sentenceJa ? `
                        <div class="vocab-sentence-box combo-sentence-box">
                            <div class="vocab-sentence-ja">
                                <span>${item.sentenceJa}</span>
                                <button class="vocab-sentence-audio" onclick="window.SaiKanjiVocabLab.playAudio('${item.sentenceJa.replace(/'/g, "\\'")}', event)" title="Listen to sentence">
                                    🔊
                                </button>
                            </div>
                            <div class="vocab-sentence-reading">${item.sentenceReading || ''}</div>
                            <div class="vocab-sentence-en">${item.sentenceEn || ''}</div>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    function setComboFilter(category) {
        VocabState.comboFilter = category;
        document.querySelectorAll('#comboCategoryFilters .cat-chip').forEach(chip => {
            chip.classList.toggle('active', chip.textContent.trim() === category);
        });
        renderCombinations();
    }

    function setComboSearch(query) {
        VocabState.comboSearch = query;
        renderCombinations();
    }

    // --- FEATURE 3: VOCABULARY PRACTICE QUIZ ---
    const QUESTION_TYPES = [
        'word-to-meaning',   // 🇯🇵 Japanese word -> English meaning
        'meaning-to-word',   // 🇬🇧 English meaning -> Japanese word
        'word-to-reading',   // 🈳 Word -> Hiragana reading
        'sentence-context'   // 📖 Sentence recognition with blank
    ];

    function startVocabQuiz() {
        VocabState.quizSession = {
            active: true,
            currentQuestion: null,
            questionIndex: 0,
            totalQuestions: 10,
            correctCount: 0,
            answered: false,
            history: []
        };
        document.getElementById('vocabQuizSummary').style.display = 'none';
        document.getElementById('vocabQuizActive').style.display = 'block';
        nextQuizQuestion();
    }

    function nextQuizQuestion() {
        const session = VocabState.quizSession;
        if (session.questionIndex >= session.totalQuestions) {
            finishVocabQuiz();
            return;
        }

        session.answered = false;
        session.questionIndex++;

        // Update progress indicators
        document.getElementById('vocabQuizProgressFill').style.width = `${((session.questionIndex - 1) / session.totalQuestions) * 100}%`;
        document.getElementById('vocabQuizCountText').textContent = `Question ${session.questionIndex} of ${session.totalQuestions}`;
        document.getElementById('vocabQuizScoreText').textContent = `Score: ${session.correctCount}`;

        // Reset feedback container
        const fbEl = document.getElementById('vocabQuizFeedback');
        fbEl.innerHTML = '';
        fbEl.className = 'quiz-feedback';
        document.getElementById('vocabQuizNextBtn').style.display = 'none';

        // Select question type
        const qType = QUESTION_TYPES[Math.floor(Math.random() * QUESTION_TYPES.length)];
        const allWords = window.SaiKanjiVocab ? window.SaiKanjiVocab.getAllWords() : [];
        if (allWords.length < 4) return;

        // Pick target word
        const target = allWords[Math.floor(Math.random() * allWords.length)];

        // Generate distractors
        const distractors = [];
        while (distractors.length < 3) {
            const candidate = allWords[Math.floor(Math.random() * allWords.length)];
            if (candidate.id !== target.id && !distractors.find(d => d.id === candidate.id)) {
                distractors.push(candidate);
            }
        }

        const optionsPool = [target, ...distractors].sort(() => Math.random() - 0.5);

        let promptDisplay = '';
        let typeBadge = '';
        let audioTarget = target.word;
        let optionButtonsHTML = '';

        if (qType === 'word-to-meaning') {
            typeBadge = '🇯🇵 Kanji Word ➔ English Meaning';
            promptDisplay = `
                <div class="quiz-prompt-main">${target.word}</div>
                <div class="quiz-prompt-sub">${target.reading} (${target.romaji})</div>
            `;
            optionButtonsHTML = optionsPool.map(opt => `
                <button class="quiz-option" data-id="${opt.id}" onclick="window.SaiKanjiVocabLab.checkQuizAnswer('${opt.id}', '${target.id}')">
                    ${opt.meaning}
                </button>
            `).join('');
        } else if (qType === 'meaning-to-word') {
            typeBadge = '🇬🇧 English Meaning ➔ Japanese Kanji';
            promptDisplay = `
                <div class="quiz-prompt-main" style="font-size:32px;">${target.meaning}</div>
                <div class="quiz-prompt-sub">Select the corresponding Japanese word:</div>
            `;
            optionButtonsHTML = optionsPool.map(opt => `
                <button class="quiz-option" style="font-size:22px; font-weight:700;" data-id="${opt.id}" onclick="window.SaiKanjiVocabLab.checkQuizAnswer('${opt.id}', '${target.id}')">
                    ${opt.word} <small style="display:block; font-size:12px; color:#9595a6; font-weight:400;">(${opt.reading})</small>
                </button>
            `).join('');
        } else if (qType === 'word-to-reading') {
            typeBadge = '🈳 Word ➔ Hiragana Reading';
            promptDisplay = `
                <div class="quiz-prompt-main">${target.word}</div>
                <div class="quiz-prompt-sub">Meaning: "${target.meaning}"</div>
            `;
            optionButtonsHTML = optionsPool.map(opt => `
                <button class="quiz-option" style="font-size:20px;" data-id="${opt.id}" onclick="window.SaiKanjiVocabLab.checkQuizAnswer('${opt.id}', '${target.id}')">
                    ${opt.reading} <small style="color:#9595a6;">(${opt.romaji})</small>
                </button>
            `).join('');
        } else if (qType === 'sentence-context') {
            typeBadge = '📖 Natural Sentence Recognition';
            const maskedSentence = target.sentenceJa
                ? target.sentenceJa.replace(target.word, '【 _____ 】')
                : `毎日の生活で【 _____ 】を使います。`;
            promptDisplay = `
                <div class="quiz-prompt-sentence">${maskedSentence}</div>
                <div class="quiz-prompt-sub">${target.sentenceEn ? `"${target.sentenceEn}"` : target.meaning}</div>
            `;
            audioTarget = target.sentenceJa || target.word;
            optionButtonsHTML = optionsPool.map(opt => `
                <button class="quiz-option" style="font-size:20px;" data-id="${opt.id}" onclick="window.SaiKanjiVocabLab.checkQuizAnswer('${opt.id}', '${target.id}')">
                    ${opt.word} <small style="display:block; font-size:12px; color:#9595a6;">${opt.reading} — ${opt.meaning}</small>
                </button>
            `).join('');
        }

        session.currentQuestion = {
            target,
            qType,
            options: optionsPool
        };

        document.getElementById('vocabQuizTypeBadge').textContent = typeBadge;
        document.getElementById('vocabQuizPrompt').innerHTML = promptDisplay;
        document.getElementById('vocabQuizAudioBtn').onclick = () => playAudio(audioTarget);
        document.getElementById('vocabQuizOptions').innerHTML = optionButtonsHTML;
    }

    function checkQuizAnswer(selectedId, correctId) {
        const session = VocabState.quizSession;
        if (session.answered) return;
        session.answered = true;

        const isCorrect = selectedId === correctId;
        const target = session.currentQuestion.target;
        const fbEl = document.getElementById('vocabQuizFeedback');
        const container = document.getElementById('vocabQuizOptions');

        // Disable all option buttons
        container.querySelectorAll('.quiz-option').forEach(btn => {
            btn.disabled = true;
            if (btn.getAttribute('data-id') === correctId) {
                btn.classList.add('correct');
            } else if (btn.getAttribute('data-id') === selectedId && !isCorrect) {
                btn.classList.add('wrong');
            }
        });

        // Update stats
        VocabState.quizStats.total++;
        if (isCorrect) {
            session.correctCount++;
            VocabState.quizStats.correct++;
            VocabState.learnedWords.add(target.id); // Award learned status on correct quiz answer

            fbEl.className = 'quiz-feedback correct';
            fbEl.innerHTML = `
                <div class="fb-title">✓ Correct! (+10 XP)</div>
                <div class="fb-body">
                    <strong>${target.word}</strong> (${target.reading}) means "<em>${target.meaning}</em>".
                    ${target.sentenceJa ? `<div class="fb-sentence">Example: ${target.sentenceJa} (${target.sentenceEn})</div>` : ''}
                </div>
            `;

            if (window.saiAudio && typeof window.saiAudio.playCorrectSound === 'function') {
                window.saiAudio.playCorrectSound();
            }
            if (window.saiKotoAuth && typeof window.saiKotoAuth.addXP === 'function') {
                window.saiKotoAuth.addXP(10);
            }
            if (window.state) {
                window.state.xp = (window.state.xp || 0) + 10;
            }
        } else {
            fbEl.className = 'quiz-feedback wrong';
            fbEl.innerHTML = `
                <div class="fb-title">✕ Not quite!</div>
                <div class="fb-body">
                    The correct answer is <strong>${target.word}</strong> (${target.reading}) — "<em>${target.meaning}</em>".
                    ${target.linguisticNote ? `<div class="fb-sentence">💡 ${target.linguisticNote}</div>` : ''}
                </div>
            `;
            if (window.saiAudio && typeof window.saiAudio.playWrongSound === 'function') {
                window.saiAudio.playWrongSound();
            }
        }

        saveVocabProgress();
        updateVocabStatsUI();

        // Reveal Next button
        const nextBtn = document.getElementById('vocabQuizNextBtn');
        nextBtn.style.display = 'inline-block';
        nextBtn.focus();
    }

    function finishVocabQuiz() {
        const session = VocabState.quizSession;
        session.active = false;

        document.getElementById('vocabQuizActive').style.display = 'none';
        const summaryEl = document.getElementById('vocabQuizSummary');
        summaryEl.style.display = 'block';

        const percentage = Math.round((session.correctCount / session.totalQuestions) * 100);
        const earnedXP = session.correctCount * 10;

        document.getElementById('vocabSummaryScore').textContent = `${session.correctCount} / ${session.totalQuestions}`;
        document.getElementById('vocabSummaryPercent').textContent = `${percentage}% Accuracy`;
        document.getElementById('vocabSummaryXP').textContent = `+${earnedXP} XP Earned`;

        let message = '';
        if (percentage >= 90) {
            message = '🌸 Subarashii! Outstanding mastery of Japanese kanji vocabulary!';
        } else if (percentage >= 70) {
            message = '⛩️ Well done! Your vocabulary and character recognition are getting strong.';
        } else {
            message = '🌱 Good effort! Review the missed words in the Combinations Explorer to reinforce memory.';
        }
        document.getElementById('vocabSummaryMessage').textContent = message;
    }

    // Initialize Kanji Vocab Lab
    function initKanjiVocabLab() {
        loadVocabProgress();
        updateVocabStatsUI();

        // Hook into displayKanji so vocabulary updates seamlessly whenever kanji changes
        if (typeof window.displayKanji === 'function' && !window.displayKanji._vocabHooked) {
            const originalDisplay = window.displayKanji;
            window.displayKanji = function () {
                originalDisplay.apply(this, arguments);
                if (window.currentKanji) {
                    renderRelatedVocab(window.currentKanji.kanji);
                }
            };
            window.displayKanji._vocabHooked = true;
        }

        // Hook into switchKanjiMode to support new tabs
        if (typeof window.switchKanjiMode === 'function' && !window.switchKanjiMode._vocabHooked) {
            const originalSwitch = window.switchKanjiMode;
            window.switchKanjiMode = function (mode) {
                const card = document.getElementById('kanjiCardPanel');
                const quiz = document.getElementById('quizPanel');
                const combo = document.getElementById('comboPanel');
                const vQuiz = document.getElementById('vocabQuizPanel');

                const bStudy = document.getElementById('btnStudyView');
                const bQuiz = document.getElementById('btnQuizView');
                const bCombo = document.getElementById('btnComboView');
                const bVQuiz = document.getElementById('btnVocabQuizView');

                // Hide all first
                if (card) card.style.display = 'none';
                if (quiz) quiz.style.display = 'none';
                if (combo) combo.style.display = 'none';
                if (vQuiz) vQuiz.style.display = 'none';

                if (bStudy) bStudy.classList.remove('active');
                if (bQuiz) bQuiz.classList.remove('active');
                if (bCombo) bCombo.classList.remove('active');
                if (bVQuiz) bVQuiz.classList.remove('active');

                if (mode === 'study') {
                    if (card) card.style.display = 'block';
                    if (bStudy) bStudy.classList.add('active');
                    if (window.currentKanji) renderRelatedVocab(window.currentKanji.kanji);
                } else if (mode === 'quiz') {
                    if (quiz) quiz.style.display = 'block';
                    if (bQuiz) bQuiz.classList.add('active');
                    if (typeof window.createQuiz === 'function') window.createQuiz();
                } else if (mode === 'combinations') {
                    if (combo) combo.style.display = 'block';
                    if (bCombo) bCombo.classList.add('active');
                    renderCombinations();
                } else if (mode === 'vocab-quiz') {
                    if (vQuiz) vQuiz.style.display = 'block';
                    if (bVQuiz) bVQuiz.classList.add('active');
                    startVocabQuiz();
                }
            };
            window.switchKanjiMode._vocabHooked = true;
        }

        // Initial render for current kanji
        if (window.currentKanji) {
            renderRelatedVocab(window.currentKanji.kanji);
        }
    }

    // Public API
    window.SaiKanjiVocabLab = {
        init: initKanjiVocabLab,
        renderRelatedVocab: renderRelatedVocab,
        renderCombinations: renderCombinations,
        setComboFilter: setComboFilter,
        setComboSearch: setComboSearch,
        selectKanji: selectKanji,
        toggleWordLearned: toggleWordLearned,
        playAudio: playAudio,
        startVocabQuiz: startVocabQuiz,
        nextQuizQuestion: nextQuizQuestion,
        checkQuizAnswer: checkQuizAnswer
    };

    document.addEventListener('DOMContentLoaded', initKanjiVocabLab);
})();
