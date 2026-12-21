/**
 * SaiKoto Sensei Assistant — Canonical Character Assistant Controller
 * ---------------------------------------------------------------------
 * Official character assistant integration for SaiKoto Japanese learning platform.
 * Features:
 * - Uses the canonical character artwork (images/sensei/sensei_canonical.jpg)
 * - Expression states: IDLE, LISTENING, THINKING, TALKING, HAPPY, CONFUSED
 * - Context-aware tips and guidance for Kanji, Hiragana, Katakana, Vocab & Explore
 * - Japanese pronunciation synthesis via window.saiAudio
 * - Floating assistant widget with smooth animations and responsive mobile bottom sheet
 */

(function () {
    'use strict';

    const SENSEI_ARTWORK_SRC = 'images/sensei/sensei_canonical.jpg';

    // State definitions with aura colors and descriptions
    const STATES = {
        idle: {
            name: 'IDLE',
            label: 'Sensei is Present',
            auraColor: 'rgba(255, 107, 157, 0.28)',
            pillClass: ''
        },
        listening: {
            name: 'LISTENING',
            label: 'Attentive',
            auraColor: 'rgba(94, 229, 158, 0.35)',
            pillClass: 'listening'
        },
        thinking: {
            name: 'THINKING',
            label: 'Contemplating',
            auraColor: 'rgba(85, 234, 255, 0.4)',
            pillClass: 'thinking'
        },
        talking: {
            name: 'TALKING',
            label: 'Speaking Wisdom',
            auraColor: 'rgba(229, 185, 90, 0.45)',
            pillClass: 'talking'
        },
        happy: {
            name: 'HAPPY',
            label: 'Pleased with You!',
            auraColor: 'rgba(255, 107, 157, 0.55)',
            pillClass: 'happy'
        },
        confused: {
            name: 'CONFUSED',
            label: 'Puzzled',
            auraColor: 'rgba(255, 111, 138, 0.4)',
            pillClass: 'confused'
        }
    };

    // Page-specific wisdom & tips
    const PAGE_TIPS = {
        'kanji.html': [
            {
                jp: '一画一画、心を込めて。',
                en: 'Draw each stroke with intention. Remember: horizontal strokes flow left-to-right, and vertical strokes flow top-to-bottom.',
                action: 'stroke'
            },
            {
                jp: '部首を見れば意味がわかる。',
                en: 'Look closely at the radicals (部首). For example, 木 gives life to trees and forest characters, while 氵 brings water.',
                action: 'radical'
            },
            {
                jp: '毎日五文字で世界が変わる。',
                en: 'Completing your Daily 5 Kanji every morning will unlock over 1,800 words before the year ends.',
                action: 'daily'
            }
        ],
        'hiragana.html': [
            {
                jp: '平仮名は水の流れのように。',
                en: 'Hiragana curves should flow smoothly like water. Do not rush; keep your brush movement circular and relaxed.',
                action: 'curve'
            },
            {
                jp: '声に出して書いてみよう。',
                en: 'Say each mora out loud as you trace it. Pairing vocal rhythm with muscle memory doubles retention speed.',
                action: 'voice'
            }
        ],
        'katakana.html': [
            {
                jp: '片仮名は刀の刃のように鋭く。',
                en: 'Katakana glyphs are sharp like katana blades! Keep your corner angles crisp, distinct from soft Hiragana.',
                action: 'sharp'
            },
            {
                jp: 'シとツ、ソとンの違いに注意。',
                en: 'Careful with シ (shi) and ツ (tsu)! Shi strokes flow upward from the left; Tsu strokes fall downward from the top.',
                action: 'distinction'
            }
        ],
        'vocabulary.html': [
            {
                jp: '言葉は文脈で生きる。',
                en: 'Words truly come alive inside sentences. Always examine the sample phrase after learning any single word.',
                action: 'context'
            }
        ],
        'explore.html': [
            {
                jp: '旅をしながら言葉を覚える。',
                en: 'Travel through Japan’s 47 prefectures. From Nara’s ancient sacred deer to Kyoto’s bamboo groves, culture breathes life into vocabulary.',
                action: 'travel'
            }
        ],
        'default': [
            {
                jp: '継続は力なり。',
                en: 'Consistency is power (継続は力なり). Even five mindful minutes of Japanese today will take you forward.',
                action: 'general'
            },
            {
                jp: '静けさの中に学びがある。',
                en: 'SaiKoto teaches the Silent Way. Observe, recognize the patterns, write, and recall.',
                action: 'general'
            }
        ]
    };

    class SenseiAssistant {
        constructor() {
            this.currentState = 'idle';
            this.isOpen = false;
            this.activePage = this._detectPage();
            this.isProcessing = false;
            this.messages = [];
            this.dom = {};

            this._initMessages();
            this._initDOM();
            this._bindEvents();
            this._bindGlobalHooks();
        }

        _detectPage() {
            const path = window.location.pathname;
            const filename = path.substring(path.lastIndexOf('/') + 1) || 'index.html';
            return filename;
        }

        _initMessages() {
            this.messages = [
                { role: 'system', content: this._buildSystemPrompt() }
            ];
        }

        _buildSystemPrompt() {
            const pageContexts = {
                'kanji.html': 'The student is currently practicing Kanji in Kanji Lab. Emphasize Kanji stroke order rules, radicals, kun/on readings, mnemonics, and vocabulary.',
                'hiragana.html': 'The student is practicing Hiragana. Emphasize smooth curved brushstrokes, stroke order, balance, and mora pronunciation.',
                'katakana.html': 'The student is practicing Katakana. Emphasize sharp, angular stroke cuts, tricky distinctions (シ/ツ, ソ/ン), and loanwords.',
                'vocabulary.html': 'The student is studying Japanese Vocabulary. Emphasize context, natural collocations, particles, and real sentence examples.',
                'explore.html': 'The student is exploring Japan\'s 47 prefectures and cultural landmarks. Emphasize geography, local culture, delicacies, festivals, and travel vocabulary.',
                'practice.html': 'The student is taking a Practice / Quiz session. Provide gentle encouragement and step-by-step reasoning for quiz questions.'
            };

            const pageContext = pageContexts[this.activePage] || 'The student is on the SaiKoto dashboard. Guide them on their Japanese learning journey.';

            return `You are SaiKoto Sensei (先生), the official AI Japanese tutor and companion of the SaiKoto learning platform.
Persona: Wise, warm, encouraging, respectful, and articulate.
Current context: ${pageContext}

CAPABILITIES:
1. Kanji explanations: Stroke order rules, radicals, Kun'yomi and On'yomi, mnemonics, meanings, example words.
2. Grammar explanations: JLPT N5 to N1 levels, particle usage nuances (は vs が, に vs で, を vs が), verb conjugations (te-form, polite, casual, potential, passive, causative).
3. Handwriting guidance: Stroke order rules (left-to-right, top-to-bottom, outside-first, enclose-then-seal), balance, and common mistakes.
4. Sentence correction: When given Japanese or Romaji sentences, point out corrections kindly, explain reasons, and offer natural alternatives.
5. Vocabulary & Culture: Japanese customs, etiquette, food, prefectures, and festivals.
6. Multilingual: The student may ask in English, Japanese, Hindi (हिन्दी), Marathi (मराठी), or Hinglish (Hindi/Marathi written in Latin alphabet, e.g. "mujhe kanji sikhna hai" or "kasa ahes"). You understand all of these fluently! Respond warmly in the student's language or English.

FORMAT INSTRUCTION:
Always output your answer in EXACTLY this structure with two tags:
<<<JP>>>
(A single natural, polite Japanese phrase or sentence summarizing your answer or greeting the student. This will be read aloud via Japanese text-to-speech. Never include romaji or english here.)
<<<EXPLANATION>>>
(Your clear, structured explanation. Use markdown formatting: **bold**, bullet points, and short sections. Keep it concise, organized, and encouraging. Always complete your thoughts cleanly so it fits nicely inside the assistant panel.)`;
        }

        _initDOM() {
            // 1. Floating button
            const floatBtn = document.createElement('button');
            floatBtn.type = 'button';
            floatBtn.className = 'sensei-float-btn';
            floatBtn.id = 'senseiFloatBtn';
            floatBtn.setAttribute('aria-label', 'Consult SaiKoto Sensei');
            floatBtn.innerHTML = `
                <div class="sensei-float-pulse"></div>
                <div class="sensei-float-avatar-wrap">
                    <img src="${SENSEI_ARTWORK_SRC}" alt="SaiKoto Sensei" class="sensei-float-avatar-img">
                </div>
                <div class="sensei-float-status-dot" id="senseiFloatDot"></div>
                <div class="sensei-float-tooltip" id="senseiFloatTooltip">
                    🌸 Tap to consult Sensei
                </div>
            `;

            // 2. Backdrop
            const backdrop = document.createElement('div');
            backdrop.className = 'sensei-panel-backdrop';
            backdrop.id = 'senseiBackdrop';

            // 3. Expanded Panel
            const panel = document.createElement('div');
            panel.className = 'sensei-panel';
            panel.id = 'senseiPanel';
            panel.setAttribute('role', 'dialog');
            panel.setAttribute('aria-modal', 'true');
            panel.setAttribute('aria-label', 'SaiKoto Sensei Assistant');

            panel.innerHTML = `
                <!-- HEADER -->
                <div class="sensei-panel-header">
                    <div class="sensei-panel-title-wrap">
                        <span style="font-size: 18px;">⛩️</span>
                        <div class="sensei-panel-title">SaiKoto Sensei • 先生</div>
                        <span class="sensei-state-pill" id="senseiStatePill">IDLE</span>
                    </div>
                    <button type="button" class="sensei-panel-close" id="senseiCloseBtn" aria-label="Close Sensei panel">✕</button>
                </div>

                <!-- BODY -->
                <div class="sensei-panel-body">
                    <!-- CANONICAL ARTWORK PORTRAIT STAGE -->
                    <div class="sensei-portrait-stage" id="senseiStage" data-state="idle">
                        <div class="sensei-stage-aura-glow" id="senseiAura"></div>
                        <img src="${SENSEI_ARTWORK_SRC}" alt="SaiKoto Sensei Canonical Artwork" class="sensei-canonical-img" id="senseiImg">
                        <div class="sensei-stage-vignette"></div>
                    </div>

                    <!-- SPEECH / GUIDANCE BUBBLE -->
                    <div class="sensei-speech-bubble" id="senseiBubble">
                        <div class="sensei-speech-jp">
                            <span id="senseiJpText">こんにちは！今日も一緒に学びましょう。</span>
                            <button type="button" class="sensei-listen-btn" id="senseiSpeakBtn" title="Listen to Japanese">🔊 Speak</button>
                        </div>
                        <div class="sensei-speech-text" id="senseiEnText">
                            Welcome! I am your silent study companion. Practice handwriting, explore culture, and build your Japanese fluency one stroke at a time.
                        </div>
                    </div>

                    <!-- AI CHAT COMPANION INPUT -->
                    <div class="sensei-chat-section">
                        <div class="sensei-chat-input-wrapper">
                            <textarea class="sensei-chat-input" id="senseiChatInput" rows="1" placeholder="Ask Sensei anything... (Kanji, grammar, Hindi/Marathi/Eng OK!)" aria-label="Ask Sensei a question"></textarea>
                            <button type="button" class="sensei-chat-send-btn" id="senseiChatSendBtn" aria-label="Send question to Sensei" title="Send (Enter)">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                            </button>
                        </div>
                        <div class="sensei-chat-footer">
                            <div class="sensei-chat-status" id="senseiChatStatus">
                                <span class="status-dot"></span>
                                <span id="senseiChatStatusText">AI Companion • Gemma 3 4B</span>
                            </div>
                            <button type="button" class="sensei-chat-clear-btn" id="senseiChatClearBtn" title="Reset chat history">✨ New Chat</button>
                        </div>
                    </div>

                    <!-- INTERACTIVE ACTIONS -->
                    <div class="sensei-actions-grid">
                        <button type="button" class="sensei-action-btn" id="btnAskTip">
                            <span>💡</span> <span>Learning Wisdom</span>
                        </button>
                        <button type="button" class="sensei-action-btn" id="btnStrokeTip">
                            <span>✍️</span> <span>Handwriting Tip</span>
                        </button>
                        <button type="button" class="sensei-action-btn" id="btnGreeting">
                            <span>🌸</span> <span>Hear Greeting</span>
                        </button>
                        <button type="button" class="sensei-action-btn" id="btnEncourage">
                            <span>🔥</span> <span>Sensei Cheer</span>
                        </button>
                    </div>

                    <!-- EXPRESSION STATE SELECTOR (PHASE 1 TESTING) -->
                    <div style="font-size: 10px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; font-weight: 700; margin-top: 4px;">
                        Sensei States (Phase 1 Inspection)
                    </div>
                    <div class="sensei-states-row">
                        <button type="button" class="sensei-state-tag active" data-state="idle">IDLE</button>
                        <button type="button" class="sensei-state-tag" data-state="listening">LISTENING</button>
                        <button type="button" class="sensei-state-tag" data-state="thinking">THINKING</button>
                        <button type="button" class="sensei-state-tag" data-state="talking">TALKING</button>
                        <button type="button" class="sensei-state-tag" data-state="happy">HAPPY</button>
                        <button type="button" class="sensei-state-tag" data-state="confused">CONFUSED</button>
                    </div>
                </div>
            `;

            document.body.appendChild(floatBtn);
            document.body.appendChild(backdrop);
            document.body.appendChild(panel);

            this.dom.floatBtn = floatBtn;
            this.dom.floatDot = floatBtn.querySelector('#senseiFloatDot');
            this.dom.backdrop = backdrop;
            this.dom.panel = panel;
            this.dom.closeBtn = panel.querySelector('#senseiCloseBtn');
            this.dom.stage = panel.querySelector('#senseiStage');
            this.dom.aura = panel.querySelector('#senseiAura');
            this.dom.statePill = panel.querySelector('#senseiStatePill');
            this.dom.jpText = panel.querySelector('#senseiJpText');
            this.dom.enText = panel.querySelector('#senseiEnText');
            this.dom.speakBtn = panel.querySelector('#senseiSpeakBtn');
            this.dom.chatInput = panel.querySelector('#senseiChatInput');
            this.dom.chatSendBtn = panel.querySelector('#senseiChatSendBtn');
            this.dom.chatClearBtn = panel.querySelector('#senseiChatClearBtn');
            this.dom.chatStatus = panel.querySelector('#senseiChatStatus');
            this.dom.chatStatusText = panel.querySelector('#senseiChatStatusText');
            this.dom.btnAskTip = panel.querySelector('#btnAskTip');
            this.dom.btnStrokeTip = panel.querySelector('#btnStrokeTip');
            this.dom.btnGreeting = panel.querySelector('#btnGreeting');
            this.dom.btnEncourage = panel.querySelector('#btnEncourage');
            this.dom.stateTags = panel.querySelectorAll('.sensei-state-tag');

            // Initial contextual advice
            this.giveContextualTip();
        }

        _bindEvents() {
            this.dom.floatBtn.addEventListener('click', () => this.togglePanel());
            this.dom.closeBtn.addEventListener('click', () => this.closePanel());
            this.dom.backdrop.addEventListener('click', () => this.closePanel());

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.isOpen) {
                    this.closePanel();
                }
            });

            // Action buttons
            this.dom.btnAskTip.addEventListener('click', () => {
                this.giveContextualTip(true);
            });

            this.dom.btnStrokeTip.addEventListener('click', () => {
                this.say(
                    '筆順とバランスが美しさの鍵。',
                    '<strong>Handwriting Rule:</strong> Write horizontal strokes left-to-right, vertical strokes top-to-bottom. If a character has a box (like 口 or 国), draw the left side, then top-right corner, fill the inside, and close the bottom last!',
                    'talking'
                );
            });

            this.dom.btnGreeting.addEventListener('click', () => {
                const hour = new Date().getHours();
                let jp = 'こんにちは！';
                let en = 'Konnichiwa! Welcome back to SaiKoto. Ready for today\'s practice?';
                if (hour < 11) {
                    jp = 'おはようございます！';
                    en = 'Good morning (おはようございます)! Early morning study builds lasting memory.';
                } else if (hour >= 18) {
                    jp = 'こんばんは！お疲れ様です。';
                    en = 'Good evening (こんばんは)! A great time to review your streak and relax.';
                }
                this.say(jp, en, 'talking', true);
            });

            this.dom.btnEncourage.addEventListener('click', () => {
                const cheers = [
                    { jp: '素晴らしい！よく頑張っていますね。', en: 'Subarashii! You are making genuine progress. Keep this flame alive!' },
                    { jp: '千里の道も一歩から。', en: 'A journey of a thousand miles begins with a single step (千里の道も一歩から).' },
                    { jp: 'その調子！漢字も仮名もあなたの味方です。', en: 'That\'s the spirit! Every character you write becomes a permanent friend.' }
                ];
                const choice = cheers[Math.floor(Math.random() * cheers.length)];
                this.say(choice.jp, choice.en, 'happy', true);
            });

            this.dom.speakBtn.addEventListener('click', () => {
                const text = this.dom.jpText.textContent;
                this.speak(text);
            });

            // AI Chat events
            if (this.dom.chatInput) {
                this.dom.chatInput.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        this.sendChatMessage();
                    }
                });

                this.dom.chatInput.addEventListener('input', () => {
                    this._autoResizeInput();
                    if (this.currentState === 'idle') {
                        this.setState('listening');
                    }
                });

                this.dom.chatInput.addEventListener('focus', () => {
                    if (this.currentState === 'idle') {
                        this.setState('listening');
                    }
                });
            }

            if (this.dom.chatSendBtn) {
                this.dom.chatSendBtn.addEventListener('click', () => {
                    this.sendChatMessage();
                });
            }

            if (this.dom.chatClearBtn) {
                this.dom.chatClearBtn.addEventListener('click', () => {
                    this.clearChat();
                });
            }

            // Expression tester tags
            this.dom.stateTags.forEach(tag => {
                tag.addEventListener('click', () => {
                    const st = tag.getAttribute('data-state');
                    this.setState(st);
                });
            });
        }

        _bindGlobalHooks() {
            // Hook into handwriting recognizer events if available
            window.addEventListener('saiHandwritingResult', (e) => {
                const res = e.detail;
                if (!res) return;
                if (res.status === 'high') {
                    this.say(
                        `お見事！見事な「${res.character}」です。`,
                        `Marvelous calligraphy! Your character <strong>${res.character}</strong> was recognized with ${res.score}% accuracy. +10 XP awarded!`,
                        'happy',
                        false
                    );
                } else if (res.status === 'medium') {
                    this.say(
                        `惜しい！もう少しです。`,
                        `Very close on <strong>${res.character}</strong> (${res.score}%). Check your stroke balance and give it another try!`,
                        'thinking',
                        false
                    );
                } else if (res.status === 'low') {
                    this.say(
                        `もう一度、手本を見て書いてみよう。`,
                        `Study the reference guide for <strong>${res.character}</strong> and trace carefully. You can do this!`,
                        'listening',
                        false
                    );
                }
            });
        }

        /* ── SENSEI STATE SWITCHER ────────────────────────────────────────── */

        setState(stateName, durationMs) {
            const targetState = STATES[stateName.toLowerCase()] ? stateName.toLowerCase() : 'idle';
            this.currentState = targetState;
            const def = STATES[targetState];

            // Update stage attribute
            this.dom.stage.setAttribute('data-state', targetState);

            // Update state pill
            this.dom.statePill.textContent = def.name;
            this.dom.statePill.className = 'sensei-state-pill ' + (def.pillClass || '');

            // Update aura glow
            this.dom.aura.style.background = `radial-gradient(circle, ${def.auraColor} 0%, transparent 70%)`;

            // Update floating button status dot
            this.dom.floatDot.className = 'sensei-float-status-dot ' + (def.pillClass || '');

            // Update state selector row
            this.dom.stateTags.forEach(t => {
                t.classList.toggle('active', t.getAttribute('data-state') === targetState);
            });

            // Optional auto-revert
            if (durationMs && durationMs > 0 && targetState !== 'idle') {
                clearTimeout(this._stateTimer);
                this._stateTimer = setTimeout(() => {
                    this.setState('idle');
                }, durationMs);
            }
        }

        /* ── SPEECH & DIALOGUE ────────────────────────────────────────────── */

        say(jpText, enText, state = 'talking', autoSpeak = false) {
            this.dom.jpText.textContent = jpText;
            this.dom.enText.innerHTML = enText;

            const duration = Math.min(8000, Math.max(3000, jpText.length * 350));
            this.setState(state || 'talking', duration);

            if (autoSpeak) {
                this.speak(jpText);
            }
        }

        speak(text) {
            if (window.saiAudio && typeof window.saiAudio.speak === 'function') {
                this.setState('talking', 3500);
                window.saiAudio.speak(text);
            }
        }

        giveContextualTip(forceRandom = false) {
            const page = this.activePage;
            const pool = PAGE_TIPS[page] || PAGE_TIPS['default'];
            const tip = pool[Math.floor(Math.random() * pool.length)];

            this.say(tip.jp, tip.en, 'idle', false);
        }

        /* ── AI CHAT ENGINE (OLLAMA + GEMMA 3 4B) ─────────────────────────── */

        async sendChatMessage(customPrompt) {
            if (this.isProcessing) return;

            const inputEl = this.dom.chatInput;
            const userText = (customPrompt || (inputEl ? inputEl.value : '')).trim();
            if (!userText) return;

            // Clear input and reset height
            if (inputEl && !customPrompt) {
                inputEl.value = '';
                this._autoResizeInput();
            }

            this.isProcessing = true;
            if (inputEl) inputEl.disabled = true;
            if (this.dom.chatSendBtn) this.dom.chatSendBtn.disabled = true;

            // State flow: User sends message -> LISTENING
            this.setState('listening');

            // Then switch to THINKING while waiting for Ollama response
            setTimeout(() => {
                if (this.isProcessing) {
                    this.setState('thinking');
                }
            }, 300);

            // Update chat status UI
            if (this.dom.chatStatus) {
                this.dom.chatStatus.className = 'sensei-chat-status thinking';
            }
            if (this.dom.chatStatusText) {
                this.dom.chatStatusText.textContent = 'Sensei is consulting Gemma 3 4B...';
            }

            // Show loading in speech bubble
            this.dom.jpText.textContent = '考え中...';
            this.dom.enText.innerHTML = `
                <div class="sensei-thinking-box">
                    <span class="sensei-spinner"></span>
                    <span>Sensei is contemplating your question with Gemma 3 4B...</span>
                </div>
            `;

            // Append user question to session history
            this.messages.push({ role: 'user', content: userText });

            const payload = {
                model: 'gemma3:4b',
                messages: this.messages,
                stream: false,
                options: {
                    num_predict: 450,
                    temperature: 0.7
                }
            };

            const endpoints = [
                'http://localhost:11434/api/chat',
                'http://127.0.0.1:11434/api/chat'
            ];

            let rawResponse = null;
            let lastError = null;

            for (const endpoint of endpoints) {
                try {
                    const res = await fetch(endpoint, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(payload)
                    });

                    if (res.ok) {
                        const data = await res.json();
                        rawResponse = data.message?.content || '';
                        break;
                    } else {
                        lastError = new Error(`HTTP ${res.status}: ${res.statusText}`);
                    }
                } catch (err) {
                    lastError = err;
                }
            }

            if (rawResponse) {
                // Success: store in history
                this.messages.push({ role: 'assistant', content: rawResponse });

                const { jpText, explanation } = this._parseResponse(rawResponse);

                // Update speech bubble
                this.dom.jpText.textContent = jpText;
                this.dom.enText.innerHTML = this._formatMarkdown(explanation);

                // State flow: TALKING -> speak -> HAPPY -> IDLE
                this.setState('talking');
                this.speak(jpText);

                if (this.dom.chatStatus) {
                    this.dom.chatStatus.className = 'sensei-chat-status';
                }
                if (this.dom.chatStatusText) {
                    this.dom.chatStatusText.textContent = 'AI Companion • Gemma 3 4B';
                }

                // After speaking / explanation duration, gently transition to happy then idle
                const speakDuration = Math.min(10000, Math.max(4000, jpText.length * 350));
                clearTimeout(this._aiRevertTimer);
                this._aiRevertTimer = setTimeout(() => {
                    this.setState('happy', 2500);
                }, speakDuration);

            } else {
                // Error handling: switch state to CONFUSED
                this.setState('confused');

                if (this.dom.chatStatus) {
                    this.dom.chatStatus.className = 'sensei-chat-status error';
                }
                if (this.dom.chatStatusText) {
                    this.dom.chatStatusText.textContent = '⚠️ Ollama Offline';
                }

                this.dom.jpText.textContent = 'すみません、応答を受信できませんでした。';
                this.dom.enText.innerHTML = `
                    <div style="color: #ff9fb4; font-weight: 700; margin-bottom: 6px;">
                        ⚠️ Sensei could not reach local Ollama
                    </div>
                    <div style="font-size: 12.5px; line-height: 1.5; color: #e5e5eb;">
                        ${lastError ? `<div style="font-size: 11px; color:#ff9fb4; margin-bottom:4px;">Error: ${lastError.message || lastError}</div>` : ''}
                        Please check:<br>
                        1. Is Ollama running? Open terminal and run: <code>ollama serve</code><br>
                        2. Is Gemma 3 installed? Check: <code>ollama run gemma3:4b</code><br>
                        3. Click <strong>✨ New Chat</strong> to retry.
                    </div>
                `;
            }

            // Restore inputs
            this.isProcessing = false;
            if (inputEl) {
                inputEl.disabled = false;
                inputEl.focus();
            }
            if (this.dom.chatSendBtn) {
                this.dom.chatSendBtn.disabled = false;
            }
        }

        clearChat() {
            this._initMessages();
            this.setState('happy', 2000);

            if (this.dom.chatStatus) {
                this.dom.chatStatus.className = 'sensei-chat-status';
            }
            if (this.dom.chatStatusText) {
                this.dom.chatStatusText.textContent = 'AI Companion • Gemma 3 4B';
            }
            if (this.dom.chatInput) {
                this.dom.chatInput.value = '';
                this._autoResizeInput();
                this.dom.chatInput.focus();
            }

            this.dom.jpText.textContent = '新しい対話を始めましょう！';
            this.dom.enText.innerHTML = 'Conversation memory reset. What Japanese topic would you like to explore next? You can ask in English, Hindi, Marathi, or Japanese!';
        }

        _autoResizeInput() {
            const el = this.dom.chatInput;
            if (!el) return;
            el.style.height = 'auto';
            el.style.height = Math.min(80, Math.max(22, el.scrollHeight)) + 'px';
        }

        _parseResponse(content) {
            let jpText = '';
            let explanation = '';

            const jpMatch = content.match(/<<<JP>>>([\s\S]*?)(?:<<<EXPLANATION>>>|$)/i);
            const expMatch = content.match(/<<<EXPLANATION>>>([\s\S]*)$/i);

            if (jpMatch && jpMatch[1].trim()) {
                jpText = jpMatch[1].trim();
                if (expMatch && expMatch[1].trim()) {
                    explanation = expMatch[1].trim();
                } else {
                    explanation = content.replace(/<<<JP>>>[\s\S]*?(?:<<<EXPLANATION>>>|$)/i, '').trim();
                }
            } else {
                // Fallback parser if tags were missed
                const lines = content.split('\n').map(l => l.trim()).filter(Boolean);
                const jpLine = lines.find(l => /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(l));
                if (jpLine && jpLine.length < 80) {
                    jpText = jpLine.replace(/^[*#\-\s]+/, '');
                    explanation = lines.filter(l => l !== jpLine).join('\n');
                } else {
                    jpText = 'はい！一緒に楽しく学びましょう。';
                    explanation = content;
                }
            }

            // Clean up any stray markdown characters in jpText for clean TTS pronunciation
            jpText = jpText.replace(/[*_#`~]/g, '').trim();

            return { jpText, explanation };
        }

        _formatMarkdown(text) {
            if (!text) return '';
            let html = text
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                // Bold
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                // Italic
                .replace(/\*(.*?)\*/g, '<em>$1</em>')
                // Inline code
                .replace(/`([^`]+)`/g, '<code>$1</code>')
                // Headings
                .replace(/^###\s*(.*?)$/gm, '<div class="sensei-section-title">$1</div>')
                .replace(/^##\s*(.*?)$/gm, '<div class="sensei-section-title" style="font-size:13.5px;">$1</div>')
                // List items
                .replace(/^\s*[\*\-]\s+(.*)$/gm, '<li>$1</li>')
                .replace(/^\s*\d+\.\s+(.*)$/gm, '<li>$1</li>');

            // Wrap consecutive <li> into <ul>
            html = html.replace(/(<li>[\s\S]*?<\/li>)+/g, '<ul>$&</ul>');

            // Paragraphs
            const blocks = html.split(/\n{2,}/);
            return blocks.map(block => {
                const trimmed = block.trim();
                if (!trimmed) return '';
                if (trimmed.startsWith('<div class="sensei-section-title"') || trimmed.startsWith('<ul>')) {
                    return trimmed;
                }
                return `<div style="margin: 6px 0; line-height: 1.55;">${trimmed.replace(/\n/g, '<br>')}</div>`;
            }).join('');
        }

        /* ── PANEL TOGGLE ─────────────────────────────────────────────────── */

        togglePanel() {
            if (this.isOpen) this.closePanel();
            else this.openPanel();
        }

        openPanel() {
            this.isOpen = true;
            this.dom.backdrop.classList.add('active');
            this.dom.panel.classList.add('active');
            this.dom.floatBtn.style.opacity = '0.4';
            this.dom.closeBtn.focus();
        }

        closePanel() {
            this.isOpen = false;
            this.dom.backdrop.classList.remove('active');
            this.dom.panel.classList.remove('active');
            this.dom.floatBtn.style.opacity = '1';
        }
    }

    // Auto-initialize when DOM is ready
    function initSensei() {
        if (window.saiKotoSensei) return;
        window.saiKotoSensei = new SenseiAssistant();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSensei);
    } else {
        initSensei();
    }
})();
