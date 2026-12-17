class FestiveAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = true;
  private ambientInterval: ReturnType<typeof setInterval> | null = null;
  private ambientStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopAmbient();
    } else {
      this.ensureContext();
      this.startAmbient();
    }
  }

  private playTone(
    freq: number,
    duration = 0.25,
    type: OscillatorType = 'sine',
    volume = 0.11,
    delay = 0
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSleighBells(): void {
    if (this.muted) return;
    const notes = [659.25, 830.61, 987.77, 1318.51, 1661.22, 1975.53];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.45, 'triangle', 0.1, idx * 0.07);
      this.playTone(freq * 2, 0.22, 'sine', 0.04, idx * 0.07 + 0.02);
    });
  }

  public playGiftPop(): void {
    if (this.muted) return;
    this.playTone(392.0, 0.12, 'sine', 0.1, 0);
    this.playTone(523.25, 0.18, 'triangle', 0.11, 0.05);
    this.playTone(783.99, 0.28, 'sine', 0.09, 0.11);
  }

  public playDrawShuffle(): void {
    if (this.muted) return;
    const arpeggio = [440, 523.25, 659.25, 587.33, 783.99, 880, 1046.5];
    arpeggio.forEach((freq, idx) => {
      this.playTone(freq, 0.18, 'sine', 0.07, idx * 0.08);
    });
  }

  private startAmbient(): void {
    if (this.ambientInterval || this.muted) return;
    const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 659.25];
    this.ambientInterval = setInterval(() => {
      if (this.muted) return;
      const note = melody[this.ambientStep % melody.length];
      this.playTone(note, 0.85, 'sine', 0.035, 0);
      this.ambientStep += 1;
    }, 900);
  }

  private stopAmbient(): void {
    if (this.ambientInterval) {
      clearInterval(this.ambientInterval);
      this.ambientInterval = null;
    }
  }
}

export const soundFx = new FestiveAudioEngine();
