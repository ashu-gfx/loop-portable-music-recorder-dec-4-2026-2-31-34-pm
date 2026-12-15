/**
 * Zero-dependency Web Audio synthesizer for LOOP hardware interactions.
 * AudioContext is lazily created only on explicit user interaction.
 */
class LoopAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private loopTimer: number | null = null;
  private step = 0;
  private filterCutoff = 1400;
  private mixBrightness = 0.5;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public playMechanicalClick(pitch = 620): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public setKnobParams(knobA: number, knobB: number): void {
    // knobA -> lowpass filter 350Hz..4200Hz
    this.filterCutoff = 350 + Math.max(0, Math.min(1, knobA)) * 3850;
    this.mixBrightness = Math.max(0, Math.min(1, knobB));
  }

  public togglePlayback(forcePlay?: boolean): boolean {
    const next = forcePlay !== undefined ? forcePlay : !this.isPlaying;
    if (next === this.isPlaying) return this.isPlaying;

    this.isPlaying = next;
    if (this.isPlaying) {
      this.startLoop();
    } else {
      this.stopLoop();
    }
    return this.isPlaying;
  }

  public triggerRecordCue(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public rewindStep(): void {
    this.step = 0;
    this.playMechanicalClick(480);
  }

  private startLoop(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [261.63, 329.63, 392.0, 493.88, 440.0, 349.23, 392.0, 523.25];
    const playNote = () => {
      if (!this.isPlaying || !this.ctx) return;
      const now = this.ctx.currentTime;
      const freq = notes[this.step % notes.length];
      this.step += 1;

      const osc = this.ctx.createOscillator();
      const sub = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq * 0.5, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(this.filterCutoff, now);
      filter.Q.setValueAtTime(1.5 + this.mixBrightness * 4, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.44);
      sub.stop(now + 0.44);
    };

    playNote();
    this.loopTimer = window.setInterval(playNote, 460);
  }

  public stopLoop(): void {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    this.isPlaying = false;
  }

  public dispose(): void {
    this.stopLoop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const loopAudio = new LoopAudioEngine();
