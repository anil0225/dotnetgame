/**
 * Lightweight zero-asset Web Audio synthesizer for tactile Blueprint-Sci-Fi feedback.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.06,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click() {
    this.tone(540, 0.07, 'triangle', 0.045);
  }

  public step() {
    this.tone(420, 0.08, 'sine', 0.05);
    this.tone(630, 0.09, 'triangle', 0.035, 0.04);
  }

  public success() {
    this.tone(523.25, 0.14, 'triangle', 0.06, 0);
    this.tone(659.25, 0.14, 'triangle', 0.06, 0.08);
    this.tone(783.99, 0.22, 'sine', 0.07, 0.16);
  }

  public error() {
    this.tone(210, 0.14, 'sawtooth', 0.045, 0);
    this.tone(175, 0.18, 'sawtooth', 0.045, 0.1);
  }

  public unlock() {
    this.tone(440, 0.12, 'sine', 0.06, 0);
    this.tone(554.37, 0.12, 'sine', 0.06, 0.09);
    this.tone(659.25, 0.14, 'sine', 0.06, 0.18);
    this.tone(880, 0.3, 'triangle', 0.07, 0.27);
  }
}

export const sfx = new SoundEngine();
