class SurvivalAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationMs: number,
    type: OscillatorType = 'square',
    delayMs = 0,
    volume = 0.05
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delayMs / 1000;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationMs / 1000);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + durationMs / 1000);
  }

  public playShoot(): void {
    this.playTone(460, 45, 'triangle', 0, 0.035);
  }

  public playGemPickup(): void {
    this.playTone(784, 55, 'sine', 0, 0.045);
    this.playTone(1046.5, 65, 'sine', 45, 0.045);
  }

  public playDash(): void {
    this.playTone(280, 60, 'sawtooth', 0, 0.05);
    this.playTone(520, 80, 'triangle', 45, 0.05);
  }

  public playLevelUp(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 110, 'square', idx * 85, 0.07);
    });
  }
}

export const soundFX = new SurvivalAudio();
