import * as T from 'three';
import type { WorldMap } from '../types';
import { villageRoutes } from '../villageRoutes';
import { box, mesh, palette, rock } from './CavernGeometry';

const shard = new T.OctahedronGeometry();
const stem = new T.CylinderGeometry(0.39, 0.95, 1, 6);
const cap = new T.SphereGeometry(1, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2);
const bowl = new T.CylinderGeometry(1, 0.5, 1, 9);
const edge = new T.MeshStandardMaterial({ color: 0x49413c, roughness: 0.97 });
const leaf = new T.MeshStandardMaterial({ color: 0x4c7467, emissive: 0x294f48, emissiveIntensity: 0.32, roughness: 0.85 });
const pathPaint = {
  hollow: [0x9a795d, 0xa58467, 0x8c785f],
  gardens: [0x657973, 0x72877d, 0x657d77],
  shelf: [0x647886, 0x687f8b, 0x748393],
};

export function villageLandscape(scene: T.Scene, map: WorldMap) {
  const height = map.heightAt ?? (() => 0);
  const walkable = (x: number, y: number) => !['wall', 'water', 'chasm'].includes(
    map.groundAt(Math.floor(x / map.tileSize), Math.floor(y / map.tileSize)),
  );
  const regionTile = (x: number, y: number) => map.groundAt(Math.floor(x / 16), Math.floor(y / 16));
  const stoneMaterials = Object.fromEntries(Object.entries(pathPaint).map(([key, colors]) => [
    key, colors.map(color => new T.MeshStandardMaterial({ color, roughness: 0.86 })),
  ])) as Record<keyof typeof pathPaint, T.MeshStandardMaterial[]>;
  const paved = new Set<string>();
  for (const { points, stone } of villageRoutes) {
    for (let j = 1; j < points.length; j++) {
      const a = points[j - 1];
      const b = points[j];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      if (!length) continue;
      const steps = Math.ceil(length / 7);
      const angle = Math.atan2(b.x - a.x, b.y - a.y);
      for (let i = 0; i < steps; i++) {
        const t = (i + 0.5) / steps;
        const x = T.MathUtils.lerp(a.x, b.x, t);
        const z = T.MathUtils.lerp(a.y, b.y, t);
        const key = `${Math.round(x / 5)}:${Math.round(z / 5)}`;
        if (paved.has(key) || regionTile(x, z) === 'bridge') continue;
        paved.add(key);
        const material = stoneMaterials[stone][Math.abs(Math.floor(x * 13 + z * 7)) % 3];
        const rise = height(x + Math.sin(angle) * 2, z + Math.cos(angle) * 2)
          - height(x - Math.sin(angle) * 2, z - Math.cos(angle) * 2);
        const paver = box(scene, material, x, height(x, z) + 0.47, z, 11.6, 0.7, length / steps - 0.17);
        paver.rotation.order = 'YXZ';
        paver.rotation.y = angle;
        paver.rotation.x = -Math.atan2(rise, 4);
      }
    }
  }

  // Crossing approaches used as rest stops by families carrying glowcaps.
  // Leave the central path open and frame the benches with planted rock.
  for (const [x, z, tint] of [[1092, 396, 0], [1153, 312, 1], [1164, 419, 1], [1386, 431, 0]]) {
    if (!walkable(x, z)) continue;
    const floor = height(x, z);
    for (const side of [-1, 1]) box(scene, edge, x + side * 6, floor + 1.15, z, 2.7, 2.3, 4.7);
    box(scene, palette.fieldstone, x, floor + 2.72, z, 17, 1.15, 5);
    for (const [dx, dz, h] of [[-11, 5, 6], [8, 8, 8], [14, 4, 5]]) {
      const px = x + dx, pz = z + dz;
      if (!walkable(px, pz) || regionTile(px, pz) === 'path') continue;
      const y = height(px, pz);
      rock(scene, px, y + 1.7, pz, 6, 3.3, 5, palette.cliff, true);
      mesh(scene, stem, leaf, px, y + h * 0.52, pz, 0.55, h, 0.58);
      mesh(scene, cap, tint ? palette.cyan : palette.violet, px, y + h, pz, 4.3, 1.9, 4.1);
    }
  }

  // Small features line the wider approaches and the back of each settlement.
  // They are kept clear of doors, discoveries, and the pavers.
  const occupied = [...map.props, ...map.residents, ...(map.interactables ?? [])];
  const walls = [...map.buildings, ...(map.gates ?? [])];
  const canPlant = (x: number, z: number) => {
    const tile = regionTile(x, z);
    if (tile === 'bridge' || tile === 'path' || tile === 'wall' || tile === 'water' || tile === 'chasm') return false;
    if (![[-13, 0], [13, 0], [0, -13], [0, 13]].every(([dx, dz]) => walkable(x + dx, z + dz))) return false;
    if (occupied.some(p => (p.x - x) ** 2 + (p.y - z) ** 2 < 27 ** 2)) return false;
    return !walls.some(w => x >= w.x - 15 && x <= w.x + w.width + 15 && z >= w.y - 15 && z <= w.y + w.height + 15);
  };
  const gardens = [[133, 712, 969, 1270], [1000, 187, 1425, 550], [1127, 540, 1745, 1220],
    [1800, 509, 2215, 1150], [1930, 130, 3160, 514], [2930, 693, 3400, 1135]] as const;
  const noise = (x: number, z: number) => 0.5 + 0.5 * Math.sin(x * 0.186 + z * 0.313);
  for (const [region, [x0, z0, x1, z1]] of gardens.entries()) {
    for (let row = z0; row <= z1; row += region === 0 ? 44 : 58) {
      for (let col = x0; col <= x1; col += region === 0 ? 47 : 62) {
        const x = col + (noise(col, row) - 0.5) * 27;
        const z = row + (noise(row, col) - 0.5) * 23;
        if (!canPlant(x, z)) continue;
        const y = height(x, z);
        const f = noise(x, z);
        if (region === 0) {
          if (f > 0.49 && f < 0.63) {
            mesh(scene, bowl, edge, x, y + 1.05, z, 9.5, 2.4, 6);
            mesh(scene, bowl, leaf, x, y + 2.22, z, 8.5, 0.42, 5);
            for (const dx of [-5, 0, 4]) mesh(scene, shard, palette.amber, x + dx, y + 3.05 + f, z, 1.0, 2.05, 0.85);
          } else if (f < 0.25) {
            box(scene, edge, x, y + 1.12, z, 13, 2.45, 5);
            box(scene, palette.fieldstone, x, y + 2.42, z, 14, 0.8, 5.3);
          } else {
            const tint = f > 0.71 ? palette.cyan : palette.violet;
            for (const [dx, dz, h] of [[-8, -2, 4], [0, 0, 8], [5, 6, 5]]) {
              const nx = x + dx;
              const nz = z + dz;
              const level = height(nx, nz);
              rock(scene, nx, level + 0.9, nz, 7, 2.8, 5.8, palette.deepStone, true);
              mesh(scene, stem, leaf, nx, level + h * 0.37, nz, 0.62, h * 0.78, 0.61);
              mesh(scene, cap, tint, nx, level + h * 0.78, nz, h * 0.63, h * 0.22, h * 0.60);
            }
          }
        } else if (region === 3) {
          if (f > 0.45) {
            mesh(scene, bowl, palette.metal, x, y + 4, z, 5.5, 8, 5.5);
            mesh(scene, bowl, edge, x, y + 8.1, z, 5.7, 0.6, 5.7);
          } else {
            for (const dx of [-4, 2]) box(scene, palette.fieldstone, x + dx, y + 1.8, z, 4.7, 3.6, 4.7);
          }
        } else if ((region === 1 || region === 5) && f > 0.4) {
          rock(scene, x, y + 0.7, z, 9, 2.6, 6, palette.deepStone, true);
          for (const [dx, dz, h] of [[-5, 1, 2.8], [0, 0, 5.1], [4, -2, 3.4]]) {
            const shardArt = mesh(scene, shard, region === 5 ? palette.violet : palette.cyan,
              x + dx, y + h * 0.58, z + dz, 1.45, h, 1.3);
            shardArt.rotation.z = dx * 0.12;
          }
        } else {
          const tint = region === 2 || region === 5 ? palette.violet : palette.cyan;
          for (const [dx, dz, h] of [[-5, 2, 3.6], [0, 0, 5 + f * 4], [4, -4, 4.5]]) {
            const zi = z + dz, xi = x + dx;
            const floor = height(xi, zi);
            mesh(scene, stem, leaf, xi, floor + h * 0.4, zi, 0.58, h * 0.8, 0.6);
            mesh(scene, cap, tint, xi, floor + h * 0.8, zi, h * 0.61, h * 0.24, h * 0.63);
          }
          if (f < 0.25) rock(scene, x + 8, y + 1.4, z - 2, 8.2, 3.8, 5, palette.cliff, true);
        }
      }
    }
  }
}
