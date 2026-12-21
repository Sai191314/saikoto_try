/**
 * SaiKoto Achievement System — Centralized Configuration
 * -------------------------------------------------------
 * OFFICIAL SAIKOTO BADGE COLLECTION — 8 badges total.
 *
 * Image-ready architecture: each achievement references an image path.
 * Place your custom badge artwork in assets/badges/ and update the
 * `image` path below. The system gracefully falls back to a styled
 * placeholder until images are added.
 *
 * To add a new badge image:
 *   1. Copy your PNG/JPG/SVG/WebP file into assets/badges/
 *   2. Update the matching `image` path in this file
 *   3. Reload the profile — your artwork appears automatically
 */

'use strict';

// ── Rarity Visual Configuration ────────────────────────────────
// New official rarity tiers: Rare, Epic, Mythic, Legendary
const RARITY_STYLE = {
    rare:     { color: '#D94A38', glow: 'rgba(217, 74, 56, 0.25)', border: 'rgba(217, 74, 56, 0.45)' },
    epic:     { color: '#9B59D6', glow: 'rgba(155, 89, 214, 0.30)', border: 'rgba(155, 89, 214, 0.55)' },
    mythic:   { color: '#FFD700', glow: 'rgba(255, 215, 0, 0.35)', border: 'rgba(255, 215, 0, 0.60)' },
    legendary:{ color: '#FF4500', glow: 'rgba(255, 69, 0, 0.40)', border: 'rgba(255, 69, 0, 0.70)' },
};

// ── Official Achievement Definitions (8 badges) ────────────────
const ACHIEVEMENTS = [
    {
        id: 'fuji_guardian',
        name: 'Fuji Guardian',
        description: 'Completed 50 learning lessons on your Japanese journey.',
        image: 'assets/badges/fuji_guardian.jpeg',
        rarity: 'rare',
        condition: (user) => {
            const s = user.stats || {};
            const totalLessons = (s.hiraganaMastered || 0) + (s.katakanaMastered || 0) +
                                 (s.kanjiMastered || 0) + (s.vocabMastered || 0);
            return totalLessons >= 50;
        },
        unlockText: 'Complete 50 lessons',
    },
    {
        id: 'ryujin',
        name: 'Ryujin',
        description: 'Maintained a 30-day consecutive learning streak.',
        image: 'assets/badges/ryujin.jpeg',
        rarity: 'epic',
        condition: (user) => {
            return (user.dayStreak || 0) >= 30;
        },
        unlockText: '30-day consecutive streak',
    },
    {
        id: 'tsuru_spirit',
        name: 'Tsuru Spirit',
        description: 'Mastered 100 Japanese vocabulary words.',
        image: 'assets/badges/tsuru_spirit.jpeg',
        rarity: 'rare',
        condition: (user) => {
            const s = user.stats || {};
            return (s.vocabMastered || 0) >= 100;
        },
        unlockText: 'Master 100 vocabulary words',
    },
    {
        id: 'oni_slayer',
        name: 'Oni Slayer',
        description: 'Completed 20 challenging practice quizzes.',
        image: 'assets/badges/oni_slayer.jpeg',
        rarity: 'epic',
        condition: (user) => {
            const s = user.stats || {};
            return (s.totalQuizzesTaken || 0) >= 20;
        },
        unlockText: 'Complete 20 quizzes',
    },
    {
        id: 'hoo',
        name: 'Hōō',
        description: 'Achieved 100% in five JLPT N5 mock tests.',
        image: 'assets/badges/hoo.jpeg',
        rarity: 'mythic',
        condition: (user) => {
            const s = user.stats || {};
            return (s.perfectMockTests || 0) >= 5;
        },
        unlockText: '100% in 5 mock tests',
    },
    {
        id: 'koi_ascendant',
        name: 'Koi Ascendant',
        description: 'Completed 100 learning sessions.',
        image: 'assets/badges/koi.jpeg',
        rarity: 'epic',
        condition: (user) => {
            const s = user.stats || {};
            return (s.totalStudySessions || 0) >= 100;
        },
        unlockText: 'Complete 100 learning sessions',
    },
    {
        id: 'daruma_resolve',
        name: 'Daruma Resolve',
        description: 'Recovered from a broken streak and completed 7 consecutive learning days.',
        image: 'assets/badges/daruma.jpeg',
        rarity: 'epic',
        condition: (user) => {
            const s = user.stats || {};
            return (s.recoveryStreakCount || 0) >= 1 && (user.dayStreak || 0) >= 7;
        },
        unlockText: 'Recover + 7-day streak',
    },
    {
        id: 'byakko',
        name: 'Byakko',
        description: 'Completed the entire JLPT N5 curriculum.',
        image: 'assets/badges/byakko.jpeg',
        rarity: 'legendary',
        condition: (user) => {
            const s = user.stats || {};
            return (s.n5CurriculumCompleted || 0) >= 1;
        },
        unlockText: 'Complete JLPT N5 curriculum',
    },
];

// ── Lookup helpers ─────────────────────────────────────────────
function getAchievementById(id) {
    return ACHIEVEMENTS.find(a => a.id === id) || null;
}

function getRarityStyle(rarity) {
    return RARITY_STYLE[rarity] || RARITY_STYLE.rare;
}

function getAllAchievements() {
    return ACHIEVEMENTS;
}

// ── Export for browser (script tag) ────────────────────────────
window.SaiKotoAchievements = {
    ACHIEVEMENTS,
    getAchievementById,
    getRarityStyle,
    getAllAchievements,
};
