class RetroAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
    volume = 0.06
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

  public playStep(): void {
    this.playTone(150, 45, 'triangle', 0, 0.04);
  }

  public playBump(): void {
    this.playTone(90, 90, 'sawtooth', 0, 0.05);
  }

  public playEncounter(): void {
    const notes = [330, 392, 494, 587, 659, 784];
    notes.forEach((n, idx) => {
      this.playTone(n, 70, 'square', idx * 65, 0.07);
    });
  }

  public playAttack(effectiveness: 'super' | 'not_very' | 'normal' = 'normal'): void {
    if (effectiveness === 'super') {
      this.playTone(520, 80, 'square', 0, 0.08);
      this.playTone(780, 120, 'square', 75, 0.09);
      this.playTone(1040, 160, 'square', 150, 0.08);
    } else if (effectiveness === 'not_very') {
      this.playTone(240, 110, 'triangle', 0, 0.06);
      this.playTone(180, 140, 'triangle', 90, 0.05);
    } else {
      this.playTone(380, 75, 'square', 0, 0.07);
      this.playTone(260, 110, 'square', 70, 0.07);
    }
  }

  public playBallThrow(): void {
    this.playTone(440, 80, 'sine', 0, 0.06);
    this.playTone(660, 100, 'sine', 80, 0.06);
  }

  public playCaptureSuccess(): void {
    this.playTone(523.25, 110, 'square', 0, 0.07);
    this.playTone(659.25, 110, 'square', 120, 0.07);
    this.playTone(783.99, 110, 'square', 240, 0.07);
    this.playTone(1046.5, 280, 'square', 360, 0.08);
  }

  public playHeal(): void {
    this.playTone(523.25, 120, 'triangle', 0, 0.07);
    this.playTone(659.25, 120, 'triangle', 130, 0.07);
    this.playTone(783.99, 240, 'triangle', 260, 0.08);
  }
}

export const soundFX = new RetroAudio();
