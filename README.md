# 🌸 SaiKoto - Japanese Mastery & Sakura Learning Suite

A modern, high-performance Japanese learning web platform infused with traditional Japanese aesthetics, drifting Sakura blossom animations, native voice synthesis, and a multi-user authentication system.

---

## 🌟 Highlights & New Features

1. **🌸 Canvas Sakura Particle Engine (`assets/sakura.js`)**
   - Realistic 3D petal flutter with organic curve paths and wind physics.
   - Reactive to mouse movements with subtle turbulence sway.
   - Customizable density toggle in the navigation bar.

2. **🔐 Suitable Authentication & Profile System (`assets/auth.js`)**
   - Multi-account registration, login, and instant Guest mode.
   - 6 Japanese personas/avatars:
     - 🌸 **Sakura Shinobi** (Shadow of the Cherry Blossom)
     - 🦊 **Kitsune Spirit** (Guardian of Inari)
     - ⚔️ **Ronin Blade** (Wandering Swordsman)
     - ⛩️ **Shrine Maiden** (Keeper of Sacred Whispers)
     - 🥋 **Dojo Sensei** (Master of the Script)
     - 🏯 **Imperial Shogun** (Ruler of Kanji Realms)
   - Dynamic user pill in navbar showing Avatar, Level, XP, and active day streak.
   - Comprehensive Profile modal with learning progress radar and trophy cabinet.

3. **🔊 Native Japanese Speech Audio & Sound Effects (`assets/audio.js`)**
   - Web Speech API (`SpeechSynthesisUtterance`) with `ja-JP` voice fallback.
   - Click-to-listen button on every Hiragana, Katakana, Kanji, and Vocabulary item.
   - Synthesized Web Audio API harmonic Koto chimes on correct answers and soft wooden clicks on mistakes.

4. **📖 JLPT N5 Complete Vocabulary Lab (`vocabulary.html`, `assets/vocab_n5.js`)**
   - Includes all **718 official JLPT N5 words** extracted directly from the Professional Study Edition.
   - Live search filter by Kanji, Furigana, Romaji, and English translation.
   - Category filtering (Verbs, Adjectives, Nouns, Counters, Adverbs, Expressions).
   - 3 interactive modes: Dictionary Grid, 3D Flipping Flashcards, and Vocab Challenge Quiz.

5. **✍️ Stroke Drawing Pad**
   - Calligraphy brush canvas in Hiragana Lab and Kanji Lab for drawing and stroke practice.

6. **⚔️ Practice Arena (`practice.html`)**
   - Timed 10-question JLPT N5 simulation test featuring Kana, Kanji readings, Vocab meanings, and Audio listening comprehension.

---

## 📁 Project Structure

```
saikoto/
├── index.html                 # Master Portal & Dashboard
├── hiragana.html              # Upgraded Hiragana Lab
├── katakana.html              # Upgraded Katakana Lab
├── kanji.html                 # Upgraded Kanji Lab
├── vocabulary.html            # JLPT N5 Complete Vocabulary Lab (718 Words)
├── practice.html              # Practice Arena & Timed Mock Exam
├── README.md                  # Documentation
└── assets/
    ├── logo.jpg               # Official Golden Sakura Crest Logo
    ├── sakura.js              # Canvas Sakura Particle Animation Engine
    ├── audio.js               # Japanese Speech TTS & Audio Synthesizer
    ├── auth.js                # Login & User Profile System
    ├── vocab_n5.js            # Complete 718 N5 Words Database
    └── styles.css             # Shared Japanese Dark Lacquer & Sakura Design System
```

---

## 🚀 How to Run

1. Simply double-click `index.html` to open it in any web browser (Chrome, Edge, Firefox, Safari).
2. Or serve it via any local server, for example with Python:
   ```bash
   cd saikoto
   python -m http.server 8000
   ```
   Then open `http://localhost:8000` in your browser.
