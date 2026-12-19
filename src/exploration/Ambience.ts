import type { Foot, Gait } from '../entities/WalkSway';
import type { Ground } from '../world/types';
import { Footsteps } from './Footsteps';

export class Ambience {
  private context?: AudioContext;
  private gain?: GainNode;
  private footsteps?: Footsteps;
  private level = 0.45;

  start() {
    if (!this.context) {
      const context = new AudioContext();
      this.context = context;
      this.footsteps = new Footsteps(context);
      const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      const wind = context.createBufferSource();
      wind.buffer = buffer;
      wind.loop = true;
      const lowpass = context.createBiquadFilter();
      lowpass.frequency.value = 140;
      const gain = context.createGain();
      gain.gain.value = this.level * 0.16;
      wind.connect(lowpass).connect(gain).connect(context.destination);
      wind.start();
      this.gain = gain;
    }
    void this.context.resume().catch(() => undefined);
  }

  setLevel(level: number) {
    if (this.level === level) return;
    this.level = level;
    if (this.context && this.gain) this.gain.gain.setTargetAtTime(level * 0.16, this.context.currentTime, 0.1);
  }

  step(ground: Ground, gait: Gait, foot: Foot) {
    this.footsteps?.play(ground, gait, foot, this.level);
  }

  echo(note = 260) {
    const context = this.context;
    if (!context || context.state !== 'running' || this.level === 0) return;
    const time = context.currentTime;
    for (let repeat = 0; repeat < 3; repeat++) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = time + repeat * 0.23;
      oscillator.type = 'sine';
      oscillator.frequency.value = note;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.035 * this.level / (repeat + 1), start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.34);
    }
  }
}
