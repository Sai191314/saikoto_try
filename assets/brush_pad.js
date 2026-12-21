/**
 * SaiKoto Universal Handwriting Brush Pad Engine
 * ---------------------------------------------------------------------
 * A production-grade, responsive Japanese handwriting practice canvas.
 * Works seamlessly across desktop (mouse/trackpad), mobile (finger),
 * tablets, and stylus devices using unified Pointer Events.
 * 
 * Supports dynamic characters (Hiragana, Katakana, N5/N4 Kanji, custom),
 * stroke preservation across resize, high-DPI scaling, smooth calligraphy
 * rendering, undo/redo, guideline grid, watermark reference, and
 * full integration with SaiHandwritingRecognizer.
 */

(function (root, factory) {
    if (typeof define === 'function' && define.amd) {
        define(['./handwriting_recognizer'], factory);
    } else if (typeof module === 'object' && module.exports) {
        module.exports = factory(require('./handwriting_recognizer'));
    } else {
        root.SaiBrushPad = factory(root.SaiHandwritingRecognizer);
    }
}(typeof self !== 'undefined' ? self : this, function (RecognizerModule) {
    'use strict';

    const Recognizer = RecognizerModule ? RecognizerModule.recognizer : (window.SaiHandwritingRecognizer && window.SaiHandwritingRecognizer.recognizer);

    class BrushPad {
        /**
         * @param {Object} options
         * @param {HTMLElement|string} options.container - DOM container element or selector
         * @param {string} [options.character='あ'] - Initial character to practice
         * @param {Object} [options.metadata] - Optional metadata (strokes, level, meaning, etc.)
         * @param {string} [options.strokeColor='#e5b95a'] - Brush color (Imperial Gold default)
         * @param {number} [options.baseLineWidth=8] - Base stroke thickness in CSS px
         * @param {boolean} [options.showGrid=true] - Initial guideline grid visibility
         * @param {number} [options.referenceOpacity=0.22] - Initial watermark reference opacity
         * @param {Function} [options.onCheck] - Callback when user submits for evaluation
         * @param {Function} [options.onSuccess] - Callback when character passes recognition
         * @param {Function} [options.onChange] - Callback when strokes change (draw, undo, clear)
         */
        constructor(options = {}) {
            this.options = Object.assign({
                character: 'あ',
                metadata: {},
                strokeColor: '#e5b95a',
                strokeCap: 'round',
                strokeJoin: 'round',
                baseLineWidth: 7.5,
                showGrid: true,
                referenceOpacity: 0.22,
                enablePressure: true,
                onCheck: null,
                onSuccess: null,
                onChange: null
            }, options);

            this.container = typeof options.container === 'string'
                ? document.querySelector(options.container)
                : options.container;

            if (!this.container) {
                console.error('[SaiBrushPad] Target container not found:', options.container);
                return;
            }

            this.expectedCharacter = this.options.character;
            this.metadata = this.options.metadata || {};

            // Stroke buffers
            // Each stroke is an array of points: [{ x, y, t, p }] in canvas-space CSS pixels
            this.strokes = [];
            this.redoStack = [];
            this.currentStroke = null;
            this.isDrawing = false;
            this.activePointerId = null;

            // Display states
            this.referenceOpacities = [0.22, 0.45, 0.0, 0.10];
            this.refOpacityIdx = 0;
            this.gridVisible = this.options.showGrid;

            // DPI scale factor
            this.dpr = window.devicePixelRatio || 1;
            this.canvasWidth = 320;
            this.canvasHeight = 320;

            // DOM elements
            this.dom = {};

            this._initDOM();
            this._bindEvents();
            this.resize();
            this.updateCharacterInfo();
        }

        /* ── DOM INITIALIZATION ───────────────────────────────────────────── */

        _initDOM() {
            this.container.innerHTML = `
                <div class="sai-brush-pad" role="region" aria-label="Japanese Handwriting Canvas">
                    <!-- CANVAS STAGE -->
                    <div class="sai-brush-stage" id="saiStage">
                        <!-- TOP OVERLAY BADGES -->
                        <div class="sai-brush-header-bar">
                            <div class="sai-brush-char-badge" id="saiBadgeChar">
                                <span>🎯</span> <strong id="saiBadgeLabel">${this.expectedCharacter}</strong>
                            </div>
                            <div class="sai-brush-stroke-count-pill" id="saiStrokePill">
                                0 strokes
                            </div>
                        </div>

                        <!-- WATERMARK REFERENCE -->
                        <div class="sai-brush-watermark" id="saiWatermark" style="opacity: ${this.options.referenceOpacity}">
                            ${this.expectedCharacter}
                        </div>

                        <!-- 4-QUADRANT GUIDELINE GRID -->
                        <div class="sai-brush-grid" id="saiGrid" style="display: ${this.gridVisible ? 'block' : 'none'};">
                            <div class="sai-brush-grid-diag"></div>
                        </div>

                        <!-- INTERACTIVE DRAWING CANVAS -->
                        <canvas class="sai-brush-canvas" id="saiCanvas" aria-label="Write ${this.expectedCharacter} here with finger, stylus, or mouse"></canvas>
                    </div>

                    <!-- CONTROLS & TOOLBAR -->
                    <div class="sai-brush-toolbar">
                        <div class="sai-brush-btn-group">
                            <button type="button" class="sai-brush-btn" id="btnUndo" title="Undo last stroke" aria-label="Undo stroke" disabled>
                                ↶ Undo
                            </button>
                            <button type="button" class="sai-brush-btn" id="btnRedo" title="Redo stroke" aria-label="Redo stroke" disabled>
                                ↷ Redo
                            </button>
                            <button type="button" class="sai-brush-btn" id="btnClear" title="Clear canvas" aria-label="Clear drawing pad">
                                🗑️ Clear
                            </button>
                        </div>

                        <div class="sai-brush-btn-group">
                            <button type="button" class="sai-brush-btn" id="btnRefToggle" title="Toggle reference character opacity" aria-label="Reference opacity">
                                👁️ Trace
                            </button>
                            <button type="button" class="sai-brush-btn" id="btnGridToggle" title="Toggle guideline grid" aria-label="Toggle grid" class="${this.gridVisible ? 'active' : ''}">
                                ⊞ Grid
                            </button>
                            <button type="button" class="sai-brush-btn sai-brush-btn-primary" id="btnCheck" title="Analyze handwriting" aria-label="Check handwriting">
                                ✓ Check
                            </button>
                        </div>
                    </div>

                    <!-- FEEDBACK CARD AREA -->
                    <div class="sai-brush-feedback-wrap" id="saiFeedbackWrap" style="display: none;"></div>
                </div>
            `;

            this.dom.stage = this.container.querySelector('#saiStage');
            this.dom.canvas = this.container.querySelector('#saiCanvas');
            this.dom.watermark = this.container.querySelector('#saiWatermark');
            this.dom.grid = this.container.querySelector('#saiGrid');
            this.dom.badgeLabel = this.container.querySelector('#saiBadgeLabel');
            this.dom.strokePill = this.container.querySelector('#saiStrokePill');
            this.dom.btnUndo = this.container.querySelector('#btnUndo');
            this.dom.btnRedo = this.container.querySelector('#btnRedo');
            this.dom.btnClear = this.container.querySelector('#btnClear');
            this.dom.btnRefToggle = this.container.querySelector('#btnRefToggle');
            this.dom.btnGridToggle = this.container.querySelector('#btnGridToggle');
            this.dom.btnCheck = this.container.querySelector('#btnCheck');
            this.dom.feedbackWrap = this.container.querySelector('#saiFeedbackWrap');

            this.ctx = this.dom.canvas.getContext('2d');
        }

        /* ── EVENT BINDINGS ───────────────────────────────────────────────── */

        _bindEvents() {
            const canvas = this.dom.canvas;

            // UNIFIED POINTER EVENTS (Desktop mouse, laptop trackpad, mobile finger, tablet stylus)
            canvas.addEventListener('pointerdown', this._onPointerDown.bind(this));
            canvas.addEventListener('pointermove', this._onPointerMove.bind(this));
            canvas.addEventListener('pointerup', this._onPointerUp.bind(this));
            canvas.addEventListener('pointercancel', this._onPointerCancel.bind(this));

            // Prevent default context menu on right click / long press
            canvas.addEventListener('contextmenu', (e) => e.preventDefault());

            // Toolbar buttons
            this.dom.btnClear.addEventListener('click', () => this.clear());
            this.dom.btnUndo.addEventListener('click', () => this.undo());
            this.dom.btnRedo.addEventListener('click', () => this.redo());
            this.dom.btnCheck.addEventListener('click', () => this.check());

            this.dom.btnRefToggle.addEventListener('click', () => {
                this.refOpacityIdx = (this.refOpacityIdx + 1) % this.referenceOpacities.length;
                const nextOp = this.referenceOpacities[this.refOpacityIdx];
                this.dom.watermark.style.opacity = nextOp;
                if (nextOp === 0) {
                    this.dom.btnRefToggle.classList.remove('active');
                } else {
                    this.dom.btnRefToggle.classList.add('active');
                }
            });

            this.dom.btnGridToggle.addEventListener('click', () => {
                this.gridVisible = !this.gridVisible;
                this.dom.grid.style.display = this.gridVisible ? 'block' : 'none';
                this.dom.btnGridToggle.classList.toggle('active', this.gridVisible);
            });

            // Auto-resize on window resize & orientation change
            this._resizeHandler = this._debounce(() => this.resize(), 100);
            window.addEventListener('resize', this._resizeHandler);
            window.addEventListener('orientationchange', this._resizeHandler);

            // ResizeObserver if available
            if (typeof ResizeObserver !== 'undefined') {
                this._ro = new ResizeObserver(() => this.resize());
                this._ro.observe(this.dom.stage);
            }
        }

        /* ── POINTER DRAWING LOGIC ────────────────────────────────────────── */

        _getPointerPos(e) {
            const rect = this.dom.canvas.getBoundingClientRect();
            return {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
                t: Date.now(),
                pressure: (e.pressure && e.pressure > 0) ? e.pressure : 0.5
            };
        }

        _onPointerDown(e) {
            // Only primary pointer if multi-touch
            if (!e.isPrimary) return;
            e.preventDefault();

            this.isDrawing = true;
            this.activePointerId = e.pointerId;
            try {
                this.dom.canvas.setPointerCapture(e.pointerId);
            } catch (err) {
                // Ignore if not supported
            }

            this.dom.stage.classList.add('active');

            const pt = this._getPointerPos(e);
            this.currentStroke = [pt];
            this.redoStack = []; // Clear redo on new stroke

            // Render starting dot
            this.ctx.save();
            this.ctx.fillStyle = this.options.strokeColor;
            this.ctx.beginPath();
            this.ctx.arc(pt.x, pt.y, this.options.baseLineWidth / 2, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }

        _onPointerMove(e) {
            if (!this.isDrawing || !this.currentStroke) return;
            e.preventDefault();

            const pt = this._getPointerPos(e);
            const prevPt = this.currentStroke[this.currentStroke.length - 1];

            // Filter micro-movements to keep performance crisp
            const dx = pt.x - prevPt.x;
            const dy = pt.y - prevPt.y;
            if (dx * dx + dy * dy < 2) return;

            this.currentStroke.push(pt);

            // Draw smooth quadratic curve segment
            const pts = this.currentStroke;
            const len = pts.length;
            if (len >= 3) {
                const p0 = pts[len - 3];
                const p1 = pts[len - 2];
                const p2 = pts[len - 1];

                const mid1 = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 };
                const mid2 = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };

                this._renderStrokeSegment(mid1, p1, mid2, p1.pressure);
            } else if (len === 2) {
                const p0 = pts[0];
                const p1 = pts[1];
                this._renderLine(p0, p1, p1.pressure);
            }
        }

        _onPointerUp(e) {
            if (!this.isDrawing) return;
            e.preventDefault();

            this.isDrawing = false;
            this.dom.stage.classList.remove('active');

            if (this.currentStroke && this.currentStroke.length > 0) {
                this.strokes.push(this.currentStroke);
                this.currentStroke = null;
            }

            try {
                if (this.activePointerId !== null) {
                    this.dom.canvas.releasePointerCapture(this.activePointerId);
                }
            } catch (err) {}
            this.activePointerId = null;

            this._updateToolbarState();
            if (this.options.onChange) this.options.onChange(this.strokes);
        }

        _onPointerCancel(e) {
            this._onPointerUp(e);
        }

        /* ── CANVAS RENDERING ─────────────────────────────────────────────── */

        _renderLine(p0, p1, pressure) {
            const ctx = this.ctx;
            ctx.save();
            ctx.strokeStyle = this.options.strokeColor;
            ctx.lineCap = this.options.strokeCap;
            ctx.lineJoin = this.options.strokeJoin;
            ctx.lineWidth = this._getDynamicWidth(pressure);

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
            ctx.restore();
        }

        _renderStrokeSegment(start, control, end, pressure) {
            const ctx = this.ctx;
            ctx.save();
            ctx.strokeStyle = this.options.strokeColor;
            ctx.lineCap = this.options.strokeCap;
            ctx.lineJoin = this.options.strokeJoin;
            ctx.lineWidth = this._getDynamicWidth(pressure);

            ctx.beginPath();
            ctx.moveTo(start.x, start.y);
            ctx.quadraticCurveTo(control.x, control.y, end.x, end.y);
            ctx.stroke();
            ctx.restore();
        }

        _getDynamicWidth(pressure) {
            if (!this.options.enablePressure) return this.options.baseLineWidth;
            // Map pressure 0..1 to subtle variation [0.75, 1.25] of base width
            const factor = 0.75 + (pressure || 0.5) * 0.5;
            return this.options.baseLineWidth * factor;
        }

        /**
         * Re-renders all strokes from historical buffer.
         * Used on resize, undo, redo, and state restoration.
         */
        redraw() {
            this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

            this.strokes.forEach(stroke => {
                if (!stroke || stroke.length === 0) return;
                if (stroke.length === 1) {
                    this.ctx.save();
                    this.ctx.fillStyle = this.options.strokeColor;
                    this.ctx.beginPath();
                    this.ctx.arc(stroke[0].x, stroke[0].y, this.options.baseLineWidth / 2, 0, Math.PI * 2);
                    this.ctx.fill();
                    this.ctx.restore();
                    return;
                }

                // Render full curve
                this.ctx.save();
                this.ctx.strokeStyle = this.options.strokeColor;
                this.ctx.lineCap = this.options.strokeCap;
                this.ctx.lineJoin = this.options.strokeJoin;
                this.ctx.lineWidth = this.options.baseLineWidth;

                this.ctx.beginPath();
                this.ctx.moveTo(stroke[0].x, stroke[0].y);

                for (let i = 1; i < stroke.length - 1; i++) {
                    const midX = (stroke[i].x + stroke[i + 1].x) / 2;
                    const midY = (stroke[i].y + stroke[i + 1].y) / 2;
                    this.ctx.quadraticCurveTo(stroke[i].x, stroke[i].y, midX, midY);
                }

                const last = stroke[stroke.length - 1];
                this.ctx.lineTo(last.x, last.y);
                this.ctx.stroke();
                this.ctx.restore();
            });

            this._updateToolbarState();
        }

        /**
         * Responsive resize handler preserving strokes across viewport changes.
         */
        resize() {
            const rect = this.dom.stage.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;

            const oldW = this.canvasWidth;
            const oldH = this.canvasHeight;

            this.dpr = window.devicePixelRatio || 1;
            const newW = rect.width;
            const newH = rect.height;

            this.canvasWidth = newW;
            this.canvasHeight = newH;

            // Set physical canvas pixel resolution (Crisp on Retina / High-DPI screens)
            this.dom.canvas.width = Math.round(newW * this.dpr);
            this.dom.canvas.height = Math.round(newH * this.dpr);

            // Scale context to match logical CSS coordinates
            this.ctx.resetTransform();
            this.ctx.scale(this.dpr, this.dpr);

            // Scale existing stroke coordinates proportionally if canvas dimension changed
            if (oldW > 0 && oldH > 0 && (oldW !== newW || oldH !== newH) && this.strokes.length > 0) {
                const scaleX = newW / oldW;
                const scaleY = newH / oldH;
                this.strokes = this.strokes.map(stroke => {
                    return stroke.map(pt => ({
                        x: pt.x * scaleX,
                        y: pt.y * scaleY,
                        t: pt.t,
                        pressure: pt.pressure
                    }));
                });
            }

            this.redraw();
        }

        /* ── ACTIONS (UNDO / REDO / CLEAR / CHECK) ─────────────────────────── */

        undo() {
            if (this.strokes.length === 0) return;
            const popped = this.strokes.pop();
            this.redoStack.push(popped);
            this.redraw();
            this.hideFeedback();
            if (this.options.onChange) this.options.onChange(this.strokes);
        }

        redo() {
            if (this.redoStack.length === 0) return;
            const restored = this.redoStack.pop();
            this.strokes.push(restored);
            this.redraw();
            if (this.options.onChange) this.options.onChange(this.strokes);
        }

        clear() {
            if (this.strokes.length === 0) return;
            this.strokes = [];
            this.redoStack = [];
            this.redraw();
            this.hideFeedback();
            if (this.options.onChange) this.options.onChange(this.strokes);
        }

        _updateToolbarState() {
            const count = this.strokes.length;
            this.dom.btnUndo.disabled = count === 0;
            this.dom.btnRedo.disabled = this.redoStack.length === 0;
            this.dom.btnClear.disabled = count === 0;

            const exp = (this.metadata && this.metadata.strokes) ||
                (RecognizerModule && RecognizerModule.getExpectedStrokeCount ? RecognizerModule.getExpectedStrokeCount(this.expectedCharacter) : 0);

            if (exp > 0) {
                this.dom.strokePill.textContent = `${count} / ${exp} strokes`;
            } else {
                this.dom.strokePill.textContent = `${count} stroke${count === 1 ? '' : 's'}`;
            }
        }

        /* ── DYNAMIC CHARACTER BINDING ────────────────────────────────────── */

        /**
         * Updates the character to practice dynamically.
         * Works seamlessly for Hiragana, Katakana, and Kanji.
         * @param {string} character - e.g. "あ", "カ", "学"
         * @param {Object} [metadata] - optional { strokes, meaning, reading, level }
         */
        setCharacter(character, metadata = {}) {
            if (!character) return;
            this.expectedCharacter = character;
            this.metadata = metadata || {};
            this.clear();

            this.dom.watermark.textContent = character;
            this.dom.badgeLabel.textContent = character;
            this.updateCharacterInfo();
        }

        updateCharacterInfo() {
            const exp = (this.metadata && this.metadata.strokes) ||
                (RecognizerModule && RecognizerModule.getExpectedStrokeCount ? RecognizerModule.getExpectedStrokeCount(this.expectedCharacter) : 0);

            if (exp > 0) {
                this.dom.strokePill.textContent = `0 / ${exp} strokes`;
            } else {
                this.dom.strokePill.textContent = `0 strokes`;
            }
        }

        /* ── HANDWRITING RECOGNITION & FEEDBACK ───────────────────────────── */

        /**
         * Analyzes strokes using SaiHandwritingRecognizer.
         * Produces friendly score, badge, metrics, and audio/XP hooks.
         */
        check() {
            const recognizer = Recognizer || (window.SaiHandwritingRecognizer && window.SaiHandwritingRecognizer.recognizer);
            if (!recognizer) {
                console.error('[SaiBrushPad] Recognizer module not loaded.');
                return;
            }

            const result = recognizer.recognize(this.strokes, this.expectedCharacter, this.metadata);

            this.renderFeedback(result);

            // Hook into SaiKoto audio & XP systems if high confidence
            if (result.status === 'high') {
                if (window.saiAudio && typeof window.saiAudio.playCorrectSound === 'function') {
                    window.saiAudio.playCorrectSound();
                }
                if (window.saiKotoAuth && typeof window.saiKotoAuth.addXP === 'function') {
                    window.saiKotoAuth.addXP(10);
                }
                if (this.options.onSuccess) {
                    this.options.onSuccess(result);
                }
            } else if (result.status === 'medium') {
                if (window.saiAudio && typeof window.saiAudio.playCorrectSound === 'function') {
                    window.saiAudio.playCorrectSound();
                }
                if (window.saiKotoAuth && typeof window.saiKotoAuth.addXP === 'function') {
                    window.saiKotoAuth.addXP(5);
                }
                if (this.options.onSuccess) {
                    this.options.onSuccess(result);
                }
            } else if (result.status === 'low') {
                if (window.saiAudio && typeof window.saiAudio.playWrongSound === 'function') {
                    window.saiAudio.playWrongSound();
                }
            }

            // Global event for Sensei assistant and other listeners
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('saiHandwritingResult', { detail: result }));
            }

            if (this.options.onCheck) {
                this.options.onCheck(result);
            }

            return result;
        }

        renderFeedback(result) {
            const wrap = this.dom.feedbackWrap;
            if (!wrap) return;

            let badgeIcon = '✓';
            let badgeText = 'Recognized';
            if (result.status === 'medium') {
                badgeIcon = '△';
                badgeText = 'Almost There';
            } else if (result.status === 'low' || result.status === 'empty') {
                badgeIcon = '↻';
                badgeText = 'Needs Practice';
            }

            wrap.style.display = 'block';
            wrap.innerHTML = `
                <div class="sai-brush-feedback ${result.status}">
                    <div class="sai-fb-header">
                        <div class="sai-fb-badge">
                            <span>${badgeIcon}</span> ${badgeText}
                        </div>
                        <div class="sai-fb-score-pill">
                            ${result.score}% Accuracy
                        </div>
                    </div>
                    <div class="sai-fb-message">
                        ${result.feedback}
                    </div>
                    <div class="sai-fb-metrics">
                        <div class="sai-fb-metric">
                            <span class="sai-fb-metric-label">Shape</span>
                            <span class="sai-fb-metric-val">${result.shapeScore}%</span>
                        </div>
                        <div class="sai-fb-metric">
                            <span class="sai-fb-metric-label">Position</span>
                            <span class="sai-fb-metric-val">${result.positionScore}%</span>
                        </div>
                        <div class="sai-fb-metric">
                            <span class="sai-fb-metric-label">Strokes</span>
                            <span class="sai-fb-metric-val">${result.strokeScore}%</span>
                        </div>
                    </div>
                </div>
            `;
        }

        hideFeedback() {
            if (this.dom.feedbackWrap) {
                this.dom.feedbackWrap.style.display = 'none';
                this.dom.feedbackWrap.innerHTML = '';
            }
        }

        /* ── CLEANUP & DESTROY ────────────────────────────────────────────── */

        destroy() {
            window.removeEventListener('resize', this._resizeHandler);
            window.removeEventListener('orientationchange', this._resizeHandler);
            if (this._ro) this._ro.disconnect();
            this.container.innerHTML = '';
        }

        _debounce(func, wait) {
            let timeout;
            return (...args) => {
                clearTimeout(timeout);
                timeout = setTimeout(() => func.apply(this, args), wait);
            };
        }
    }

    return BrushPad;
}));
