// ========== AUDIO SYSTEM ==========
class AudioManager {
    constructor() {
        this.ctx = null;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) { console.warn('No audio support'); }
    }

    playPlace() {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(120, t);
        osc.frequency.exponentialRampToValueAtTime(50, t + 0.08);
        gain.gain.setValueAtTime(0.25, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(t); osc.stop(t + 0.1);

        // Add noise layer for "rock" feel
        const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.05, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const g2 = this.ctx.createGain();
        g2.gain.setValueAtTime(0.15, t);
        g2.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'lowpass'; filt.frequency.value = 800;
        src.connect(filt); filt.connect(g2); g2.connect(this.ctx.destination);
        src.start(t);
    }

    playClear(lineCount) {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        // Glass breaking noise
        const len = 0.3 + lineCount * 0.1;
        const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 1.5);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + len);
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass'; filt.frequency.value = 3000 + lineCount * 800; filt.Q.value = 0.5;
        src.connect(filt); filt.connect(gain); gain.connect(this.ctx.destination);
        src.start(t);

        // Rising tone for satisfaction
        const osc = this.ctx.createOscillator();
        const g2 = this.ctx.createGain();
        osc.type = 'triangle';
        const baseFreq = 300 + lineCount * 100;
        osc.frequency.setValueAtTime(baseFreq, t);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 2, t + 0.2);
        g2.gain.setValueAtTime(0.15, t);
        g2.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(g2); g2.connect(this.ctx.destination);
        osc.start(t); osc.stop(t + 0.3);
    }

    playCombo(level) {
        if (!this.ctx) return;
        for (let i = 0; i < Math.min(level, 5); i++) {
            const t = this.ctx.currentTime + i * 0.08;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = 523 * Math.pow(2, (i * 4) / 12);
            gain.gain.setValueAtTime(0.12, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(t); osc.stop(t + 0.15);
        }
    }

    playGameOver() {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        for (let i = 0; i < 4; i++) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.value = 200 / Math.pow(1.2, i);
            gain.gain.setValueAtTime(0.08, t + i * 0.15);
            gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.15 + 0.3);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(t + i * 0.15); osc.stop(t + i * 0.15 + 0.3);
        }
    }
}

window.AudioManager = AudioManager;
