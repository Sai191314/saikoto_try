/**
 * SaiKoto Audio System
 * Native Japanese Text-to-Speech (TTS) & Synthesized Audio FX.
 */

class SaiKotoAudio {
    constructor() {
        this.muted = localStorage.getItem('saikoto_audio_muted') === 'true';
        this.audioCtx = null;
        this.voice = null;
        this.initTTS();
    }

    initAudioContext() {
        if (!this.audioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.audioCtx = new AudioContext();
            }
        }
        if (this.audioCtx && this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
    }

    initTTS() {
        if ('speechSynthesis' in window) {
            const setVoice = () => {
                const voices = window.speechSynthesis.getVoices();
                // Find Japanese voice
                this.voice = voices.find(v => v.lang === 'ja-JP' || v.lang.startsWith('ja') || v.name.includes('Japanese')) || null;
            };
            setVoice();
            if (window.speechSynthesis.onvoiceschanged !== undefined) {
                window.speechSynthesis.onvoiceschanged = setVoice;
            }
        }
    }

    speak(text, rate = 0.9) {
        if (this.muted || !('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel(); // Stop prior speech
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ja-JP';
        if (this.voice) {
            utterance.voice = this.voice;
        }
        utterance.rate = rate; // slightly slower for clean learner comprehension
        utterance.pitch = 1.05;
        window.speechSynthesis.speak(utterance);
    }

    playCorrectSound() {
        if (this.muted) return;
        try {
            this.initAudioContext();
            if (!this.audioCtx) return;

            const now = this.audioCtx.currentTime;
            
            // Harmonic Japanese Koto chime (Pentatonic chord: C5 -> E5 -> G5)
            const freqs = [523.25, 659.25, 783.99];
            freqs.forEach((freq, idx) => {
                const osc = this.audioCtx.createOscillator();
                const gain = this.audioCtx.createGain();

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + idx * 0.06);

                gain.gain.setValueAtTime(0, now + idx * 0.06);
                gain.gain.linearRampToValueAtTime(0.18, now + idx * 0.06 + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.4);

                osc.connect(gain);
                gain.connect(this.audioCtx.destination);

                osc.start(now + idx * 0.06);
                osc.stop(now + idx * 0.06 + 0.45);
            });
        } catch (e) {
            // Graceful fallback
        }
    }

    playWrongSound() {
        if (this.muted) return;
        try {
            this.initAudioContext();
            if (!this.audioCtx) return;

            const now = this.audioCtx.currentTime;
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(160, now);
            osc.frequency.exponentialRampToValueAtTime(80, now + 0.25);

            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

            osc.connect(gain);
            gain.connect(this.audioCtx.destination);

            osc.start(now);
            osc.stop(now + 0.25);
        } catch (e) {}
    }

    playLevelUpSound() {
        if (this.muted) return;
        try {
            this.initAudioContext();
            if (!this.audioCtx) return;

            const now = this.audioCtx.currentTime;
            const notes = [440, 554.37, 659.25, 880]; // A4, C#5, E5, A5
            notes.forEach((freq, i) => {
                const osc = this.audioCtx.createOscillator();
                const gain = this.audioCtx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + i * 0.08);

                gain.gain.setValueAtTime(0, now + i * 0.08);
                gain.gain.linearRampToValueAtTime(0.25, now + i * 0.08 + 0.03);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.6);

                osc.connect(gain);
                gain.connect(this.audioCtx.destination);

                osc.start(now + i * 0.08);
                osc.stop(now + i * 0.08 + 0.65);
            });
        } catch (e) {}
    }

    toggleMute() {
        this.muted = !this.muted;
        localStorage.setItem('saikoto_audio_muted', this.muted);
        if (this.muted && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        return this.muted;
    }
}

// Global Audio Singleton
window.saiAudio = new SaiKotoAudio();
