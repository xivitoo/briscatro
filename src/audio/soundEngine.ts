const MUTE_KEY = 'briscatro_xiviot_muted';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private unlocked: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    try {
      localStorage.setItem(MUTE_KEY, mute ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.unlock();
      this.playButtonClick();
    }
    return this.muted;
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.unlocked && this.ctx) {
      try {
        const buffer = this.ctx.createBuffer(1, 1, 22050);
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(this.ctx.destination);
        source.start(0);
        this.unlocked = true;
      } catch {
        // Ignore unlock errors
      }
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    this.unlock();
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume: number = 0.12,
    delay: number = 0,
    endFreq?: number,
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  private playNoiseBurst(duration: number, volume: number, filterFreq: number, delay = 0): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const sampleRate = ctx.sampleRate;
    const frameCount = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / frameCount);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, start);
    filter.Q.setValueAtTime(1.4, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(start);
  }

  public playButtonClick(): void {
    this.playTone(540, 0.055, 'sine', 0.08, 0, 720);
  }

  public playCardDeal(index = 0): void {
    const delay = index * 0.045;
    this.playNoiseBurst(0.06, 0.14, 1800, delay);
    this.playTone(280 + index * 35, 0.05, 'triangle', 0.06, delay, 420);
  }

  public playCardPlay(): void {
    this.playNoiseBurst(0.075, 0.18, 1200, 0);
    this.playTone(220, 0.09, 'triangle', 0.11, 0, 140);
  }

  public playScoreTick(stepIndex = 0, isMult = false): void {
    // Pitch escalates cleanly like Balatro scoring ticks
    const semitone = Math.min(20, stepIndex);
    const base = isMult ? 440 : 349.23;
    const freq = base * Math.pow(2, semitone / 12);
    this.playTone(freq, 0.1, isMult ? 'triangle' : 'sine', 0.12, 0, freq * 1.06);
  }

  public playMultImpact(isHuge = false): void {
    this.playTone(130, 0.28, 'sawtooth', 0.12, 0, 55);
    this.playTone(523.25, 0.25, 'triangle', 0.16, 0.02);
    this.playTone(659.25, 0.25, 'triangle', 0.13, 0.05);
    if (isHuge) {
      this.playTone(783.99, 0.35, 'sine', 0.15, 0.08);
      this.playTone(1046.5, 0.45, 'sine', 0.14, 0.12);
    }
  }

  public playCoinClink(count = 1): void {
    const clinks = Math.min(4, Math.max(1, count));
    for (let i = 0; i < clinks; i++) {
      this.playTone(1480 + i * 110, 0.09, 'sine', 0.09, i * 0.06);
      this.playTone(2240 + i * 130, 0.12, 'sine', 0.06, i * 0.06 + 0.015);
    }
  }

  public playGlassBreak(): void {
    this.playNoiseBurst(0.22, 0.22, 4200, 0);
    this.playTone(2800, 0.11, 'sine', 0.11, 0, 900);
    this.playTone(3600, 0.13, 'triangle', 0.09, 0.03, 1200);
    this.playTone(1950, 0.15, 'sine', 0.08, 0.06, 650);
  }

  public playCantoFanfare(isCuarenta = true): void {
    const notes = isCuarenta ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.26, 'triangle', 0.14, idx * 0.07);
    });
  }

  public playCambioSiete(): void {
    this.playTone(392, 0.11, 'sine', 0.12, 0, 523.25);
    this.playTone(587.33, 0.16, 'triangle', 0.12, 0.08, 783.99);
  }

  public playPackOpen(): void {
    const notes = [392, 493.88, 587.33, 783.99];
    this.playNoiseBurst(0.11, 0.14, 2400, 0);
    notes.forEach((f, idx) => {
      this.playTone(f, 0.14, 'triangle', 0.11, idx * 0.045, f * 1.04);
    });
  }

  public playPactTrigger(): void {
    this.playTone(146.83, 0.36, 'sawtooth', 0.11, 0, 110);
    this.playTone(220, 0.34, 'triangle', 0.12, 0.04, 196);
    this.playTone(440, 0.38, 'sine', 0.1, 0.09, 587.33);
  }

  public playStreakFire(): void {
    this.playTone(587.33, 0.12, 'triangle', 0.11, 0, 880);
    this.playTone(880, 0.16, 'sine', 0.1, 0.06, 1174.66);
  }

  public playBossAlert(): void {
    this.playTone(164.81, 0.24, 'sawtooth', 0.12, 0, 146.83);
    this.playTone(130.81, 0.34, 'sawtooth', 0.13, 0.22, 98);
  }

  public playVictory(): void {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((f, idx) => {
      this.playTone(f, 0.38, 'triangle', 0.13, idx * 0.085);
    });
  }

  public playDefeat(): void {
    const notes = [329.63, 293.66, 261.63, 196];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.32, 'sawtooth', 0.09, idx * 0.14, f * 0.92);
    });
  }
}

export const soundEngine = new SoundEngine();
