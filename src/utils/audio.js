// Pure Web Audio API retro-synth sound and music engine (100% offline, zero external files)

class ArcadeAudio {
  constructor() {
    this.ctx = null;
    this.soundEnabled = true;
    this.musicEnabled = false;
    this.sfxVolume = 0.6;
    this.musicVolume = 0.3;
    this.musicTimer = null;
    this.step = 0;
  }

  ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  configure({ soundEnabled, musicEnabled, sfxVolume, musicVolume }) {
    if (typeof soundEnabled === 'boolean') this.soundEnabled = soundEnabled;
    if (typeof musicEnabled === 'boolean') this.musicEnabled = musicEnabled;
    if (typeof sfxVolume === 'number') this.sfxVolume = sfxVolume;
    if (typeof musicVolume === 'number') this.musicVolume = musicVolume;

    if (this.musicEnabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  playTone(freq = 440, duration = 0.1, type = 'square', gainScale = 1, slideTo = null) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
      }
      const vol = Math.max(0.001, this.sfxVolume * 0.22 * gainScale);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // ignore audio context errors in restricted environments
    }
  }

  playClick() {
    this.playTone(620, 0.045, 'triangle', 0.6, 780);
  }

  playMove() {
    this.playTone(320, 0.04, 'sine', 0.5, 400);
  }

  playScore() {
    this.playTone(523.25, 0.08, 'square', 0.7);
    setTimeout(() => this.playTone(783.99, 0.12, 'square', 0.7), 65);
  }

  playPowerup() {
    [523, 659, 784, 1046].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.08, 'triangle', 0.75), idx * 55);
    });
  }

  playHit() {
    this.playTone(210, 0.1, 'sawtooth', 0.7, 90);
  }

  playExplosion() {
    this.playTone(140, 0.25, 'sawtooth', 0.85, 42);
  }

  playGameOver() {
    [392, 349, 311, 261].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.16, 'sawtooth', 0.65), idx * 110);
    });
  }

  playWin() {
    [523, 659, 784, 1046, 1318].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.13, 'triangle', 0.8), idx * 85);
    });
  }

  playBeatNote(lane) {
    const freqs = [261.63, 329.63, 392.0, 523.25];
    this.playTone(freqs[lane % freqs.length], 0.14, 'triangle', 0.9);
  }

  startMusic() {
    if (this.musicTimer) return;
    const bassLine = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
    const arpLine = [440, 523.25, 659.25, 523.25, 440, 587.33, 659.25, 783.99];
    this.musicTimer = setInterval(() => {
      if (!this.musicEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      try {
        const now = ctx.currentTime;
        const bassFreq = bassLine[this.step % bassLine.length];
        const arpFreq = arpLine[this.step % arpLine.length];
        this.step += 1;

        const osc1 = ctx.createOscillator();
        const g1 = ctx.createGain();
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(bassFreq, now);
        g1.gain.setValueAtTime(Math.max(0.001, this.musicVolume * 0.11), now);
        g1.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
        osc1.connect(g1);
        g1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.24);

        const osc2 = ctx.createOscillator();
        const g2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(arpFreq, now);
        g2.gain.setValueAtTime(Math.max(0.001, this.musicVolume * 0.06), now);
        g2.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
        osc2.connect(g2);
        g2.connect(ctx.destination);
        osc2.start(now);
        osc2.stop(now + 0.16);
      } catch {
        // ignore
      }
    }, 260);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const arcadeAudio = new ArcadeAudio();
