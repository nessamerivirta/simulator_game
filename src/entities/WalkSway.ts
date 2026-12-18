export class WalkSway {
  private phase = 0;
  private amount = 0;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  update(speed: number, delta: number, enabled: boolean) {
    const step = Math.min(delta, 50) / 1000;
    const target = enabled && !this.reducedMotion.matches ? Math.min(speed / 95, 1.15) : 0;
    this.amount += (target - this.amount) * (1 - Math.exp(-step * 11));
    if (target > 0.02) this.phase += speed * step * 0.143;
  }

  get height() {
    return Math.sin(this.phase) * this.amount * 0.7;
  }
}
