import type { Foot, Gait } from '../entities/WalkSway';
import type { Ground } from '../world/types';

const surfaces = {
  stone: { low: 105, texture: 1250, length: 0.15, level: 0.82 },
  bridge: { low: 174, texture: 770, length: 0.15, level: 0.85 },
  moss: { low: 88, texture: 500, length: 0.12, level: 0.56 },
};

export class Footsteps {
  private readonly samples: AudioBuffer;
  private variation = 0;

  constructor(private readonly audio: AudioContext) {
    this.samples = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.26), audio.sampleRate);
    const noise = this.samples.getChannelData(0);
    for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;
  }

  play(ground: Ground, gait: Gait, foot: Foot, level: number) {
    if (this.audio.state !== 'running' || level <= 0) return;
    if (ground === 'water' || ground === 'wall' || ground === 'chasm') return;

    const surface = ground === 'bridge' || ground === 'moss' ? surfaces[ground] : surfaces.stone;
    const pace = gait === 'sprint' ? 1.27 : gait === 'crouch' ? 0.48 : 1;
    const duration = surface.length;
    const volume = surface.level * pace * level;
    const time = this.audio.currentTime;
    const variance = [-0.11, 0.045, -0.02, 0.10][this.variation++ % 4];

    const pan = this.audio.createStereoPanner();
    pan.pan.value = foot * 0.14;
    pan.connect(this.audio.destination);

    const contact = this.audio.createBufferSource();
    contact.buffer = this.samples;
    contact.playbackRate.value = 1 + variance;
    const grit = this.audio.createBiquadFilter();
    grit.type = 'bandpass';
    grit.frequency.value = surface.texture * (1 + variance);
    grit.Q.value = 0.67;
    const scrape = this.audio.createGain();
    scrape.gain.setValueAtTime(0.0001, time);
    scrape.gain.linearRampToValueAtTime(0.22 * volume, time + 0.014);
    scrape.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    contact.connect(grit).connect(scrape).connect(pan);
    contact.start(time, Math.random() * 0.05);
    contact.stop(time + duration);

    const weight = this.audio.createOscillator();
    weight.type = 'sine';
    weight.frequency.setValueAtTime(surface.low * (1.16 + variance), time);
    weight.frequency.exponentialRampToValueAtTime(surface.low * 0.62, time + duration * 0.68);
    const heel = this.audio.createGain();
    heel.gain.setValueAtTime(0.0001, time);
    heel.gain.linearRampToValueAtTime(0.13 * volume, time + 0.009);
    heel.gain.exponentialRampToValueAtTime(0.0001, time + duration * 0.77);
    weight.connect(heel).connect(pan);
    weight.start(time);
    weight.stop(time + duration * 0.79);

    contact.addEventListener('ended', () => {
      contact.disconnect();
      grit.disconnect();
      scrape.disconnect();
      weight.disconnect();
      heel.disconnect();
      pan.disconnect();
    }, { once: true });
  }
}
