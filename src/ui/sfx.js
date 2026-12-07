class SfxManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.unlock();
      this.play('tap');
    }
    return this.enabled;
  }

  play(type) {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      switch (type) {
        case 'tap':
          this._tone(520, 660, 0.05, 'sine', 0.08, now);
          break;
        case 'coin':
          this._tone(880, 880, 0.06, 'sine', 0.10, now);
          this._tone(1320, 1320, 0.13, 'sine', 0.10, now + 0.06);
          break;
        case 'relief':
          this._tone(480, 720, 0.12, 'triangle', 0.09, now);
          break;
        case 'stress':
          this._tone(260, 180, 0.14, 'sawtooth', 0.07, now);
          break;
        case 'disaster':
          this._tone(320, 220, 0.12, 'square', 0.07, now);
          this._tone(220, 150, 0.18, 'square', 0.07, now + 0.12);
          break;
        case 'win':
          this._tone(523, 659, 0.08, 'triangle', 0.11, now);
          this._tone(659, 784, 0.08, 'triangle', 0.11, now + 0.08);
          this._tone(784, 1046, 0.18, 'sine', 0.12, now + 0.16);
          break;
        case 'gameover':
          this._tone(392, 330, 0.14, 'sawtooth', 0.08, now);
          this._tone(330, 261, 0.24, 'sawtooth', 0.08, now + 0.15);
          break;
        default:
          this._tone(500, 580, 0.05, 'sine', 0.07, now);
      }
    } catch {
      // Ignore audio errors
    }
  }

  _tone(f1, f2, dur, wave, vol, start) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(f1, start);
    if (f1 !== f2) osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), start + dur);
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }
}

export const sfx = new SfxManager();
