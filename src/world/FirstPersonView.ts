import type { Animal } from '../exploration/Wildlife';
import { creatureTexture } from './art';
import Phaser from 'phaser';
import { CavernBackdrop } from './CavernBackdrop';
import { cottageArt, type CottageArt } from './CottageArt';
import { actorTexture, groundTexture, hangingCrystalTexture, objectTexture, propTexture } from './art';
import type { Building, Interactable, Point, WorldMap } from './types';

const WIDTH = 320;
const HEIGHT = 192;
const FOCAL = 205;
const EYE_HEIGHT = 18;
const CEILING_HEIGHT = 71;
const HORIZON = 87;

const FAR = 570;
const CELL = 4;
const CAVERN_WALL = 1;
const COTTAGE = 2;
const ANCIENT = 3;
const FLOOD = 4;
const materials = [
  { color: [61, 58, 76], height: 66 },
  { color: [111, 63, 70], height: 36 },
  { color: [78, 70, 105], height: 53 },
  { color: [45, 98, 115], height: 15 },
];

interface Billboard extends Point {
  image: CanvasImageSource;
  width: number;
  height: number;
  lift: number;
  glow?: string;
  label?: HTMLElement;
  glowOffset?: number;
  object?: Interactable;
  animal?: Animal;
}

export class FirstPersonView {
  private readonly backdrop = new CavernBackdrop();
  private readonly texture: Phaser.Textures.CanvasTexture;
  private readonly frame: ImageData;
  private readonly depth = new Float32Array(WIDTH);
  private readonly ground: ImageData;
  private readonly elevation: Float32Array;
  private readonly terrainDepth = new Float32Array(WIDTH * HEIGHT);
  private readonly terrainColor = new Int32Array(HEIGHT);
  private readonly terrainShade = new Float32Array(HEIGHT);
  private readonly heightFieldStartX: number;
  private readonly heightFieldStartY: number;
  private readonly heightAt: (x: number, y: number) => number;
  private terrainVisible = false;
  private readonly cells: Uint8Array;
  private readonly buildingCells: Uint16Array;
  private readonly cottages: readonly (CottageArt | undefined)[];
  private readonly buildings: readonly Building[];
  private readonly gateCells: Uint16Array;
  private readonly gateIds: readonly string[];
  private readonly gateMaterials: readonly number[];
  private readonly openGates = new Set<string>();
  private readonly hiddenObjects = new Set<string>();
  private readonly floorDistances = new Float32Array(HEIGHT);
  private focal = FOCAL;
  private readonly illumination: Float32Array;
  private readonly columns: number;
  private readonly rows: number;
  private readonly sprites: Billboard[] = [];

  constructor(scene: Phaser.Scene, map: WorldMap, animals: readonly Animal[] = []) {
    this.texture = scene.textures.createCanvas('first-person', WIDTH, HEIGHT)!;
    this.frame = this.texture.context.createImageData(WIDTH, HEIGHT);
    this.ground = groundTexture(map);
    this.columns = this.ground.width / CELL;
    this.rows = this.ground.height / CELL;
    this.cells = new Uint8Array(this.columns * this.rows);
    this.buildings = map.buildings;
    this.heightFieldStartX = map.heightFieldStartX ?? (map.heightAt ? -Infinity : Infinity);
    this.heightFieldStartY = map.heightFieldStartY ?? Infinity;
    this.heightAt = map.heightAt ?? (() => 0);
    this.elevation = new Float32Array(this.cells.length);
    this.cottages = map.buildings.map(cottageArt);
    this.buildingCells = new Uint16Array(this.cells.length);
    this.gateCells = new Uint16Array(this.cells.length);
    const gates = map.gates ?? [];
    this.gateIds = gates.map(gate => gate.id);
    this.gateMaterials = gates.map(gate => gate.form === 'water' ? FLOOD : ANCIENT);
    this.illumination = new Float32Array(this.cells.length);
    const lights = map.props.filter(prop => prop.kind === 'lantern' || prop.kind === 'crystal');
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.columns; col++) {
        const x = col * CELL + CELL / 2;
        const y = row * CELL + CELL / 2;
        const index = row * this.columns + col;
        this.elevation[index] = this.heightAt(x, y);
        const buildingIndex = map.buildings.findIndex(b => x >= b.x && x < b.x + b.width && y >= b.y && y < b.y + b.height);
        if (buildingIndex >= 0) {
          this.buildingCells[index] = buildingIndex + 1;
          this.cells[index] = map.buildings[buildingIndex].roof === 'ancient' ? ANCIENT : COTTAGE;
        }
        else if (map.groundAt(Math.floor(x / map.tileSize), Math.floor(y / map.tileSize)) === 'wall') {
          this.cells[index] = CAVERN_WALL;
        }
        const gate = gates.findIndex(g => x >= g.x && x < g.x + g.width && y >= g.y && y < g.y + g.height);
        if (gate >= 0) this.gateCells[index] = gate + 1;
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
      this.sprites.push({ ...prop, image: propTexture(prop), width: 36, height: 34, lift: this.heightAt(prop.x, prop.y) - 5, glow });
    }
    for (const [index, point] of (map.ceilingCrystals ?? []).entries()) {
      const purple = index % 3 === 1;
      this.sprites.push({
        ...point, image: hangingCrystalTexture(purple), width: 70, height: 48,
        lift: CEILING_HEIGHT - 35, glow: purple ? '169,117,244' : '67,222,218', glowOffset: 22,
      });
    }
    for (const object of map.interactables ?? []) {
      if (object.kind === 'gate') continue;
      this.sprites.push({ ...object, object, image: objectTexture(object.kind), width: 28, height: 31,
        lift: this.heightAt(object.x, object.y) - 3, glow: object.kind === 'collect' || object.kind === 'mechanism' ? '86,213,207' : undefined });
    }
    for (const animal of animals) {
      this.sprites.push({ x: animal.x, y: animal.y, animal, image: creatureTexture(animal.home.species),
        width: 20, height: 10, lift: 0 });
    }
    const labels = document.querySelector<HTMLElement>('#world-labels')!;
    labels.replaceChildren();
    for (const resident of map.residents) {
      const key = `resident-${resident.id}`;
      actorTexture(scene, key, resident.coat, resident.appearance?.hair ?? '#4b3444', 0, resident.appearance);
      const image = scene.textures.get(key).getSourceImage() as HTMLCanvasElement;
      const label = document.createElement('span');
      label.className = 'world-label';
      label.textContent = resident.dialogue.length ? resident.name : '';
      label.hidden = true;
      labels.append(label);
      this.sprites.push({ ...resident, image, width: 17 * (resident.appearance?.build[0] ?? 1), height: 24 * (resident.appearance?.build[1] ?? 1), lift: this.heightAt(resident.x, resident.y) - 1, label: resident.dialogue.length ? label : undefined });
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
      const gate = this.gateCells[index];
      const material = gate && !this.openGates.has(this.gateIds[gate - 1]) ? this.gateMaterials[gate - 1] : this.cells[index];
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

  openGate(id: string) {
    this.openGates.add(id);
  }

  hideObject(id: string) {
    this.hiddenObjects.add(id);
  }

  showObject(id: string) {
    this.hiddenObjects.delete(id);
  }

  setFov(degrees: number) {
    this.focal = WIDTH / 2 / Math.tan(degrees * Math.PI / 360);
  }

  // Project the height field front to back. Each sample fills only the
  // rows it reveals, so ledges occlude the ravine without a second 3D pass.
  private terrainColumn(x: number, origin: Point, dx: number, dy: number,
    horizon: number, eye: number, limit: number) {
    this.terrainColor.fill(-1);
    let nextRow = HEIGHT - 1;
    let previousHeight = eye - EYE_HEIGHT;
    for (let distance = 3; distance < limit && nextRow >= 0; distance += distance < 120 ? 3 : 6) {
      const px = Math.floor(origin.x + dx * distance);
      const py = Math.floor(origin.y + dy * distance);
      const cell = this.cell(px, py);
      if (cell < 0) break;
      const height = this.elevation[cell];
      const row = Math.max(0, Math.ceil(horizon + (eye - height) * this.focal / distance));
      const cliff = Math.abs(previousHeight - height) > 24;
      previousHeight = height;
      if (row > nextRow) continue;
      const shade = (0.82 + this.illumination[cell]) / (1 + distance / 325);
      const color = (py * this.ground.width + px) * 4;
      for (; nextRow >= row; nextRow--) {
        this.terrainDepth[nextRow * WIDTH + x] = distance;
        this.terrainColor[nextRow] = color;
        this.terrainShade[nextRow] = cliff ? shade * (0.54 + (nextRow % 7) * 0.035) : shade;
      }
    }
  }

  render(origin: Point, angle: number, time: number, pitch = 0, eyeHeight = EYE_HEIGHT) {
    const horizon = Math.round(HORIZON + pitch);
    const focal = this.focal;
    this.terrainVisible = origin.x + FAR > this.heightFieldStartX || origin.y >= this.heightFieldStartY;
    const eye = eyeHeight + this.heightAt(origin.x, origin.y);
    if (this.terrainVisible) this.terrainDepth.fill(Infinity);
    for (let y = Math.max(0, horizon + 1); y < HEIGHT; y++) {
      this.floorDistances[y] = eyeHeight * focal / (y - horizon);
    }
    const forwardX = Math.cos(angle);
    const forwardY = Math.sin(angle);
    const pixels = this.frame.data;
    const floor = this.ground;
    for (let x = 0; x < WIDTH; x++) {
      const side = (x - WIDTH / 2) / focal;
      const dx = forwardX - forwardY * side;
      const dy = forwardY + forwardX * side;
      const hit = this.cast(origin, dx, dy);
      const backdropColumn = this.backdrop.column(angle + Math.atan(side));
      this.depth[x] = hit?.distance ?? FAR;
      const material = hit && materials[hit.material - 1];

      const wallU = hit ? Math.floor(hit.vertical ? origin.y + dy * hit.distance : origin.x + dx * hit.distance) : 0;
      const buildingIndex = hit ? this.buildingCells[hit.index] - 1 : -1;
      const cottage = this.cottages[buildingIndex];
      const face = cottage && (hit?.vertical ? cottage.side : cottage.front);
      const building = this.buildings[buildingIndex];
      const local = face ? Phaser.Math.Clamp(wallU - (hit?.vertical ? building.y : building.x),
        0, face.texture.width - 1) : 0;
      const rockWall = hit?.material === CAVERN_WALL;
      const rockContour = rockWall ? 8 * Math.sin(wallU * 0.076) + 4 * Math.cos(wallU * 0.17) : 0;
      const wallHeight = building?.elevation ?? face?.heightAt[local] ?? (material?.height ?? 0) + rockContour;
      const foundation = hit ? this.elevation[hit.index] : 0;
      const bottom = hit ? horizon + (eye - foundation) * focal / hit.distance : -1;
      const top = hit ? horizon - (wallHeight + foundation - eye) * focal / hit.distance : HEIGHT;
      if (this.terrainVisible) this.terrainColumn(x, origin, dx, dy, horizon, eye, this.depth[x]);

      for (let y = 0; y < HEIGHT; y++) {
        const offset = (y * WIDTH + x) * 4;
        const terrain = this.terrainVisible ? this.terrainColor[y] : -1;
        if (terrain < 0 && (y <= horizon || this.terrainVisible) && (y < top || y >= bottom)) {
          this.backdrop.paintPixel(pixels, offset, backdropColumn, Math.min(y, horizon), horizon);
          continue;
        }
        let r = 18;
        let g = 13;
        let b = 27;
        let shade = 0.7 + 0.55 * y / HEIGHT;
        if (terrain >= 0) {
          r = floor.data[terrain];
          g = floor.data[terrain + 1];
          b = floor.data[terrain + 2];
          shade = this.terrainShade[y];
        } else if (hit && material && y >= top && y < bottom) {
          const z = Math.max(0, Math.floor((bottom - y) * hit.distance / focal));
          const course = Math.floor(z / 5);
          const seam = z % 5 === 0 || (wallU + course % 2 * 5) % 10 === 0;
          const variation = ((wallU * 19 ^ z * 31) & 7) - 3;
          [r, g, b] = material.color;
          shade = (0.73 + this.illumination[hit.index]) / (1 + hit.distance / 220);
          shade *= (seam ? 0.66 : 1 + variation * 0.025) * (hit.vertical ? 0.9 : 1);
          if (face) {
            const row = Math.max(0, face.texture.height - 1 - z);
            const sample = (row * face.texture.width + local) * 4;
            r = face.texture.data[sample];
            g = face.texture.data[sample + 1];
            b = face.texture.data[sample + 2];
            const illuminated = r > 210 && g > 120 && g > b * 1.16;
            shade = illuminated ? 0.92 : (0.90 + this.illumination[hit.index]) /
              (1 + hit.distance / 245) * (hit.vertical ? 0.83 : 1);
          }
          if (rockWall) {
            const ridge = z + Math.floor(4 * Math.sin(wallU * 0.12) + wallU * 0.08);
            const band = ((ridge % 15) + 15) % 15;
            shade = (0.76 + this.illumination[hit.index]) / (1 + hit.distance / 240) *
              (band === 0 ? 0.54 : band < 4 ? 1.24 : 0.90 + variation * 0.045);
            if (band === 2) { g += 11; b += 15; }
          }
          const spire = (building?.elevation ?? 0) >= 90;
          const accent = spire ? z > 38 && z < wallHeight - 8 && wallU % 12 < 2
            : (z === 25 || z === 26) && wallU % 17 < 12;
          if (hit.material === ANCIENT && accent) {
            r = 83; g = 188; b = 179; shade = 0.94;
          }
        } else if (!this.terrainVisible && y > horizon) {
          const distance = this.floorDistances[y];
          const px = Math.floor(origin.x + dx * distance);
          const py = Math.floor(origin.y + dy * distance);
          if (px >= 0 && px < floor.width && py >= 0 && py < floor.height && distance < FAR) {
            const offset = (py * floor.width + px) * 4;
            r = floor.data[offset];
            g = floor.data[offset + 1];
            b = floor.data[offset + 2];
            shade = (0.79 + this.illumination[this.cell(px, py)]) / (1 + distance / 245);
          }
        }
        const range = terrain >= 0 ? this.terrainDepth[y * WIDTH + x] : this.depth[x];
        const haze = this.terrainVisible ? Math.max(0, range - 95) * 0.00115 : 0;
        pixels[offset] = r * shade * (1 - haze) + 35 * haze;
        pixels[offset + 1] = g * shade * (1 - haze) + 54 * haze;
        pixels[offset + 2] = b * shade * (1 - haze) + 66 * haze;
        pixels[offset + 3] = 255;
      }
    }
    const context = this.texture.context;
    context.putImageData(this.frame, 0, 0);
    context.imageSmoothingEnabled = false;
    const visible = this.sprites.map(sprite => {
      if (sprite.animal) {
        sprite.x = sprite.animal.x;
        sprite.y = sprite.animal.y;
        sprite.lift = this.heightAt(sprite.x, sprite.y) + (sprite.animal.home.species === 'glider' ? 8 : 0);
      }
      if (sprite.label) sprite.label.hidden = true;
      const dx = sprite.x - origin.x;
      const dy = sprite.y - origin.y;
      return { sprite, distance: dx * forwardX + dy * forwardY, lateral: -dx * forwardY + dy * forwardX };
    }).filter(({ sprite, distance }) => distance > 3 && distance < FAR && !sprite.animal?.gone &&
      (!sprite.object || !this.hiddenObjects.has(sprite.object.id))).sort((a, b) => b.distance - a.distance);

    for (const { sprite, distance, lateral } of visible) {
      const scale = focal / distance;
      const center = WIDTH / 2 + lateral * scale;
      const base = horizon + (eye - sprite.lift) * scale;
      const left = center - sprite.width * scale / 2;
      if (left > WIDTH || left + sprite.width * scale < 0) continue;
      const top = base - sprite.height * scale;
      const start = Math.max(0, Math.ceil(left));
      const end = Math.min(WIDTH, Math.ceil(left + sprite.width * scale));
      const spriteBottom = Math.min(HEIGHT, Math.round(base));
      const spriteTop = Math.max(0, Math.floor(top));
      let drawn = false;
      context.save();
      context.beginPath();
      for (let x = start; x < end; x++) {
        if (distance > this.depth[x]) continue;
        let clip = spriteBottom;
        if (this.terrainVisible) {
          while (clip > spriteTop && this.terrainDepth[(clip - 1) * WIDTH + x] < distance) clip--;
        }
        if (clip > spriteTop) {
          context.rect(x, spriteTop, 1, clip - spriteTop);
          drawn = true;
        }
      }
      if (drawn) {
        context.clip();
        if (this.terrainVisible) context.globalAlpha = 1 - Math.max(0, distance - 90) * 0.00055;
        context.drawImage(sprite.image, Math.round(left), Math.round(top),
          Math.max(1, Math.round(sprite.width * scale)), Math.max(1, Math.round(sprite.height * scale)));
      }
      context.restore();
      const centerVisible = center >= 0 && center < WIDTH && distance < this.depth[Math.floor(center)];
      if (sprite.label && centerVisible && distance < 95 && top > 16) {
        const labelX = Phaser.Math.Clamp(center / WIDTH * 100, 15, 85);
        sprite.label.style.left = `${labelX}%`;
        sprite.label.style.top = `${(top - 4) / HEIGHT * 100}%`;
        sprite.label.hidden = false;
      }
      if (sprite.glow && centerVisible && drawn) {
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
