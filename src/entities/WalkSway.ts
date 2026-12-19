import type { Point } from '../world/types';

export type Gait = 'walk' | 'sprint' | 'crouch';
export type Foot = -1 | 1;

export class WalkSway {
  private phase = 0;
  private amount = 0;
  private last?: Point;
  private foot: Foot = 1;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  update(position: Point, delta: number, grounded: boolean, gait: Gait): Foot | undefined {
    const elapsed = Math.max(0.001, Math.min(delta, 80) / 1000);
    const distance = this.last ? Math.hypot(position.x - this.last.x, position.y - this.last.y) : 0;
    this.last = { x: position.x, y: position.y };

    // Count resolved movement so leaning into a wall never makes footsteps.
    const moving = grounded && distance > 0.035 && distance <= 26;
    const strength = gait === 'sprint' ? 1.18 : gait === 'crouch' ? 0.51 : 0.91;
    const target = moving && !this.reducedMotion.matches ? Math.min(distance / elapsed / 90, 1) * strength : 0;
    this.amount += (target - this.amount) * (1 - Math.exp(-elapsed * 10));

    if (!moving) return undefined;
    const stride = gait === 'sprint' ? 48 : gait === 'crouch' ? 34 : 43;
    const before = Math.floor(this.phase / Math.PI);
    this.phase += distance / stride * Math.PI;
    if (Math.floor(this.phase / Math.PI) === before) return undefined;

    this.phase %= Math.PI * 2;
    this.foot = this.foot === 1 ? -1 : 1;
    return this.foot;
  }

  get height() {
    return this.reducedMotion.matches ? 0 : -Math.cos(this.phase * 2) * this.amount * 0.50;
  }

  get side() {
    return this.reducedMotion.matches ? 0 : Math.cos(this.phase) * this.amount * 0.28;
  }
}
