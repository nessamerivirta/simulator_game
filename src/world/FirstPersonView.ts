import Phaser from 'phaser';
import { actorTexture, groundTexture, hangingCrystalTexture, propTexture } from './art';
import type { Point, WorldMap } from './types';

const WIDTH = 320;
const HEIGHT = 192;
const FOCAL = 205;
const EYE_HEIGHT = 18;
const CEILING_HEIGHT = 71;
const HORIZON = 87;
const planeDistances = Float32Array.from({ length: HEIGHT }, (_, y) => y > HORIZON
  ? EYE_HEIGHT * FOCAL / (y - HORIZON)
  : (CEILING_HEIGHT - EYE_HEIGHT) * FOCAL / (HORIZON - y));
const FAR = 420;
const CELL = 4;
const materials = [
  { color: [56, 44, 71], height: 52 },
  { color: [111, 63, 70], height: 36 },
  { color: [68, 80, 107], height: 40 },
  { color: [91, 62, 102], height: 38 },
];

interface Billboard extends Point {
  image: CanvasImageSource;
  width: number;
  height: number;
  lift: number;
  glow?: string;
  label?: HTMLElement;
  glowOffset?: number;
}

export class FirstPersonView {
  private readonly texture: Phaser.Textures.CanvasTexture;
  private readonly frame: ImageData;
  private readonly depth = new Float32Array(WIDTH);
  private readonly ground: ImageData;
  private readonly cells: Uint8Array;
  private readonly illumination: Float32Array;
  private readonly columns: number;
  private readonly rows: number;
  private readonly sprites: Billboard[] = [];

  constructor(scene: Phaser.Scene, map: WorldMap) {
    this.texture = scene.textures.createCanvas('first-person', WIDTH, HEIGHT)!;
    this.frame = this.texture.context.createImageData(WIDTH, HEIGHT);
    this.ground = groundTexture(map);
    this.columns = this.ground.width / CELL;
    this.rows = this.ground.height / CELL;
    this.cells = new Uint8Array(this.columns * this.rows);
    this.illumination = new Float32Array(this.cells.length);
    const lights = map.props.filter(prop => prop.kind === 'lantern' || prop.kind === 'crystal');
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.columns; col++) {
        const x = col * CELL + CELL / 2;
        const y = row * CELL + CELL / 2;
        const index = row * this.columns + col;
        const building = map.buildings.find(b => x >= b.x && x < b.x + b.width && y >= b.y && y < b.y + b.height);
        if (building) this.cells[index] = ['copper', 'slate', 'violet'].indexOf(building.roof) + 2;
        else if (map.groundAt(Math.floor(x / map.tileSize), Math.floor(y / map.tileSize)) === 'wall') {
          this.cells[index] = 1;
        }
        let light = 0;
        for (const prop of lights) {
          const distance = Math.hypot(prop.x - x, prop.y - y);
          light += Math.max(0, 1 - distance / 56) ** 2 * 0.62;
        }
        this.illumination[index] = Math.min(0.85, light);
      }
    }

    for (const prop of map.props) {
      const glow = prop.kind === 'lantern' ? '255,142,67'
        : prop.kind === 'crystal' ? prop.tint === 'purple' ? '193,98,244' : '67,234,203'
        : undefined;
      this.sprites.push({ ...prop, image: propTexture(prop), width: 36, height: 34, lift: -5, glow });
    }
    for (const [index, point] of (map.ceilingCrystals ?? []).entries()) {
      const purple = index % 3 === 1;
      this.sprites.push({
        ...point, image: hangingCrystalTexture(purple), width: 42, height: 34,
        lift: CEILING_HEIGHT - 32, glow: purple ? '169,117,244' : '67,222,218', glowOffset: 18,
      });
    }
    const labels = document.querySelector<HTMLElement>('#world-labels')!;
    labels.replaceChildren();
    for (const resident of map.residents) {
      const key = `resident-${resident.id}`;
      actorTexture(scene, key, resident.coat, '#4b3444');
      const image = scene.textures.get(key).getSourceImage() as HTMLCanvasElement;
      const label = document.createElement('span');
      label.className = 'world-label';
      label.textContent = resident.name;
      label.hidden = true;
      labels.append(label);
      this.sprites.push({ ...resident, image, width: 17, height: 24, lift: -1, label });
    }
    scene.add.image(0, 0, this.texture.key).setOrigin(0)
      .setDisplaySize(scene.scale.width, scene.scale.height);
  }

  private cell(x: number, y: number) {
    const col = Math.floor(x / CELL);
    const row = Math.floor(y / CELL);
    if (col < 0 || col >= this.columns || row < 0 || row >= this.rows) return -1;
    return row * this.columns + col;
  }

  // Traverse the small render grid a cell boundary at a time.
  private cast(origin: Point, dx: number, dy: number) {
    let col = Math.floor(origin.x / CELL);
    let row = Math.floor(origin.y / CELL);
    const stepX = dx < 0 ? -1 : 1;
    const stepY = dy < 0 ? -1 : 1;
    const intervalX = CELL / Math.abs(dx);
    const intervalY = CELL / Math.abs(dy);
    let edgeX = dx === 0 ? Infinity : ((col + (dx > 0 ? 1 : 0)) * CELL - origin.x) / dx;
    let edgeY = dy === 0 ? Infinity : ((row + (dy > 0 ? 1 : 0)) * CELL - origin.y) / dy;
    while (Math.min(edgeX, edgeY) < FAR) {
      const vertical = edgeX < edgeY;
      const distance = vertical ? edgeX : edgeY;
      if (vertical) {
        col += stepX;
        edgeX += intervalX;
      } else {
        row += stepY;
        edgeY += intervalY;
      }
      if (col < 0 || col >= this.columns || row < 0 || row >= this.rows) break;
      const index = row * this.columns + col;
      const material = this.cells[index];
      if (material) return { distance: Math.max(distance, 0.3), index, material, vertical };
    }
    return undefined;
  }

  canSee(origin: Point, target: Point) {
    const dx = target.x - origin.x;
    const dy = target.y - origin.y;
    const distance = Math.hypot(dx, dy);
    if (distance === 0) return true;
    const hit = this.cast(origin, dx / distance, dy / distance);
    return !hit || hit.distance >= distance;
  }

  render(origin: Point, angle: number, time: number) {
    const forwardX = Math.cos(angle);
    const forwardY = Math.sin(angle);
    const pixels = this.frame.data;
    const floor = this.ground;
    for (let x = 0; x < WIDTH; x++) {
      const side = (x - WIDTH / 2) / FOCAL;
      const dx = forwardX - forwardY * side;
      const dy = forwardY + forwardX * side;
      const hit = this.cast(origin, dx, dy);
      this.depth[x] = hit?.distance ?? FAR;
      const material = hit && materials[hit.material - 1];
      const top = hit && material ? HORIZON - (material.height - EYE_HEIGHT) * FOCAL / hit.distance : HEIGHT;
      const bottom = hit ? HORIZON + EYE_HEIGHT * FOCAL / hit.distance : -1;
      const wallU = hit ? Math.floor(hit.vertical ? origin.y + dy * hit.distance : origin.x + dx * hit.distance) : 0;

      for (let y = 0; y < HEIGHT; y++) {
        let r = 18;
        let g = 13;
        let b = 27;
        let shade = 0.7 + 0.55 * y / HEIGHT;
        if (hit && material && y >= top && y < bottom) {
          const z = Math.max(0, Math.floor((bottom - y) * hit.distance / FOCAL));
          const course = Math.floor(z / 5);
          const seam = z % 5 === 0 || (wallU + course % 2 * 5) % 10 === 0;
          const variation = ((wallU * 19 ^ z * 31) & 7) - 3;
          [r, g, b] = material.color;
          shade = (0.73 + this.illumination[hit.index]) / (1 + hit.distance / 220);
          shade *= (seam ? 0.66 : 1 + variation * 0.025) * (hit.vertical ? 0.9 : 1);
          if (hit.material > 1) {
            if (z >= material.height - 4) shade *= z % 3 === 0 ? 1.6 : 1.18;
            const pane = wallU % 26;
            if (z >= 12 && z <= 20 && pane >= 8 && pane <= 15) {
              const frame = z === 12 || z === 20 || pane === 8 || pane === 12 || pane === 15;
              [r, g, b] = frame ? [67, 45, 54] : [232, 153, 93];
              shade = frame ? 1 : 0.9 + this.illumination[hit.index] * 0.22;
            }
          }
        } else if (y > HORIZON) {
          const distance = planeDistances[y];
          const px = Math.floor(origin.x + dx * distance);
          const py = Math.floor(origin.y + dy * distance);
          if (px >= 0 && px < floor.width && py >= 0 && py < floor.height && distance < FAR) {
            const offset = (py * floor.width + px) * 4;
            r = floor.data[offset];
            g = floor.data[offset + 1];
            b = floor.data[offset + 2];
            shade = (0.79 + this.illumination[this.cell(px, py)]) / (1 + distance / 245);
          }
        } else {
          const distance = planeDistances[y];
          if (distance < FAR) {
            const px = Math.floor(origin.x + dx * distance);
            const py = Math.floor(origin.y + dy * distance);
            const fold = (px >> 3) + ((py >> 4) ^ (px >> 5));
            const variation = ((fold * 29 ^ (py >> 2) * 17) & 15);
            const vein = ((px + (py >> 2) * 7) & 63) < 2;
            r = vein ? 55 : 27 + variation;
            g = vein ? 96 : 25 + variation;
            b = vein ? 118 : 45 + variation * 2;
            shade = 0.95 / (1 + distance / 210);
          }
        }
        const offset = (y * WIDTH + x) * 4;
        pixels[offset] = r * shade;
        pixels[offset + 1] = g * shade;
        pixels[offset + 2] = b * shade;
        pixels[offset + 3] = 255;
      }
    }
    const context = this.texture.context;
    context.putImageData(this.frame, 0, 0);
    context.imageSmoothingEnabled = false;
    const visible = this.sprites.map(sprite => {
      if (sprite.label) sprite.label.hidden = true;
      const dx = sprite.x - origin.x;
      const dy = sprite.y - origin.y;
      return { sprite, distance: dx * forwardX + dy * forwardY, lateral: -dx * forwardY + dy * forwardX };
    }).filter(({ distance }) => distance > 3 && distance < FAR).sort((a, b) => b.distance - a.distance);

    for (const { sprite, distance, lateral } of visible) {
      const scale = FOCAL / distance;
      const center = WIDTH / 2 + lateral * scale;
      const base = HORIZON + (EYE_HEIGHT - sprite.lift) * scale;
      const left = center - sprite.width * scale / 2;
      if (left > WIDTH || left + sprite.width * scale < 0) continue;
      const top = base - sprite.height * scale;
      const start = Math.max(0, Math.ceil(left));
      const end = Math.min(WIDTH, Math.ceil(left + sprite.width * scale));
      // Consecutive unobstructed columns share one canvas draw.
      let run = -1;
      for (let x = start; x <= end; x++) {
        const clear = x < end && distance <= this.depth[x];
        if (clear && run < 0) run = x;
        if (!clear && run >= 0) {
          const sourceStart = Math.max(0, (run - left) / scale);
          const sourceEnd = Math.min(sprite.width, (x - left) / scale);
          context.drawImage(sprite.image, sourceStart, 0, sourceEnd - sourceStart, sprite.height,
            run, Math.round(top), x - run, Math.max(1, Math.round(sprite.height * scale)));
          run = -1;
        }
      }
      const centerVisible = center >= 0 && center < WIDTH && distance < this.depth[Math.floor(center)];
      if (sprite.label && centerVisible && distance < 95 && top > 16) {
        const labelX = Phaser.Math.Clamp(center / WIDTH * 100, 15, 85);
        sprite.label.style.left = `${labelX}%`;
        sprite.label.style.top = `${(top - 4) / HEIGHT * 100}%`;
        sprite.label.hidden = false;
      }
      if (sprite.glow && centerVisible) {
        const radius = Math.max(8, Math.min(40, scale * 12));
        const glowY = top + scale * (sprite.glowOffset ?? 13);
        const glow = context.createRadialGradient(center, glowY, 0, center, glowY, radius);
        glow.addColorStop(0, `rgba(${sprite.glow},${0.22 + 0.035 * Math.sin(time / 160 + sprite.x)})`);
        glow.addColorStop(1, `rgba(${sprite.glow},0)`);
        context.fillStyle = glow;
        context.fillRect(center - radius, glowY - radius, radius * 2, radius * 2);
      }
    }
    this.texture.refresh();
  }
}
