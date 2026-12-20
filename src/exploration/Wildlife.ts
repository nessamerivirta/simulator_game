import type { Creature, Point } from '../world/types';

export interface Animal extends Point {
  readonly home: Creature;
  heading: number;
  guard: number;
  retreat: boolean;
  gone: boolean;
  hideAt: number;
  nextBite: number;
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
type Clear = (from: Point, to: Point) => boolean;

export class Wildlife {
  readonly animals: Animal[];
  private pulseAt = 0;

  constructor(spawns: readonly Creature[]) {
    this.animals = spawns.map(home => ({ x: home.x, y: home.y, home, heading: 0,
      guard: 2, retreat: false, gone: false, hideAt: 0, nextBite: 0 }));
  }

  update(player: Point, time: number, delta: number, walkable: (point: Point) => boolean, clear: Clear) {
    let damage = 0;
    for (const [index, animal] of this.animals.entries()) {
      if (animal.gone) continue;
      if (animal.retreat) {
        if (time >= animal.hideAt) {
          animal.gone = true;
          continue;
        }
        const move = 75 * Math.min(delta, 50) / 1000;
        const next = { x: animal.x + Math.cos(animal.heading) * move, y: animal.y + Math.sin(animal.heading) * move };
        if (walkable(next)) {
          animal.x = next.x;
          animal.y = next.y;
        }
        continue;
      }
      const { home } = animal;
      const near = distance(home, player);
      const hunting = home.species === 'crawler' && near < 69 && player.x > 1080 && clear(animal, player);
      const angle = time / 2450 + index * 2.67;
      const orbit = home.species === 'glider' ? 13 : 7;
      const target = hunting ? player : {
        x: home.x + Math.cos(angle) * orbit, y: home.y + Math.sin(angle) * orbit,
      };
      const length = distance(animal, target);
      if (hunting && length < 13) {
        if (time >= animal.nextBite) {
          animal.nextBite = time + 1250;
          damage += 15;
        }
        continue;
      }
      if (length < 0.6) continue;
      const amount = Math.min(length, (hunting ? 53 : home.species === 'lantern-slug' ? 5 : 16) * Math.min(delta, 50) / 1000);
      const dx = (target.x - animal.x) / length;
      const dy = (target.y - animal.y) / length;
      animal.heading = Math.atan2(dy, dx);
      const next = { x: animal.x + dx * amount, y: animal.y + dy * amount };
      if (walkable(next)) {
        animal.x = next.x;
        animal.y = next.y;
      }
    }
    return damage;
  }

  pulse(origin: Point, heading: number, time: number, clear: Clear) {
    if (time < this.pulseAt) return undefined;
    this.pulseAt = time + 520;
    let nearest: Animal | undefined;
    let closest = 45;
    for (const animal of this.animals) {
      if (animal.retreat || animal.home.species !== 'crawler') continue;
      const range = distance(origin, animal);
      const aim = Math.atan2(animal.y - origin.y, animal.x - origin.x) - heading;
      if (range < closest && (range < 5 || Math.cos(aim) > 0.88) && clear(origin, animal)) {
        nearest = animal;
        closest = range;
      }
    }
    if (!nearest) return 'miss' as const;
    nearest.guard--;
    nearest.retreat = nearest.guard <= 0;
    if (nearest.retreat) {
      nearest.heading = Math.atan2(nearest.y - origin.y, nearest.x - origin.x);
      nearest.hideAt = time + 880;
    }
    return nearest.retreat ? 'retreat' as const : 'hit' as const;
  }
}
