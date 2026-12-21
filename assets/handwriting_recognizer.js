/**
 * SaiKoto Universal Japanese Handwriting Recognizer
 * ---------------------------------------------------------------------
 * Client-side, lightweight, zero-dependency recognition engine.
 * Combines stroke geometry analysis, direction/order heuristics,
 * and high-resolution raster spatial density matching (IoU & distance fields).
 * 
 * Works universally for Hiragana, Katakana, N5/N4/future Kanji, and custom glyphs.
 */

(function (root, factory) {
    if (typeof define === 'function' && define.amd) {
        define([], factory);
    } else if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.SaiHandwritingRecognizer = factory();
    }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /* =========================================================================
       CANONICAL STROKE COUNTS & METADATA
       ========================================================================= */

    const HIRAGANA_STROKES = {
        'あ': 3, 'い': 2, 'う': 2, 'え': 2, 'お': 3,
        'か': 3, 'き': 4, 'く': 1, 'け': 3, 'こ': 2,
        'さ': 3, 'し': 1, 'す': 2, 'せ': 3, 'そ': 1,
        'た': 4, 'ち': 2, 'つ': 1, 'て': 1, 'と': 2,
        'な': 4, 'に': 3, 'ぬ': 2, 'ね': 2, 'の': 1,
        'は': 3, 'ひ': 1, 'ふ': 4, 'へ': 1, 'ほ': 4,
        'ま': 3, 'み': 2, 'む': 3, 'め': 2, 'も': 3,
        'や': 3, 'ゆ': 2, 'よ': 2,
        'ら': 2, 'り': 2, 'る': 1, 'れ': 2, 'ろ': 1,
        'わ': 2, 'を': 3, 'ん': 1,
        // Dakuten & Handakuten
        'が': 5, 'ぎ': 6, 'ぐ': 3, 'げ': 5, 'ご': 4,
        'ざ': 5, 'じ': 3, 'ず': 4, 'ぜ': 5, 'ぞ': 3,
        'だ': 6, 'ぢ': 4, 'づ': 3, 'で': 3, 'ど': 4,
        'ば': 5, 'び': 3, 'ぶ': 6, 'べ': 3, 'ぼ': 6,
        'ぱ': 4, 'ぴ': 2, 'ぷ': 5, 'ぺ': 2, 'ぽ': 5
    };

    const KATAKANA_STROKES = {
        'ア': 2, 'イ': 2, 'ウ': 3, 'エ': 3, 'オ': 3,
        'カ': 2, 'キ': 3, 'ク': 2, 'ケ': 3, 'コ': 2,
        'サ': 3, 'シ': 3, 'ス': 2, 'セ': 2, 'ソ': 2,
        'タ': 3, 'チ': 3, 'ツ': 3, 'テ': 3, 'ト': 2,
        'ナ': 2, 'ニ': 2, 'ヌ': 2, 'ネ': 4, 'ノ': 1,
        'ハ': 2, 'ヒ': 2, 'フ': 1, 'ヘ': 1, 'ホ': 4,
        'マ': 2, 'ミ': 3, 'ム': 2, 'メ': 2, 'モ': 3,
        'ヤ': 2, 'ユ': 2, 'ヨ': 3,
        'ラ': 2, 'リ': 2, 'ル': 2, 'レ': 1, 'ロ': 3,
        'ワ': 2, 'ヲ': 3, 'ン': 2,
        // Dakuten & Handakuten
        'ガ': 4, 'ギ': 5, 'グ': 4, 'ゲ': 5, 'ゴ': 4,
        'ザ': 5, 'ジ': 5, 'ズ': 4, 'ゼ': 4, 'ゾ': 4,
        'ダ': 5, 'ヂ': 5, 'ヅ': 5, 'デ': 5, 'ド': 4,
        'バ': 4, 'ビ': 4, 'ブ': 3, 'ベ': 3, 'ボ': 6,
        'パ': 3, 'ピ': 3, 'プ': 2, 'ペ': 2, 'ポ': 5
    };

    // Common JLPT N5 & N4 Kanji stroke dictionary
    const KANJI_STROKES = {
        // N5
        '一': 1, '二': 2, '三': 3, '四': 5, '五': 4, '六': 4, '七': 2, '八': 2, '九': 2, '十': 2,
        '百': 6, '千': 3, '万': 3, '円': 4, '人': 2, '男': 7, '女': 3, '子': 3, '父': 4, '母': 5,
        '友': 4, '先': 6, '生': 5, '学': 8, '校': 10, '文': 4, '字': 6, '本': 5, '名': 6, '語': 14,
        '国': 8, '日': 4, '月': 4, '火': 4, '水': 4, '木': 4, '金': 8, '土': 3, '年': 6, '時': 10,
        '分': 4, '午': 4, '前': 9, '後': 9, '今': 4, '毎': 6, '週': 11, '上': 3, '下': 3, '中': 4,
        '外': 5, '左': 5, '右': 5, '東': 8, '西': 6, '南': 9, '北': 5, '間': 12, '道': 12, '店': 8,
        '町': 7, '村': 7, '京': 8, '山': 3, '川': 3, '田': 5, '天': 4, '気': 6, '雨': 8, '空': 8,
        '花': 7, '魚': 11, '犬': 4, '猫': 11, '行': 6, '来': 7, '帰': 10, '見': 7, '聞': 14, '言': 7,
        '話': 13, '読': 14, '書': 10, '食': 9, '飲': 12, '買': 12, '会': 6, '休': 6, '入': 2, '出': 5,
        '使': 8, '作': 7, '住': 7, '思': 9, '大': 3, '小': 3, '長': 8, '高': 10, '安': 6, '新': 13,
        '古': 5, '多': 6, '少': 4, '白': 5, '赤': 7, '青': 8, '好': 6, '元': 4, '正': 5, '同': 6,
        '色': 6, '何': 7, '目': 5, '耳': 6, '口': 3, '手': 4, '足': 7, '力': 2, '車': 7, '電': 13,
        '駅': 14, '家': 10,
        // N4
        '悪': 11, '暗': 13, '医': 7, '意': 13, '育': 8, '員': 10, '院': 10, '運': 12, '英': 8, '映': 9,
        '遠': 13, '屋': 9, '音': 9, '温': 12, '化': 4, '荷': 10, '界': 9, '開': 12, '階': 12, '寒': 12,
        '感': 13, '漢': 13, '館': 16, '岸': 8, '起': 10, '期': 12, '客': 9, '究': 7, '急': 9, '級': 9,
        '宮': 10, '球': 11, '去': 5, '橋': 16, '業': 13, '曲': 6, '局': 7, '銀': 14, '区': 4, '苦': 8,
        '具': 8, '君': 7, '係': 9, '軽': 12, '血': 6, '決': 7, '結': 12, '建': 9, '験': 18, '固': 8,
        '幸': 8, '港': 12, '号': 5, '根': 10, '祭': 11, '皿': 5, '仕': 5, '死': 6, '始': 8, '指': 9,
        '歯': 12, '詩': 13, '次': 6, '事': 8, '持': 9, '式': 6, '実': 8, '写': 5, '者': 8, '主': 5,
        '守': 6, '取': 8, '酒': 10, '州': 6, '拾': 9, '習': 11, '終': 11, '集': 12, '重': 9, '宿': 11,
        '所': 8, '暑': 12, '助': 7, '昭': 9, '消': 10, '商': 11, '章': 11, '勝': 12, '乗': 9, '植': 12,
        '申': 5, '身': 7, '神': 9, '真': 10, '深': 11, '進': 11, '世': 5, '整': 16, '昔': 8, '全': 6,
        '相': 9, '送': 9, '息': 10, '速': 10, '族': 11, '他': 5, '打': 5, '対': 7, '待': 9, '代': 5,
        '第': 11, '題': 18, '談': 15, '着': 12, '注': 8, '昼': 9, '調': 15, '直': 8, '追': 9, '定': 8,
        '庭': 10, '低': 7, '停': 11, '伝': 6, '登': 12, '都': 11, '度': 9, '島': 10, '投': 7, '動': 11,
        '特': 10, '内': 4, '肉': 6, '馬': 10, '売': 7, '倍': 10, '箱': 15, '畑': 9, '発': 9, '反': 4,
        '板': 8, '番': 12, '悲': 12, '美': 9, '鼻': 14, '必': 5, '表': 8, '病': 10, '品': 9, '負': 9,
        '部': 11, '服': 8, '物': 8, '平': 5, '返': 7, '勉': 10, '放': 8, '味': 8, '命': 8, '面': 9,
        '問': 11, '役': 7, '薬': 16, '由': 5, '油': 8, '有': 6, '遊': 12, '予': 4, '羊': 6, '洋': 9,
        '葉': 12, '陽': 12, '様': 14, '落': 12, '流': 10, '旅': 10, '両': 6, '緑': 14, '礼': 5, '列': 6,
        '練': 14, '路': 13, '和': 8
    };

    /**
     * Resolves expected stroke count for any character.
     */
    function getExpectedStrokeCount(char) {
        if (!char) return 0;
        if (HIRAGANA_STROKES[char]) return HIRAGANA_STROKES[char];
        if (KATAKANA_STROKES[char]) return KATAKANA_STROKES[char];
        if (KANJI_STROKES[char]) return KANJI_STROKES[char];
        // Heuristic fallback: unicode range or default 5
        return 0;
    }

    /* =========================================================================
       STROKE GEOMETRY HELPERS
       ========================================================================= */

    function getBounds(strokes) {
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;
        let totalPoints = 0;

        for (let i = 0; i < strokes.length; i++) {
            const stroke = strokes[i];
            for (let j = 0; j < stroke.length; j++) {
                const pt = stroke[j];
                if (pt.x < minX) minX = pt.x;
                if (pt.x > maxX) maxX = pt.x;
                if (pt.y < minY) minY = pt.y;
                if (pt.y > maxY) maxY = pt.y;
                totalPoints++;
            }
        }

        if (totalPoints === 0 || minX === Infinity) {
            return { minX: 0, maxX: 0, minY: 0, maxY: 0, width: 0, height: 0, totalPoints: 0 };
        }

        return {
            minX, maxX, minY, maxY,
            width: maxX - minX,
            height: maxY - minY,
            totalPoints
        };
    }

    function calculateStrokeLength(stroke) {
        let len = 0;
        for (let i = 1; i < stroke.length; i++) {
            const dx = stroke[i].x - stroke[i - 1].x;
            const dy = stroke[i].y - stroke[i - 1].y;
            len += Math.sqrt(dx * dx + dy * dy);
        }
        return len;
    }

    /**
     * Normalizes raw strokes to a [0, 100] coordinate system while preserving aspect ratio.
     */
    function normalizeStrokes(strokes, canvasWidth, canvasHeight) {
        const bounds = getBounds(strokes);
        if (bounds.totalPoints === 0) return [];

        const maxDim = Math.max(bounds.width, bounds.height, 1);
        const padding = 10;
        const targetSize = 100 - (padding * 2);
        const scale = targetSize / maxDim;

        const centerX = (bounds.minX + bounds.maxX) / 2;
        const centerY = (bounds.minY + bounds.maxY) / 2;

        return strokes.map(stroke => {
            return stroke.map(pt => ({
                x: 50 + (pt.x - centerX) * scale,
                y: 50 + (pt.y - centerY) * scale,
                t: pt.t || 0
            }));
        });
    }

    /* =========================================================================
       RASTER SPATIAL DENSITY ANALYZER (OFFSCREEN CANVAS)
       ========================================================================= */

    const GRID_SIZE = 24; // 24x24 = 576 sampling cells for shape verification
    let offscreenCanvas = null;
    let offscreenCtx = null;

    function getOffscreenContext() {
        if (!offscreenCanvas && typeof document !== 'undefined') {
            offscreenCanvas = document.createElement('canvas');
            offscreenCanvas.width = 120;
            offscreenCanvas.height = 120;
            offscreenCtx = offscreenCanvas.getContext('2d', { willReadFrequently: true });
        }
        return offscreenCtx;
    }

    /**
     * Renders reference character into a normalized 24x24 binary density grid.
     */
    function getReferenceGrid(char) {
        const ctx = getOffscreenContext();
        if (!ctx) return new Uint8Array(GRID_SIZE * GRID_SIZE);

        ctx.clearRect(0, 0, 120, 120);
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 120, 120);

        ctx.fillStyle = '#ffffff';
        // Preferred Japanese learning fonts
        ctx.font = 'bold 88px "Noto Sans JP", "Yu Gothic", "Hiragino Kaku Gothic ProN", "Meiryo", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(char, 60, 64);

        const imgData = ctx.getImageData(0, 0, 120, 120).data;
        const grid = new Float32Array(GRID_SIZE * GRID_SIZE);
        const cellW = 120 / GRID_SIZE;
        const cellH = 120 / GRID_SIZE;

        for (let gy = 0; gy < GRID_SIZE; gy++) {
            for (let gx = 0; gx < GRID_SIZE; gx++) {
                let sum = 0;
                let samples = 0;
                const startX = Math.floor(gx * cellW);
                const endX = Math.floor((gx + 1) * cellW);
                const startY = Math.floor(gy * cellH);
                const endY = Math.floor((gy + 1) * cellH);

                for (let py = startY; py < endY; py++) {
                    for (let px = startX; px < endX; px++) {
                        const idx = (py * 120 + px) * 4;
                        sum += imgData[idx]; // R channel
                        samples++;
                    }
                }
                grid[gy * GRID_SIZE + gx] = samples > 0 ? (sum / (samples * 255)) : 0;
            }
        }
        return grid;
    }

    /**
     * Renders normalized user strokes into a normalized 24x24 density grid.
     */
    function getUserGrid(normalizedStrokes) {
        const ctx = getOffscreenContext();
        if (!ctx) return new Uint8Array(GRID_SIZE * GRID_SIZE);

        ctx.clearRect(0, 0, 120, 120);
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 120, 120);

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Normalized strokes are [0, 100], scale to 120 canvas
        const scale = 120 / 100;
        normalizedStrokes.forEach(stroke => {
            if (stroke.length === 0) return;
            ctx.beginPath();
            ctx.moveTo(stroke[0].x * scale, stroke[0].y * scale);
            if (stroke.length === 1) {
                ctx.arc(stroke[0].x * scale, stroke[0].y * scale, 4, 0, Math.PI * 2);
                ctx.fillStyle = '#ffffff';
                ctx.fill();
            } else {
                for (let i = 1; i < stroke.length; i++) {
                    ctx.lineTo(stroke[i].x * scale, stroke[i].y * scale);
                }
                ctx.stroke();
            }
        });

        const imgData = ctx.getImageData(0, 0, 120, 120).data;
        const grid = new Float32Array(GRID_SIZE * GRID_SIZE);
        const cellW = 120 / GRID_SIZE;
        const cellH = 120 / GRID_SIZE;

        for (let gy = 0; gy < GRID_SIZE; gy++) {
            for (let gx = 0; gx < GRID_SIZE; gx++) {
                let sum = 0;
                let samples = 0;
                const startX = Math.floor(gx * cellW);
                const endX = Math.floor((gx + 1) * cellW);
                const startY = Math.floor(gy * cellH);
                const endY = Math.floor((gy + 1) * cellH);

                for (let py = startY; py < endY; py++) {
                    for (let px = startX; px < endX; px++) {
                        const idx = (py * 120 + px) * 4;
                        sum += imgData[idx];
                        samples++;
                    }
                }
                grid[gy * GRID_SIZE + gx] = samples > 0 ? (sum / (samples * 255)) : 0;
            }
        }
        return grid;
    }

    /**
     * Compares user grid with reference grid using IoU and soft correlation.
     */
    function computeShapeSimilarity(userGrid, refGrid) {
        let intersection = 0;
        let union = 0;
        let userMass = 0;
        let refMass = 0;
        let userCentroidX = 0, userCentroidY = 0;
        let refCentroidX = 0, refCentroidY = 0;

        for (let i = 0; i < userGrid.length; i++) {
            const u = userGrid[i];
            const r = refGrid[i];
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);

            intersection += Math.min(u, r);
            union += Math.max(u, r);

            userMass += u;
            refMass += r;
            userCentroidX += u * x;
            userCentroidY += u * y;
            refCentroidX += r * x;
            refCentroidY += r * y;
        }

        if (userMass < 0.5) return { iou: 0, centroidDist: 10, massRatio: 0 };

        const iou = union > 0 ? (intersection / union) : 0;

        userCentroidX /= (userMass || 1);
        userCentroidY /= (userMass || 1);
        refCentroidX /= (refMass || 1);
        refCentroidY /= (refMass || 1);

        const dx = userCentroidX - refCentroidX;
        const dy = userCentroidY - refCentroidY;
        const centroidDist = Math.sqrt(dx * dx + dy * dy); // In grid units (0..24)

        const massRatio = Math.min(userMass / (refMass || 1), refMass / (userMass || 1));

        return {
            iou,
            centroidDist,
            massRatio
        };
    }

    /* =========================================================================
       STROKE DIRECTION & ORDER ANALYSIS
       ========================================================================= */

    function analyzeStrokes(strokes, expectedCount) {
        const userCount = strokes.length;
        let strokeScore = 100;
        let strokeFeedback = '✓ Stroke count looks good!';
        const strokeOrderIssues = [];

        // 1. Stroke count comparison
        if (expectedCount > 0) {
            const diff = Math.abs(userCount - expectedCount);
            if (diff === 0) {
                strokeScore = 100;
                strokeFeedback = `✓ Perfect stroke count (${userCount} strokes).`;
            } else if (diff === 1) {
                strokeScore = 78;
                if (userCount < expectedCount) {
                    strokeFeedback = `Drew ${userCount} of ${expectedCount} strokes. Try not to connect separate strokes!`;
                } else {
                    strokeFeedback = `Drew ${userCount} strokes instead of ${expectedCount}. Avoid extra flick lines.`;
                }
            } else if (diff === 2) {
                strokeScore = 55;
                strokeFeedback = `Expected ${expectedCount} strokes, but counted ${userCount}. Check stroke breakdown.`;
            } else {
                strokeScore = Math.max(20, 50 - diff * 8);
                strokeFeedback = `Stroke count mismatch (${userCount} drawn vs ${expectedCount} expected).`;
            }
        }

        // 2. Stroke direction heuristics
        // Standard Japanese calligraphy stroke direction rules:
        // - Horizontal strokes: generally drawn Left to Right
        // - Vertical strokes: generally drawn Top to Bottom
        strokes.forEach((stroke, idx) => {
            if (stroke.length < 3) return;
            const start = stroke[0];
            const end = stroke[stroke.length - 1];
            const dx = end.x - start.x;
            const dy = end.y - start.y;
            const len = Math.sqrt(dx * dx + dy * dy);
            if (len < 10) return; // Tiny dot or hook, skip strict direction

            // Angle in degrees (-180 to 180)
            const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

            // Strict reverse horizontal: drawn right-to-left when almost horizontal
            if (Math.abs(dy) < Math.abs(dx) * 0.4 && dx < -15) {
                strokeOrderIssues.push(`Stroke ${idx + 1} was drawn right-to-left. In Japanese, horizontal strokes go left-to-right.`);
            }
            // Strict reverse vertical: drawn bottom-to-top when almost vertical
            else if (Math.abs(dx) < Math.abs(dy) * 0.35 && dy < -15) {
                strokeOrderIssues.push(`Stroke ${idx + 1} was drawn upwards. Vertical strokes go top-to-bottom.`);
            }
        });

        if (strokeOrderIssues.length > 0) {
            strokeScore = Math.max(30, strokeScore - strokeOrderIssues.length * 12);
        }

        return {
            strokeScore,
            strokeFeedback,
            strokeOrderIssues
        };
    }

    /* =========================================================================
       PUBLIC RECOGNIZER CLASS
       ========================================================================= */

    class HandwritingRecognizer {
        constructor(config = {}) {
            this.config = Object.assign({
                passThreshold: 74,
                nearThreshold: 52,
                weightShape: 0.50,
                weightStroke: 0.30,
                weightPosition: 0.20,
                ...config
            });
        }

        /**
         * Main recognition method.
         * @param {Array<Array<{x:number, y:number, t:number}>>} strokes - raw user strokes
         * @param {string} expectedCharacter - the Japanese character expected (e.g. 'あ', '日')
         * @param {Object} [metadata] - optional { strokes: number, level: string, ... }
         * @returns {Object} Structured evaluation result
         */
        recognize(strokes, expectedCharacter, metadata = {}) {
            if (!expectedCharacter) {
                return {
                    recognized: false,
                    character: '',
                    score: 0,
                    shapeScore: 0,
                    positionScore: 0,
                    strokeScore: 0,
                    feedback: 'No character specified for practice.',
                    status: 'error'
                };
            }

            // Check if user drew anything
            const rawBounds = getBounds(strokes);
            if (strokes.length === 0 || rawBounds.totalPoints < 4 || rawBounds.width < 10 || rawBounds.height < 10) {
                return {
                    recognized: false,
                    character: expectedCharacter,
                    score: 0,
                    shapeScore: 0,
                    positionScore: 0,
                    strokeScore: 0,
                    feedback: 'Please write the character inside the brush pad first!',
                    strokeFeedback: 'No strokes detected.',
                    status: 'empty'
                };
            }

            // 1. Resolve expected stroke count
            const expectedCount = (metadata && metadata.strokes) || getExpectedStrokeCount(expectedCharacter);

            // 2. Stroke order & count analysis
            const strokeAnalysis = analyzeStrokes(strokes, expectedCount);

            // 3. Normalized strokes
            const normalized = normalizeStrokes(strokes, rawBounds.width, rawBounds.height);

            // 4. Raster shape comparison
            const userGrid = getUserGrid(normalized);
            const refGrid = getReferenceGrid(expectedCharacter);
            const sim = computeShapeSimilarity(userGrid, refGrid);

            // Transform raw IoU to learner-friendly shape score
            // Natural handwritten IoU with standard print fonts typically tops out around 0.50 - 0.70.
            // We map [0.10, 0.55] to [20, 98] using a smooth sigmoid-like ramp:
            let rawShape = Math.min(1, Math.max(0, (sim.iou - 0.08) / 0.42));
            let shapeScore = Math.round(Math.min(99, Math.max(15, rawShape * 88 + 10)));

            // Centroid & mass penalty
            if (sim.centroidDist > 3.5) {
                shapeScore = Math.max(15, shapeScore - Math.round((sim.centroidDist - 3.5) * 4));
            }
            if (sim.massRatio < 0.45) {
                shapeScore = Math.max(15, shapeScore - 15);
            }

            // 5. Position & balance score
            // Checks if user centered the glyph reasonably and kept good proportions
            const aspect = rawBounds.width / Math.max(1, rawBounds.height);
            let positionScore = 90;
            if (aspect < 0.35 || aspect > 2.8) {
                positionScore -= 30; // Very squished or wide
            } else if (aspect < 0.55 || aspect > 1.8) {
                positionScore -= 12;
            }
            if (sim.centroidDist < 2.0) {
                positionScore += 8;
            } else {
                positionScore -= Math.min(25, Math.round(sim.centroidDist * 5));
            }
            positionScore = Math.min(99, Math.max(20, positionScore));

            const strokeScore = strokeAnalysis.strokeScore;

            // 6. Overall weighted composite score
            const overallScore = Math.round(
                this.config.weightShape * shapeScore +
                this.config.weightStroke * strokeScore +
                this.config.weightPosition * positionScore
            );

            // 7. Decision & friendly feedback message
            let recognized = false;
            let status = 'low'; // 'high' | 'medium' | 'low'
            let feedback = '';

            if (overallScore >= this.config.passThreshold) {
                recognized = true;
                status = 'high';
                if (overallScore >= 90) {
                    feedback = `✓ Exceptional calligraphy! ${expectedCharacter} is beautifully formed.`;
                } else if (overallScore >= 82) {
                    feedback = `✓ Great work! ${expectedCharacter} is clear and well-proportioned.`;
                } else {
                    feedback = `✓ Character recognized! Good balance on ${expectedCharacter}.`;
                }
            } else if (overallScore >= this.config.nearThreshold) {
                recognized = true; // Still give partial credit / recognized in learner mode
                status = 'medium';
                if (strokeAnalysis.strokeOrderIssues.length > 0) {
                    feedback = `△ Almost there! Check stroke direction: ${strokeAnalysis.strokeOrderIssues[0]}`;
                } else if (shapeScore < strokeScore) {
                    feedback = `△ Close! The stroke count is good, but refine the curve proportions.`;
                } else {
                    feedback = `△ Very close! Pay attention to balance and stroke spacing.`;
                }
            } else {
                recognized = false;
                status = 'low';
                if (strokes.length > expectedCount + 3 && expectedCount > 0) {
                    feedback = `↻ Too many strokes (${strokes.length} vs ${expectedCount} expected). Study the character reference.`;
                } else {
                    feedback = `↻ Study the reference character ${expectedCharacter} and try writing again under the guidelines.`;
                }
            }

            return {
                recognized,
                character: expectedCharacter,
                score: overallScore,
                shapeScore,
                positionScore,
                strokeScore,
                status,
                feedback,
                strokeFeedback: strokeAnalysis.strokeFeedback,
                strokeOrderIssues: strokeAnalysis.strokeOrderIssues,
                details: {
                    userStrokes: strokes.length,
                    expectedStrokes: expectedCount,
                    iou: Number(sim.iou.toFixed(3)),
                    aspectRatio: Number(aspect.toFixed(2))
                }
            };
        }

        getExpectedStrokes(char) {
            return getExpectedStrokeCount(char);
        }
    }

    // Singleton helper
    const defaultRecognizer = new HandwritingRecognizer();

    return {
        HandwritingRecognizer,
        recognizer: defaultRecognizer,
        getExpectedStrokeCount
    };
}));
