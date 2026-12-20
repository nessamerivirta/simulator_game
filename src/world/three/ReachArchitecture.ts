import * as T from 'three';
import type { Building, Gate, Interactable, WorldMap } from '../types';
import { box, mesh, palette, pillar, rock } from './CavernGeometry';
import { sign } from './Signage';
import { stoneFinish } from './StoneFinish';

type GroundHeight = (x: number, z: number) => number;
const trim = new T.MeshStandardMaterial({ color: 0x7d8174, roughness: 0.72, flatShading: true });
const inlay = new T.MeshStandardMaterial({ color: 0x76a69a, emissive: 0x287a76, emissiveIntensity: 0.63 });
const portal = new T.TorusGeometry(1, 0.09, 6, 18, Math.PI);
const disc = new T.CylinderGeometry(1, 1, 1, 12);
const pool = new T.MeshPhysicalMaterial({
  color: 0x285e68, emissive: 0x143540, emissiveIntensity: 0.8, roughness: 0.23,
  clearcoat: 0.8, transparent: true, opacity: 0.86,
});
const wheel = new T.TorusGeometry(1, 0.15, 6, 16);
const crystal = new T.OctahedronGeometry();

export function ruin(scene: T.Scene, building: Building, heightAt: GroundHeight) {
  const x = building.x + building.width / 2;
  const z = building.y + building.height / 2;
  const y = Math.min(heightAt(x, z), heightAt(building.x, building.y),
    heightAt(building.x + building.width, building.y + building.height));
  const tall = building.elevation ?? 48;
  if (building.x >= 1420 && building.x <= 1636 && building.y >= 248 && building.y <= 468) {
    // Beds sit among old retaining banks worn down into irregular stone.
    const alongX = building.width >= building.height;
    const length = alongX ? building.width : building.height;
    const count = Math.max(2, Math.ceil(length / 16));
    const stride = length / count;
    for (let i = 0; i < count; i++) {
      const along = (i + 0.5) * stride - length / 2;
      const rise = tall * (0.46 + 0.17 * Math.cos(i * 2.45 + x));
      const px = alongX ? x + along : x;
      const pz = alongX ? z : z + along;
      rock(scene, px, y + rise * 0.51, pz, alongX ? stride * 0.94 : building.width * 0.63,
        rise * 0.84, alongX ? building.height * 0.64 : stride * 0.94, palette.cliff, true);
    }
    return;
  }

  box(scene, palette.cliff, x, y + tall * 0.5 - 2, z, building.width, tall + 4, building.height);
  box(scene, palette.stone, x, y + tall * 0.61, z, building.width + 0.8, 2.4, building.height + 0.8);
  box(scene, palette.fieldstone, x, y + tall - 1.7, z, building.width + 1.1, 3.4, building.height + 1.1);
  const xAxis = building.width >= building.height;
  const length = xAxis ? building.width : building.height;
  const count = Math.max(2, Math.floor(length / 27));
  for (let i = 0; i < count; i++) {
    const offset = (i + 0.5) * length / count - length / 2;
    const px = xAxis ? x + offset : x;
    const pz = xAxis ? z : z + offset;
    box(scene, palette.stone, px, y + tall * 0.44, pz,
      xAxis ? 5 : building.width + 2.5, tall * 0.85, xAxis ? building.height + 2.5 : 5);
  }
  if (tall >= 90) {
    for (const side of [-1, 1]) {
      box(scene, inlay, x + side * (building.width / 2 + 0.07), y + tall * 0.64, z,
        0.45, tall * 0.52, 1.2);
    }
    mesh(scene, crystal, palette.cyan, x, y + tall + 10, z, 3.6, 7.3, 3.6);
  }
}

export function reachGate(scene: T.Scene, gate: Gate, heightAt: GroundHeight) {
  const x = gate.x + gate.width / 2;
  const z = gate.y + gate.height / 2;
  const y = heightAt(x, z);
  const height = gate.elevation ?? 56;
  const door = new T.Group();
  scene.add(door);
  if (gate.form === 'water') {
    box(door, pool, x, y + height / 2, z, gate.width, height, gate.height);
    for (let i = 0; i < 6; i++) {
      box(door, inlay, x + Math.sin(i) * gate.width * 0.27, y + height + 0.06,
        z + gate.height * (i / 6 - 0.42), gate.width * 0.28, 0.12, 0.36);
    }
    return door;
  }
  if (gate.form === 'bulkhead') {
    box(door, palette.recess, x, y + height / 2, z, gate.width, height, gate.height);
    for (const offset of [-0.39, -0.18, 0, 0.18, 0.39]) {
      box(door, palette.metal, x - gate.width / 2 - 0.7, y + height / 2, z + gate.height * offset, 1.8, height, 1.95);
    }
    const face = x - gate.width / 2 - 1.7;
    sign(door, face, y + 23, z, 32, -Math.PI / 2, 'RESTRICTED', 'FLOOD BARRIER');
    for (const side of [-1, 1]) {
      box(door, palette.amber, face, y + 19, z + side * 22, 0.56, 1.9, 6);
      box(scene, palette.metal, x, y + height * 0.52, z + side * (gate.height / 2 - 2), gate.width + 2, height + 10, 4);
    }
    return door;
  }
  if (gate.form === 'shutter') {
    box(door, palette.metal, x, y + height / 2, z, gate.width, height, gate.height);
    for (const offset of [-0.36, -0.12, 0.12, 0.36]) {
      box(door, trim, x + gate.width * offset, y + height / 2, z + gate.height / 2, 1.7, height - 4, 1.1);
    }
    for (const side of [-1, 1]) {
      pillar(scene, x + side * gate.width / 2, z, y, height + 12, 5);
    }
    box(scene, palette.fieldstone, x, y + height + 8, z, gate.width + 9, 8, gate.height + 5);
    return door;
  }
  box(door, palette.cliff, x, y + height / 2, z, gate.width, height, gate.height);
  box(door, palette.metal, x, y + height - 3.5, z, gate.width + 1, 4.2, gate.height);
  for (const sign of [-1, 1]) {
    const face = x + sign * (gate.width / 2 + 0.16);
    for (const offset of [-0.28, 0, 0.28]) {
      box(door, trim, face, y + height / 2, z + gate.height * offset, 0.75, height - 7, 1.85);
    }
    box(door, inlay, face + sign * 0.22, y + height * 0.46, z, 0.58, 1.45, gate.height * 0.75);
    mesh(door, crystal, palette.violet, face + sign * 0.52, y + height * 0.46, z, 0.7, 3.6, 3.4);
  }
  // The headstone remains in place when the slab opens.
  box(scene, palette.fieldstone, x, y + height + 4.3, z, gate.width + 4, 8.6, gate.height + 5);
  return door;
}

export function reachCrossing(scene: T.Scene, map: WorldMap, heightAt: GroundHeight) {
  const size = map.tileSize;
  for (let row = 22; row <= 24; row++) {
    for (let col = 72; col < 90; col++) {
      if (map.groundAt(col, row) !== 'bridge') continue;
      const x = (col + 0.5) * size;
      const z = (row + 0.5) * size;
      const y = heightAt(x, z);
      const flag = box(scene, palette.fieldstone, x, y - 0.71, z, size, 1.8, size);
      flag.rotation.z = Math.atan2(heightAt(x + 8, z) - heightAt(x - 8, z), 16);
      if (row === 23) continue;
      const edge = z + (row === 22 ? -7.5 : 7.5);
      pillar(scene, x, edge, y - 2, 8, 1.9);
      box(scene, palette.metal, x, y + 5.5, edge, 15.8, 1.0, 1.1);
    }
  }
  // The vault’s entrance echoes the stone portals of Lantern Hollow.
  const entrance = mesh(scene, portal, palette.fieldstone, 1429, heightAt(1429, 359) + 32, 359, 29, 22, 23);
  entrance.rotation.y = Math.PI / 2;
  const lining = mesh(scene, portal, inlay, 1426.8, heightAt(1429, 359) + 31.7, 359, 26.4, 20.7, 8);
  lining.rotation.y = Math.PI / 2;
  // An arch frames the landmark from both approaches without changing the route.
  const height = heightAt(1356, 378);
  const arch = mesh(scene, portal, palette.fieldstone, 1356, height + 48, 378, 39, 38, 35);
  arch.rotation.y = Math.PI / 2;
}

// A drowned stone arch gives Stillwater an identifiable, high-contrast shoreline.
export function drownedArch(scene: T.Scene, heightAt: GroundHeight) {
  const x = 1305;
  const z = 124;
  const floor = heightAt(x, z);
  for (const [offset, height] of [[-19, 39], [19, 45]]) {
    rock(scene, x + offset, floor + 11, z, 10, 13, 14, palette.deepStone, true);
    pillar(scene, x + offset, z, floor + 3, height, 7);
    box(scene, palette.metal, x + offset, floor + height * 0.72, z + 4, 1, 21, 0.9);
  }
  mesh(scene, portal, palette.cliff, x, floor + 40, z, 22, 23, 22);
  mesh(scene, portal, inlay, x, floor + 40, z + 2.2, 17.2, 18.5, 6);
}

export function reachCliffs(scene: T.Scene, map: WorldMap) {
  const size = map.tileSize;
  const heightAt = map.heightAt ?? (() => 0);
  const positions: number[] = [];
  const color: number[] = [];
  const tint = new T.Color();
  // Only expose faces that border a route. The inner edge stays aligned with collision.
  const neighbors = [[0, -1, 0, 0, 1, 0], [1, 0, 1, 0, 1, 1],
    [0, 1, 1, 1, 0, 1], [-1, 0, 0, 1, 0, 0]];
  for (let row = 1; row < map.rows - 1; row++) {
    for (let col = 65; col < map.columns - 1; col++) {
      const tile = map.groundAt(col, row);
      if (tile === 'wall' || tile === 'chasm') continue;
      for (const [dx, dz, ax, az, bx, bz] of neighbors) {
        const neighbor = map.groundAt(col + dx, row + dz);
        if (neighbor !== 'wall' && neighbor !== 'chasm') continue;
        const x1 = (col + ax) * size;
        const z1 = (row + az) * size;
        const x2 = (col + bx) * size;
        const z2 = (row + bz) * size;
        const floor = heightAt((col + 0.5) * size, (row + 0.5) * size);
        const down = neighbor === 'chasm';
        const low = down ? -105 : floor - 3;
        const high = down ? floor : floor + (col >= 110 ? 83 : 117);
        const split = low + (high - low) * (0.50 + Math.sin(col * 0.72 + row) * 0.14);
        const drift = down ? 5 : 12;
        const edge1 = down ? high : high + Math.sin(x1 * 0.053 + z1 * 0.07) * 21;
        const edge2 = down ? high : high + Math.sin(x2 * 0.053 + z2 * 0.07) * 21;
        const points = [
          [x1 + dx * (down ? drift : 0), low, z1 + dz * (down ? drift : 0)],
          [x2 + dx * (down ? drift : 0), low, z2 + dz * (down ? drift : 0)],
          [x1 + dx * drift, split, z1 + dz * drift], [x2 + dx * drift, split, z2 + dz * drift],
          [x1 + dx * (down ? 0 : drift * 1.85), edge1, z1 + dz * (down ? 0 : drift * 1.85)],
          [x2 + dx * (down ? 0 : drift * 1.85), edge2, z2 + dz * (down ? 0 : drift * 1.85)],
        ];
        for (const [layer, triangles] of [[0, [0, 1, 2, 1, 3, 2]], [1, [2, 3, 4, 3, 5, 4]]] as const) {
          tint.setHex(down ? 0x314759 : 0x394857)
            .multiplyScalar(0.82 + layer * 0.16 + Math.sin(col * 1.8 + row) * 0.11);
          for (const index of triangles) {
            positions.push(...points[index]);
            color.push(tint.r, tint.g, tint.b);
          }
        }
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geo.computeVertexNormals();
  const surface = stoneFinish(new T.MeshStandardMaterial({
    vertexColors: true, flatShading: true, side: T.DoubleSide, roughness: 0.95,
  }), 0.32, 0.10);
  const walls = new T.Mesh(geo, surface);
  walls.receiveShadow = true;
  scene.add(walls);
}

export function reachObject(scene: T.Scene, object: Interactable, heightAt: GroundHeight) {
  const { x, y: z } = object;
  const y = heightAt(x, z);
  const group = new T.Group();
  scene.add(group);

  if (object.kind === 'gate') return group;
  if (object.kind === 'inspect' && object.form === 'plant') {
    for (let i = 0; i < 7; i++) {
      const a = i * 2.399;
      const frond = mesh(group, crystal, palette.cyan, x + Math.cos(a) * 1.6, y + 3.0, z + Math.sin(a) * 1.6,
        0.51, 3.1 + (i % 3) * 0.45, 1.25);
      frond.rotation.set(0.37 * Math.sin(a), a, 0.55 * Math.cos(a));
    }
    return group;
  }
  if (object.kind === 'collect') {
    mesh(group, crystal, palette.cyan, x, y + 2.4, z, 1.3, 2.3, 1.3);
    return group;
  }
  const mechanism = object.kind === 'mechanism';
  if (mechanism) {
    if (object.form === 'rock') {
      rock(group, x, y + 3.2, z, 5, 6.4, 5.2, palette.fieldstone);
      return group;
    }
    mesh(group, disc, palette.stone, x, y + 3.5, z, 5.7, 7, 5.7);
    if (object.form === 'winch') {
      const drum = mesh(group, disc, palette.metal, x, y + 5.4, z, 3, 6.2, 3);
      drum.rotation.z = Math.PI / 2;
    }
    if (object.form === 'winch' || object.form === 'valve') {
      mesh(group, wheel, palette.metal, x, y + 8.6, z, 4.1, 4.1, 3.2);
      box(group, palette.metal, x, y + 8.6, z, 8, 0.9, 0.9);
      box(group, palette.metal, x, y + 8.6, z, 0.9, 8, 0.9);
    } else if (object.form === 'switch') {
      box(group, palette.metal, x, y + 7, z, 7.5, 5, 2.4);
      const handle = box(group, inlay, x, y + 9, z + 1.35, 0.85, 3.1, 1.1);
      handle.rotation.z = -0.6;
      box(group, palette.amber, x - 2.2, y + 7.6, z + 1.25, 0.9, 0.95, 0.52);
      box(group, palette.recess, x + 2.1, y + 7.6, z + 1.28, 0.9, 0.95, 0.52);
    } else {
      const organ = mesh(group, portal, palette.metal, x, y + 7.3, z, 2.9, 2.9, 3);
      organ.rotation.y = Math.PI / 2;
    }
  } else {
    rock(group, x, y + 2.5, z, 4.9, 3.7, 3.9, palette.fieldstone);
    const tablet = box(group, palette.metal, x, y + 6.7, z, 4.8, 0.65, 3.7);
    tablet.rotation.z = -0.15;
  }
  mesh(group, crystal, mechanism ? palette.cyan : palette.amber,
    x, y + (mechanism ? 11 : 7.25), z, 0.85, 0.6, 1.75);
  return group;
}
