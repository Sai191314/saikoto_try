/**
 * SaiKoto Animated Tutorial Playback Engine & Interactive Theater
 * Handles:
 *  - Scene navigation, play/pause, restart, speed controls (1.0x / 0.6x turtle mode)
 *  - Dynamic visualizer renderers (SOV flow, topic spotlight, action laser, spatial 3D, biomes, 2x2 matrix, te-jukebox, hiragana stroke SVG, konbini counter)
 *  - Interactive checkpoints within scenes
 *  - Adaptive Mastery Quiz using SaiKotoQuestionGenerator with dynamic variations, contrast error feedback, and XP rewards
 */

(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.SaiKotoTutorialEngine = factory();
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    class TutorialEngine {
        constructor() {
            this.currentTutorial = null;
            this.currentSceneIndex = 0;
            this.isPlaying = false;
            this.playbackSpeed = 1.0; // 1.0 or 0.6
            this.timer = null;
            this.quizSession = null;
            this.currentQuizIndex = 0;
            this.quizScore = 0;
            this.userAnswers = [];
            this.completedTutorials = this.loadCompletedTutorials();
            this.container = null;
            this.activeVisualizerCleanup = null;
        }

        loadCompletedTutorials() {
            try {
                if (typeof localStorage !== 'undefined') {
                    return JSON.parse(localStorage.getItem('saikoto_animated_tutorials')) || {};
                }
            } catch (e) {}
            return {};
        }

        saveCompletedTutorial(id, score) {
            try {
                this.completedTutorials[id] = {
                    completedAt: Date.now(),
                    highScore: Math.max(score, (this.completedTutorials[id]?.highScore || 0))
                };
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem('saikoto_animated_tutorials', JSON.stringify(this.completedTutorials));
                }
            } catch (e) {}
        }

        isTutorialCompleted(id) {
            return !!this.completedTutorials[id];
        }

        /**
         * Initialize theater elements in DOM
         */
        initModal(modalContainerId = 'tutorial-theater-modal') {
            this.container = document.getElementById(modalContainerId);
            if (!this.container) return;

            // Keyboard navigation
            window.addEventListener('keydown', (e) => {
                if (!this.container || !this.container.classList.contains('active')) return;
                if (e.key === 'Escape') this.closeTheater();
                if (e.key === 'ArrowRight' && !this.quizSession) this.nextScene();
                if (e.key === 'ArrowLeft' && !this.quizSession) this.prevScene();
                if (e.key === ' ') {
                    e.preventDefault();
                    this.togglePlay();
                }
            });
        }

        /**
         * Open tutorial theater for a given ID
         */
        openTutorial(tutorialId) {
            const dataRepo = (typeof window !== 'undefined' && window.SaiKotoTutorialsData) 
                ? window.SaiKotoTutorialsData 
                : (typeof require !== 'undefined' ? require('./animated_tutorials_data.js') : null);

            if (!dataRepo) {
                console.error("Tutorials data repository not found!");
                return;
            }

            const tut = dataRepo.getTutorialById(tutorialId);
            if (!tut) {
                console.error(`Tutorial "${tutorialId}" not found!`);
                return;
            }

            this.currentTutorial = tut;
            this.currentSceneIndex = 0;
            this.isPlaying = false;
            this.playbackSpeed = 1.0;
            this.quizSession = null;
            this.currentQuizIndex = 0;
            this.quizScore = 0;
            this.userAnswers = [];

            if (!this.container) {
                this.initModal();
            }

            if (this.container) {
                this.container.classList.add('active');
                document.body.style.overflow = 'hidden';
            }

            this.renderScene();
        }

        closeTheater() {
            this.pause();
            if (this.activeVisualizerCleanup) {
                this.activeVisualizerCleanup();
                this.activeVisualizerCleanup = null;
            }
            if (this.container) {
                this.container.classList.remove('active');
                document.body.style.overflow = '';
            }
            this.currentTutorial = null;
            this.quizSession = null;
        }

        togglePlay() {
            if (this.quizSession) return;
            if (this.isPlaying) {
                this.pause();
            } else {
                this.play();
            }
        }

        play() {
            if (this.quizSession) return;
            this.isPlaying = true;
            this.updateControlsUI();
            this.scheduleNextSceneAutoAdvance();
        }

        pause() {
            this.isPlaying = false;
            if (this.timer) {
                clearTimeout(this.timer);
                this.timer = null;
            }
            this.updateControlsUI();
        }

        scheduleNextSceneAutoAdvance() {
            if (this.timer) clearTimeout(this.timer);
            if (!this.isPlaying) return;

            const baseDuration = 8000;
            const duration = baseDuration / this.playbackSpeed;

            this.timer = setTimeout(() => {
                if (this.isPlaying) {
                    if (this.currentSceneIndex < this.currentTutorial.scenes.length - 1) {
                        this.nextScene();
                    } else {
                        this.pause();
                        this.startQuiz();
                    }
                }
            }, duration);
        }

        setSpeed(speed) {
            this.playbackSpeed = speed;
            this.updateControlsUI();
            if (this.isPlaying) {
                this.scheduleNextSceneAutoAdvance();
            }
        }

        restartTutorial() {
            this.pause();
            this.currentSceneIndex = 0;
            this.quizSession = null;
            this.renderScene();
        }

        nextScene() {
            if (!this.currentTutorial) return;
            if (this.currentSceneIndex < this.currentTutorial.scenes.length - 1) {
                this.currentSceneIndex++;
                this.renderScene();
            } else {
                this.startQuiz();
            }
        }

        prevScene() {
            if (!this.currentTutorial) return;
            if (this.currentSceneIndex > 0) {
                this.currentSceneIndex--;
                this.renderScene();
            }
        }

        goToScene(index) {
            if (!this.currentTutorial) return;
            if (index >= 0 && index < this.currentTutorial.scenes.length) {
                this.currentSceneIndex = index;
                this.renderScene();
            }
        }

        /**
         * Speak voiceover using SaiKoto Audio System
         */
        speakVoiceover(text) {
            if (typeof window !== 'undefined' && window.saiAudio && typeof window.saiAudio.speak === 'function') {
                window.saiAudio.speak(text);
            }
        }

        playSfx(type) {
            if (typeof window !== 'undefined' && window.saiAudio) {
                if (type === 'correct' && typeof window.saiAudio.playCorrectSound === 'function') {
                    window.saiAudio.playCorrectSound();
                } else if (type === 'wrong' && typeof window.saiAudio.playWrongSound === 'function') {
                    window.saiAudio.playWrongSound();
                }
            }
        }

        /**
         * Render Scene UI
         */
        renderScene() {
            if (this.activeVisualizerCleanup) {
                this.activeVisualizerCleanup();
                this.activeVisualizerCleanup = null;
            }

            const tut = this.currentTutorial;
            const scene = tut.scenes[this.currentSceneIndex];
            const totalScenes = tut.scenes.length;

            const modalBody = this.container.querySelector('.theater-content');
            if (!modalBody) return;

            // Audio voiceover trigger
            if (scene.voiceover) {
                this.speakVoiceover(scene.voiceover);
            }

            // Build scene HTML structure
            modalBody.innerHTML = `
                <div class="theater-header">
                    <div class="theater-title-group">
                        <span class="theater-category-badge">${tut.category.toUpperCase()} • ${tut.level}</span>
                        <h2 class="theater-title">${tut.title} <span class="theater-ja">${tut.titleJa}</span></h2>
                    </div>
                    <div class="theater-header-actions">
                        <button class="theater-close-btn" id="theater-close" title="Close (Esc)">✕</button>
                    </div>
                </div>

                <!-- Scene Timeline Bar -->
                <div class="theater-timeline">
                    <div class="scene-steps">
                        ${tut.scenes.map((s, idx) => `
                            <div class="step-pill ${idx === this.currentSceneIndex ? 'active' : (idx < this.currentSceneIndex ? 'passed' : '')}" 
                                 onclick="window.SaiKotoTutorialEngine.goToScene(${idx})">
                                <span class="step-num">${idx + 1}</span>
                                <span class="step-label">${s.title}</span>
                            </div>
                        `).join('')}
                        <div class="step-pill quiz-pill" onclick="window.SaiKotoTutorialEngine.startQuiz()">
                            <span class="step-num">⚡</span>
                            <span class="step-label">Mastery Quiz</span>
                        </div>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" style="width: ${((this.currentSceneIndex + 1) / (totalScenes + 1)) * 100}%"></div>
                    </div>
                </div>

                <!-- Visual Stage -->
                <div class="theater-stage" id="stage-viewport">
                    <div class="visualizer-container" id="visualizer-root"></div>
                </div>

                <!-- Caption & Interactive Checkpoint Bar -->
                <div class="theater-footer">
                    <div class="caption-card">
                        <div class="caption-header">
                            <span class="caption-icon">💡</span>
                            <h3 class="scene-headline">${scene.title}</h3>
                            ${scene.voiceover ? `<button class="audio-listen-btn" onclick="window.SaiKotoTutorialEngine.speakVoiceover('${scene.voiceover.replace(/'/g, "\\'")}')" title="Listen to Japanese pronunciation">🔊 Audio</button>` : ''}
                        </div>
                        <p class="scene-caption-text">${scene.caption}</p>
                    </div>

                    <!-- Interactive Scene Checkpoint -->
                    ${this.renderCheckpointHTML(scene.interactiveCheckpoint)}

                    <!-- Control Bar -->
                    <div class="theater-controls-bar">
                        <div class="controls-left">
                            <button class="ctrl-btn" id="ctrl-prev" ${this.currentSceneIndex === 0 ? 'disabled' : ''} onclick="window.SaiKotoTutorialEngine.prevScene()">⏮ Prev</button>
                            <button class="ctrl-btn ctrl-play" id="ctrl-play" onclick="window.SaiKotoTutorialEngine.togglePlay()">
                                ${this.isPlaying ? '⏸ Pause' : '▶ Play'}
                            </button>
                            <button class="ctrl-btn" id="ctrl-next" onclick="window.SaiKotoTutorialEngine.nextScene()">
                                ${this.currentSceneIndex === totalScenes - 1 ? 'Take Quiz ➔' : 'Next ⏭'}
                            </button>
                            <button class="ctrl-btn" onclick="window.SaiKotoTutorialEngine.restartTutorial()" title="Restart tutorial">🔄</button>
                        </div>
                        <div class="controls-right">
                            <span class="speed-label">Speed:</span>
                            <button class="speed-btn ${this.playbackSpeed === 1.0 ? 'active' : ''}" onclick="window.SaiKotoTutorialEngine.setSpeed(1.0)">1.0x ⚡</button>
                            <button class="speed-btn ${this.playbackSpeed === 0.6 ? 'active' : ''}" onclick="window.SaiKotoTutorialEngine.setSpeed(0.6)">0.6x 🐢</button>
                        </div>
                    </div>
                </div>
            `;

            // Setup close button event
            const closeBtn = document.getElementById('theater-close');
            if (closeBtn) closeBtn.onclick = () => this.closeTheater();

            // Render custom animation visualizer
            const root = document.getElementById('visualizer-root');
            if (root) {
                this.renderVisualizer(scene.animationType, root, scene);
            }

            if (this.isPlaying) {
                this.scheduleNextSceneAutoAdvance();
            }
        }

        renderCheckpointHTML(chk) {
            if (!chk) return '';
            return `
                <div class="checkpoint-box" id="checkpoint-area">
                    <div class="checkpoint-header">
                        <span class="checkpoint-badge">INTERACTIVE CHECKPOINT</span>
                        <span class="checkpoint-prompt">${chk.prompt}</span>
                    </div>
                    <div class="checkpoint-options">
                        ${chk.options.map((opt) => `
                            <button class="chk-option-btn" onclick="window.SaiKotoTutorialEngine.handleCheckpointAnswer('${opt.replace(/'/g, "\\'")}', '${chk.correct.replace(/'/g, "\\'")}', '${chk.hint.replace(/'/g, "\\'")}')">
                                ${opt}
                            </button>
                        `).join('')}
                    </div>
                    <div class="checkpoint-feedback" id="checkpoint-feedback" style="display:none;"></div>
                </div>
            `;
        }

        handleCheckpointAnswer(selected, correct, hint) {
            const fb = document.getElementById('checkpoint-feedback');
            const btns = document.querySelectorAll('.chk-option-btn');
            btns.forEach(b => {
                b.disabled = true;
                if (b.innerText.trim() === correct.trim()) {
                    b.classList.add('correct');
                } else if (b.innerText.trim() === selected.trim()) {
                    b.classList.add('wrong');
                }
            });

            if (fb) {
                fb.style.display = 'block';
                if (selected.trim() === correct.trim()) {
                    this.playSfx('correct');
                    fb.className = 'checkpoint-feedback correct';
                    fb.innerHTML = `<strong>✨ Correct!</strong> Well observed. Proceed whenever you're ready!`;
                } else {
                    this.playSfx('wrong');
                    fb.className = 'checkpoint-feedback wrong';
                    fb.innerHTML = `<strong>⚠️ Not quite:</strong> ${hint} <button class="chk-retry-btn" onclick="window.SaiKotoTutorialEngine.renderScene()">Try Again</button>`;
                }
            }
        }

        updateControlsUI() {
            const playBtn = document.getElementById('ctrl-play');
            if (playBtn) {
                playBtn.innerHTML = this.isPlaying ? '⏸ Pause' : '▶ Play';
            }
            const speedBtns = document.querySelectorAll('.speed-btn');
            speedBtns.forEach(btn => {
                if (btn.innerText.includes('1.0x')) btn.classList.toggle('active', this.playbackSpeed === 1.0);
                if (btn.innerText.includes('0.6x')) btn.classList.toggle('active', this.playbackSpeed === 0.6);
            });
        }

        // =====================================================================
        // CUSTOM ANIMATED VISUALIZERS
        // =====================================================================

        renderVisualizer(type, root, scene) {
            root.innerHTML = '';

            switch (type) {
                case 'sov-flow':
                    this.renderSovVisualizer(root, scene);
                    break;
                case 'wa-spotlight':
                    this.renderWaVisualizer(root, scene);
                    break;
                case 'wo-laser':
                    this.renderWoVisualizer(root, scene);
                    break;
                case 'ni-vs-de-split':
                    this.renderNiDeVisualizer(root, scene);
                    break;
                case 'kore-sore-are-spatial':
                    this.renderSpatialVisualizer(root, scene);
                    break;
                case 'arimasu-vs-imasu-biomes':
                    this.renderBiomesVisualizer(root, scene);
                    break;
                case 'verb-polite-matrix':
                    this.renderVerbMatrixVisualizer(root, scene);
                    break;
                case 'te-form-jukebox':
                    this.renderTeJukeboxVisualizer(root, scene);
                    break;
                case 'hiragana-canvas':
                    this.renderHiraganaCanvas(root, scene);
                    break;
                case 'konbini-counter':
                    this.renderKonbiniVisualizer(root, scene);
                    break;
                default:
                    root.innerHTML = `<div class="generic-visualizer"><div class="badge-tag">${scene.title}</div></div>`;
            }
        }

        /**
         * 1. SOV Flow Visualizer
         */
        renderSovVisualizer(root, scene) {
            root.innerHTML = `
                <div class="sov-stage">
                    <div class="comparison-row">
                        <div class="grammar-track">
                            <span class="track-tag english-tag">English SVO (Verb in Middle)</span>
                            <div class="flow-blocks english-blocks">
                                <div class="word-card card-s">Subject<br><strong>I</strong></div>
                                <div class="word-card card-v action-pulse">Verb<br><strong>eat</strong></div>
                                <div class="word-card card-o">Object<br><strong>ramen</strong></div>
                            </div>
                        </div>

                        <div class="grammar-track japanese-track">
                            <span class="track-tag japanese-tag">Japanese SOV (Verb Locked at End)</span>
                            <div class="flow-blocks japanese-blocks">
                                <div class="word-card card-s slide-in">Subject + は<br><strong>私 は (Watashi wa)</strong></div>
                                <div class="word-card card-o slide-in delay-1">Object + を<br><strong>ラーメン を (Ramen o)</strong></div>
                                <div class="word-card card-v snap-end delay-2">Verb (Anchor)<br><strong>食べます (Tabemasu)</strong></div>
                            </div>
                        </div>
                    </div>
                    <div class="anchor-visual">
                        <span class="anchor-pin">⚓ Final Verb Anchor</span>
                        <p class="anchor-sub">Nothing can push the verb out of the final position!</p>
                    </div>
                </div>
            `;
        }

        /**
         * 2. Wa Spotlight Visualizer
         */
        renderWaVisualizer(root, scene) {
            root.innerHTML = `
                <div class="spotlight-stage">
                    <div class="spotlight-cone"></div>
                    <div class="spotlight-beam"></div>
                    <div class="stage-actors">
                        <div class="actor-card actor-left dimmed">
                            <span class="actor-title">Other Context</span>
                            <span class="actor-ja">日本人です</span>
                        </div>
                        <div class="actor-card actor-center in-spotlight">
                            <div class="spotlight-ring"></div>
                            <span class="spotlight-label">TOPIC IN SPOTLIGHT</span>
                            <span class="actor-ja-large">私 <span class="wa-glow">は</span></span>
                            <span class="actor-en">"As for me..."</span>
                        </div>
                        <div class="actor-card actor-right dimmed">
                            <span class="actor-title">New Information</span>
                            <span class="actor-ja">学生です</span>
                        </div>
                    </div>
                </div>
            `;
        }

        /**
         * 3. Wo Action Laser Visualizer
         */
        renderWoVisualizer(root, scene) {
            root.innerHTML = `
                <div class="laser-stage">
                    <div class="laser-track">
                        <div class="target-noun">
                            <span class="target-badge">Direct Object Target</span>
                            <span class="noun-ja">水 (Mizu / Water)</span>
                            <span class="particle-badge wo-badge">を (O)</span>
                        </div>
                        <div class="laser-beam-container">
                            <div class="laser-beam"></div>
                            <span class="laser-sparkle">⚡ Action Locks Target</span>
                        </div>
                        <div class="action-receiver">
                            <span class="target-badge">Dynamic Verb</span>
                            <span class="verb-ja">飲みます (Nomimasu / Drink)</span>
                        </div>
                    </div>
                </div>
            `;
        }

        /**
         * 4. Ni vs De Visualizer
         */
        renderNiDeVisualizer(root, scene) {
            root.innerHTML = `
                <div class="nide-split-stage">
                    <div class="split-col ni-col">
                        <div class="col-header">
                            <span class="particle-big ni-bg">に (Ni)</span>
                            <span class="col-title">Destination & Pinpoint Existence</span>
                        </div>
                        <div class="col-graphic">
                            <div class="pinpoint-target">
                                <span class="gps-pin bounce-pin">📍</span>
                                <span class="pin-label">東京に 行きます</span>
                            </div>
                            <p class="col-desc">GPS coordinates, arrivals, or static existence (あります/います).</p>
                        </div>
                    </div>

                    <div class="vs-divider">VS</div>

                    <div class="split-col de-col">
                        <div class="col-header">
                            <span class="particle-big de-bg">で (De)</span>
                            <span class="col-title">Action Arena & Tool / Method</span>
                        </div>
                        <div class="col-graphic">
                            <div class="arena-target">
                                <span class="arena-icon pulse-arena">🎪 📚 ☕</span>
                                <span class="arena-label">図書館で 勉強します</span>
                            </div>
                            <p class="col-desc">The physical venue where dynamic actions happen or tools used.</p>
                        </div>
                    </div>
                </div>
            `;
        }

        /**
         * 5. Kore / Sore / Are Spatial Visualizer
         */
        renderSpatialVisualizer(root, scene) {
            root.innerHTML = `
                <div class="spatial-stage">
                    <div class="spatial-plane">
                        <!-- Speaker Zone -->
                        <div class="zone zone-kore">
                            <div class="zone-badge">これ (Kore)</div>
                            <span class="person-icon">👤 Me (Speaker)</span>
                            <div class="item-token token-kore">📱 Phone (This)</div>
                        </div>

                        <!-- Listener Zone -->
                        <div class="zone zone-sore">
                            <div class="zone-badge">それ (Sore)</div>
                            <span class="person-icon">👥 You (Listener)</span>
                            <div class="item-token token-sore">☕ Coffee (That near you)</div>
                        </div>

                        <!-- Distant Zone -->
                        <div class="zone zone-are">
                            <div class="zone-badge">あれ (Are)</div>
                            <span class="distance-marker">🏔️ Far Away From Both</span>
                            <div class="item-token token-are">🗻 Mt. Fuji (That over there)</div>
                        </div>
                    </div>
                </div>
            `;
        }

        /**
         * 6. Arimasu vs Imasu Biomes Visualizer
         */
        renderBiomesVisualizer(root, scene) {
            root.innerHTML = `
                <div class="biomes-stage">
                    <div class="biome-card biome-inanimate">
                        <div class="biome-header">
                            <span class="biome-tag">Inanimate & Stationary</span>
                            <h4 class="biome-verb">あります (Arimasu)</h4>
                        </div>
                        <div class="biome-items">
                            <div class="item-box">📚 本 (Book)</div>
                            <div class="item-box">🚗 車 (Car)</div>
                            <div class="item-box">🌸 桜 (Tree/Plant)</div>
                            <div class="item-box">💻 パソコン (PC)</div>
                        </div>
                        <span class="biome-footer">No autonomous volition or independent breath</span>
                    </div>

                    <div class="biome-card biome-animate">
                        <div class="biome-header">
                            <span class="biome-tag">Living & Autonomous</span>
                            <h4 class="biome-verb animate-pulse">います (Imasu)</h4>
                        </div>
                        <div class="biome-items">
                            <div class="item-box living-pulse">🐱 猫 (Cat)</div>
                            <div class="item-box living-pulse">🐶 犬 (Dog)</div>
                            <div class="item-box living-pulse">👨‍🏫 先生 (Teacher)</div>
                            <div class="item-box living-pulse">🐠 魚 (Swimming Fish)</div>
                        </div>
                        <span class="biome-footer">Living beings capable of voluntary movement</span>
                    </div>
                </div>
            `;
        }

        /**
         * 7. Verb Polite Forms 2x2 Matrix
         */
        renderVerbMatrixVisualizer(root, scene) {
            root.innerHTML = `
                <div class="matrix-stage">
                    <div class="matrix-grid">
                        <div class="matrix-cell cell-present-aff">
                            <span class="matrix-tag">Present Affirmative (+)</span>
                            <span class="matrix-suffix">〜ます</span>
                            <span class="matrix-example">食べます (Eat / Will eat)</span>
                        </div>
                        <div class="matrix-cell cell-present-neg">
                            <span class="matrix-tag">Present Negative (-)</span>
                            <span class="matrix-suffix">〜ません</span>
                            <span class="matrix-example">食べません (Do not eat)</span>
                        </div>
                        <div class="matrix-cell cell-past-aff">
                            <span class="matrix-tag">Past Affirmative (+)</span>
                            <span class="matrix-suffix">〜ました</span>
                            <span class="matrix-example">食べました (Ate)</span>
                        </div>
                        <div class="matrix-cell cell-past-neg">
                            <span class="matrix-tag">Past Negative (-)</span>
                            <span class="matrix-suffix">〜ませんでした</span>
                            <span class="matrix-example">食べませんでした (Did not eat)</span>
                        </div>
                    </div>
                </div>
            `;
        }

        /**
         * 8. Te-Form Jukebox Visualizer
         */
        renderTeJukeboxVisualizer(root, scene) {
            root.innerHTML = `
                <div class="te-jukebox-stage">
                    <div class="jukebox-tabs">
                        <button class="juke-tab active" onclick="window.SaiKotoTutorialEngine.switchTeGroup(1)">Group 1 (Sound Shifts)</button>
                        <button class="juke-tab" onclick="window.SaiKotoTutorialEngine.switchTeGroup(2)">Group 2 (Ichidan)</button>
                        <button class="juke-tab" onclick="window.SaiKotoTutorialEngine.switchTeGroup(3)">Group 3 (Irregular)</button>
                    </div>
                    <div class="jukebox-display" id="jukebox-content">
                        <!-- Group 1 default -->
                        <div class="te-shifts-list">
                            <div class="shift-item">
                                <span class="stem-sound">い・ち・り</span>
                                <span class="arrow-symbol">➔</span>
                                <span class="te-result">〜って</span>
                                <span class="shift-eg">買います ➔ <strong>買って</strong></span>
                            </div>
                            <div class="shift-item">
                                <span class="stem-sound">み・び・に</span>
                                <span class="arrow-symbol">➔</span>
                                <span class="te-result">〜んで</span>
                                <span class="shift-eg">飲みます ➔ <strong>飲んで</strong></span>
                            </div>
                            <div class="shift-item">
                                <span class="stem-sound">き</span>
                                <span class="arrow-symbol">➔</span>
                                <span class="te-result">〜いて</span>
                                <span class="shift-eg">書きます ➔ <strong>書いて</strong></span>
                            </div>
                            <div class="shift-item exception-item">
                                <span class="stem-sound">行きます (Special Exception)</span>
                                <span class="arrow-symbol">➔</span>
                                <span class="te-result">〜行って</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        switchTeGroup(group) {
            const tabs = document.querySelectorAll('.juke-tab');
            tabs.forEach((t, i) => t.classList.toggle('active', i === group - 1));
            const disp = document.getElementById('jukebox-content');
            if (!disp) return;

            if (group === 1) {
                disp.innerHTML = `
                    <div class="te-shifts-list">
                        <div class="shift-item"><span class="stem-sound">い・ち・り</span><span class="arrow-symbol">➔</span><span class="te-result">〜って</span><span class="shift-eg">買います ➔ <strong>買って</strong></span></div>
                        <div class="shift-item"><span class="stem-sound">み・び・に</span><span class="arrow-symbol">➔</span><span class="te-result">〜んで</span><span class="shift-eg">飲みます ➔ <strong>飲んで</strong></span></div>
                        <div class="shift-item"><span class="stem-sound">き</span><span class="arrow-symbol">➔</span><span class="te-result">〜いて</span><span class="shift-eg">書きます ➔ <strong>書いて</strong></span></div>
                        <div class="shift-item exception-item"><span class="stem-sound">行きます (Special)</span><span class="arrow-symbol">➔</span><span class="te-result">〜行って</span></div>
                    </div>
                `;
            } else if (group === 2) {
                disp.innerHTML = `
                    <div class="te-shifts-list">
                        <div class="shift-rule">Drop ます and simply add て:</div>
                        <div class="shift-item"><span class="stem-sound">食べます</span><span class="arrow-symbol">➔</span><span class="te-result">食べて</span></div>
                        <div class="shift-item"><span class="stem-sound">見ます</span><span class="arrow-symbol">➔</span><span class="te-result">見て</span></div>
                        <div class="shift-item"><span class="stem-sound">起きます</span><span class="arrow-symbol">➔</span><span class="te-result">起きて</span></div>
                    </div>
                `;
            } else {
                disp.innerHTML = `
                    <div class="te-shifts-list">
                        <div class="shift-rule">Only 2 Irregular verbs in Japanese:</div>
                        <div class="shift-item"><span class="stem-sound">します (do)</span><span class="arrow-symbol">➔</span><span class="te-result">して</span></div>
                        <div class="shift-item"><span class="stem-sound">来ます (come)</span><span class="arrow-symbol">➔</span><span class="te-result">きて (k编te)</span></div>
                    </div>
                `;
            }
        }

        /**
         * 9. Hiragana Stroke Canvas Visualizer
         */
        renderHiraganaCanvas(root, scene) {
            const char = scene.currentChar || 'あ';
            root.innerHTML = `
                <div class="hira-stroke-stage">
                    <div class="hira-viewer">
                        <svg class="hira-svg" viewBox="0 0 200 200">
                            <!-- Guideline cross lines -->
                            <line x1="100" y1="0" x2="100" y2="200" stroke="rgba(255,255,255,0.1)" stroke-dasharray="4,4"/>
                            <line x1="0" y1="100" x2="200" y2="100" stroke="rgba(255,255,255,0.1)" stroke-dasharray="4,4"/>
                            
                            ${char === 'あ' ? `
                                <!-- Stroke 1: Horizontal line -->
                                <path id="stroke-1" class="brush-path animate-stroke-1" d="M 40,65 Q 100,58 155,62" />
                                <text x="35" y="55" fill="#e50914" font-size="14" font-weight="bold">①</text>
                                
                                <!-- Stroke 2: Downward vertical curve -->
                                <path id="stroke-2" class="brush-path animate-stroke-2" d="M 100,30 Q 98,110 82,175" />
                                <text x="105" y="30" fill="#e50914" font-size="14" font-weight="bold">②</text>
                                
                                <!-- Stroke 3: Sweeping loop -->
                                <path id="stroke-3" class="brush-path animate-stroke-3" d="M 130,90 C 70,80 40,140 100,165 C 160,185 175,120 135,110 C 110,105 80,130 85,160" />
                                <text x="140" y="85" fill="#e50914" font-size="14" font-weight="bold">③</text>
                            ` : `
                                <!-- Stroke 1: Left downward flick -->
                                <path id="stroke-1" class="brush-path animate-stroke-1" d="M 65,55 Q 50,110 65,150 Q 75,165 85,150" />
                                <text x="50" y="50" fill="#e50914" font-size="14" font-weight="bold">①</text>
                                
                                <!-- Stroke 2: Right parallel stroke -->
                                <path id="stroke-2" class="brush-path animate-stroke-2" d="M 135,75 Q 145,110 135,140" />
                                <text x="145" y="70" fill="#e50914" font-size="14" font-weight="bold">②</text>
                            `}
                        </svg>
                        <div class="hira-info">
                            <span class="hira-target-char">${char}</span>
                            <span class="hira-target-reading">${char === 'あ' ? 'Sound: "a" • 3 Strokes' : 'Sound: "i" • 2 Strokes'}</span>
                            <button class="replay-brush-btn" onclick="window.SaiKotoTutorialEngine.replayStrokeAnimation()">🖌 Replay Strokes</button>
                        </div>
                    </div>
                </div>
            `;
        }

        replayStrokeAnimation() {
            const paths = document.querySelectorAll('.brush-path');
            paths.forEach(p => {
                p.style.animation = 'none';
                p.offsetHeight; // trigger reflow
                p.style.animation = '';
            });
        }

        /**
         * 10. Convenience Store Visualizer
         */
        renderKonbiniVisualizer(root, scene) {
            root.innerHTML = `
                <div class="konbini-stage">
                    <div class="konbini-counter-area">
                        <div class="cashier-avatar">
                            <span class="avatar-face">🧑‍💼</span>
                            <span class="avatar-tag">店員 (Cashier)</span>
                        </div>
                        <div class="speech-bubble-clerk">
                            <span class="bubble-jp">${scene.voiceover || 'いらっしゃいませ！'}</span>
                            <span class="bubble-en">"Welcome! May I help you?"</span>
                        </div>
                    </div>

                    <div class="konbini-counter-shelf">
                        <div class="register-terminal">
                            <span class="reg-screen">¥ 540</span>
                            <span class="reg-label">POS Register</span>
                        </div>
                        <div class="hot-food-case">
                            <span class="case-label">🔥 ホットスナック (Hot Case)</span>
                            <div class="case-items">
                                <span class="hot-item">🍗 からあげ (Karaage)</span>
                                <span class="hot-item">🥟 肉まん (Nikuman)</span>
                            </div>
                        </div>
                        <div class="microwave-box">
                            <span class="micro-icon">⚡ 電子レンジ</span>
                            <span class="micro-sub">Bento Warmer</span>
                        </div>
                    </div>
                </div>
            `;
        }

        // =====================================================================
        // ADAPTIVE MASTERY QUIZ INTEGRATION
        // =====================================================================

        startQuiz() {
            this.pause();
            const qg = (typeof window !== 'undefined' && window.SaiKotoQuestionGenerator)
                ? window.SaiKotoQuestionGenerator
                : (typeof require !== 'undefined' ? require('./question_generator.js') : null);

            if (!qg) {
                console.error("SaiKotoQuestionGenerator not available!");
                return;
            }

            const tutId = this.currentTutorial.id;
            this.quizSession = qg.createQuizSession({
                tutorialId: tutId,
                target: tutId,
                questionCount: 4,
                seed: Date.now()
            });

            this.currentQuizIndex = 0;
            this.quizScore = 0;
            this.userAnswers = [];

            this.renderQuizQuestion();
        }

        renderQuizQuestion() {
            const session = this.quizSession;
            const q = session.questions[this.currentQuizIndex];
            const total = session.total;

            const modalBody = this.container.querySelector('.theater-content');
            if (!modalBody) return;

            modalBody.innerHTML = `
                <div class="theater-header">
                    <div class="theater-title-group">
                        <span class="theater-category-badge">MASTERY CHECK • QUESTION ${this.currentQuizIndex + 1} OF ${total}</span>
                        <h2 class="theater-title">${this.currentTutorial.title}</h2>
                    </div>
                    <div class="theater-header-actions">
                        <button class="theater-close-btn" id="theater-close">✕</button>
                    </div>
                </div>

                <!-- Quiz Progress -->
                <div class="theater-timeline">
                    <div class="progress-track">
                        <div class="progress-fill quiz-fill" style="width: ${((this.currentQuizIndex) / total) * 100}%"></div>
                    </div>
                </div>

                <!-- Quiz Stage -->
                <div class="quiz-stage">
                    <div class="quiz-card">
                        <div class="quiz-header">
                            <span class="quiz-badge">Adaptive Random Question #${this.currentQuizIndex + 1}</span>
                            <span class="quiz-skill">${q.skill.toUpperCase()} • Diff ${q.difficulty}/5</span>
                        </div>
                        <div class="quiz-prompt">${q.prompt}</div>

                        <div class="quiz-options-grid">
                            ${q.options.map((opt, i) => `
                                <button class="quiz-opt-btn" onclick="window.SaiKotoTutorialEngine.submitQuizAnswer('${opt.replace(/'/g, "\\'")}', this)">
                                    <span class="opt-letter">${String.fromCharCode(65 + i)}</span>
                                    <span class="opt-text">${opt}</span>
                                </button>
                            `).join('')}
                        </div>

                        <!-- Feedback Box (Hidden until answer) -->
                        <div class="quiz-feedback-box" id="quiz-feedback" style="display:none;"></div>
                    </div>
                </div>
            `;

            const closeBtn = document.getElementById('theater-close');
            if (closeBtn) closeBtn.onclick = () => this.closeTheater();
        }

        submitQuizAnswer(selectedAnswer, buttonEl) {
            const session = this.quizSession;
            const q = session.questions[this.currentQuizIndex];
            const isCorrect = (selectedAnswer.trim() === q.answer.trim());

            if (isCorrect) {
                this.quizScore++;
                this.playSfx('correct');
            } else {
                this.playSfx('wrong');
            }

            this.userAnswers.push({
                question: q,
                selected: selectedAnswer,
                isCorrect: isCorrect
            });

            // Disable all option buttons
            const btns = document.querySelectorAll('.quiz-opt-btn');
            btns.forEach(b => {
                b.disabled = true;
                const txt = b.querySelector('.opt-text')?.innerText.trim();
                if (txt === q.answer.trim()) {
                    b.classList.add('correct');
                } else if (txt === selectedAnswer.trim()) {
                    b.classList.add('wrong');
                }
            });

            // Show deep pedagogical contrast feedback
            const fb = document.getElementById('quiz-feedback');
            if (fb) {
                fb.style.display = 'block';
                fb.className = `quiz-feedback-box ${isCorrect ? 'fb-correct' : 'fb-wrong'}`;
                fb.innerHTML = `
                    <div class="fb-header">
                        <span class="fb-status-icon">${isCorrect ? '✅' : '❌'}</span>
                        <h4 class="fb-title">${isCorrect ? 'Brilliant! You mastered this pattern.' : 'Mistake Identified (Learning Moment)'}</h4>
                    </div>

                    ${!isCorrect ? `
                        <div class="contrast-panel">
                            <div class="contrast-item your-ans">
                                <span class="c-label">Your Choice:</span>
                                <span class="c-val">${selectedAnswer}</span>
                            </div>
                            <div class="contrast-arrow">➔</div>
                            <div class="contrast-item correct-ans">
                                <span class="c-label">Correct Japanese:</span>
                                <span class="c-val">${q.displayAnswer || q.answer}</span>
                            </div>
                        </div>
                    ` : ''}

                    <p class="fb-explanation">${q.explanation}</p>

                    <div class="fb-actions">
                        ${!isCorrect ? `
                            <button class="retry-instance-btn" onclick="window.SaiKotoTutorialEngine.retryWithNewVariant()">
                                🎲 Try New Variant (Anti-Memorization)
                            </button>
                        ` : ''}
                        <button class="continue-quiz-btn" onclick="window.SaiKotoTutorialEngine.advanceQuiz()">
                            ${this.currentQuizIndex < session.total - 1 ? 'Next Question ➔' : 'Complete Tutorial 🏆'}
                        </button>
                    </div>
                `;
            }
        }

        retryWithNewVariant() {
            // Anti-memorization: Generates a new variant of the current concept
            const qg = window.SaiKotoQuestionGenerator;
            if (!qg) return;

            const tutId = this.currentTutorial.id;
            const newQ = qg.generateQuestion({
                target: tutId,
                difficulty: 2,
                learnerSeed: Date.now() + Math.random()
            });

            // Replace current question with fresh variant
            this.quizSession.questions[this.currentQuizIndex] = newQ;
            this.userAnswers.pop(); // Remove previous failed attempt
            this.renderQuizQuestion();
        }

        advanceQuiz() {
            if (this.currentQuizIndex < this.quizSession.total - 1) {
                this.currentQuizIndex++;
                this.renderQuizQuestion();
            } else {
                this.showQuizSummary();
            }
        }

        showQuizSummary() {
            const tut = this.currentTutorial;
            const total = this.quizSession.total;
            const score = this.quizScore;
            const percent = Math.round((score / total) * 100);
            const passed = percent >= 75;

            // Save completion & XP
            this.saveCompletedTutorial(tut.id, score);
            if (passed && typeof window !== 'undefined' && window.saiKotoAuth && typeof window.saiKotoAuth.addXP === 'function') {
                window.saiKotoAuth.addXP(25);
            }

            const modalBody = this.container.querySelector('.theater-content');
            if (!modalBody) return;

            modalBody.innerHTML = `
                <div class="theater-header">
                    <div class="theater-title-group">
                        <span class="theater-category-badge">TUTORIAL COMPLETE</span>
                        <h2 class="theater-title">${tut.title}</h2>
                    </div>
                    <div class="theater-header-actions">
                        <button class="theater-close-btn" id="theater-close">✕</button>
                    </div>
                </div>

                <div class="summary-stage">
                    <div class="summary-card">
                        <div class="summary-badge-circle ${passed ? 'passed' : 'review'}">
                            ${passed ? '🏆' : '📖'}
                        </div>
                        <h2 class="summary-heading">${passed ? 'Mastery Achieved!' : 'Good Effort! Review & Try Again'}</h2>
                        <p class="summary-sub">${passed ? 'You successfully demonstrated active comprehension and usage.' : 'Repetition cements beginner grammar. Review the animation and try a new question set.'}</p>

                        <div class="score-pill-row">
                            <div class="score-pill">
                                <span class="score-label">Score</span>
                                <span class="score-val">${score} / ${total} (${percent}%)</span>
                            </div>
                            <div class="score-pill">
                                <span class="score-label">XP Earned</span>
                                <span class="score-val">+${passed ? 25 : 5} XP</span>
                            </div>
                            <div class="score-pill">
                                <span class="score-label">Status</span>
                                <span class="score-val">${passed ? 'Mastered ⭐' : 'In Progress'}</span>
                            </div>
                        </div>

                        <div class="summary-actions">
                            <button class="sum-btn sum-retry" onclick="window.SaiKotoTutorialEngine.startQuiz()">
                                🔄 Practice More Dynamic Questions
                            </button>
                            <button class="sum-btn sum-replay" onclick="window.SaiKotoTutorialEngine.restartTutorial()">
                                🎬 Replay Animation
                            </button>
                            <button class="sum-btn sum-exit" onclick="window.SaiKotoTutorialEngine.closeTheater()">
                                ✕ Exit Theater
                            </button>
                        </div>
                    </div>
                </div>
            `;

            const closeBtn = document.getElementById('theater-close');
            if (closeBtn) closeBtn.onclick = () => this.closeTheater();
        }
    }

    return new TutorialEngine();
});
