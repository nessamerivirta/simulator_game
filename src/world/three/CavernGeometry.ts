import { districtTint } from '../districts';
import * as T from 'three';
import type { WorldMap } from '../types';
import { stoneFinish } from './StoneFinish';

const stone = new T.MeshStandardMaterial({ color: 0x53616b, roughness: 0.96, flatShading: true });
const cliff = new T.MeshStandardMaterial({ color: 0x384950, roughness: 0.98, flatShading: true });
const deepStone = new T.MeshStandardMaterial({ color: 0x293d49, roughness: 1, flatShading: true });
const fieldstone = new T.MeshStandardMaterial({ color: 0x7d7770, roughness: 0.91, flatShading: true });
const metal = new T.MeshStandardMaterial({ color: 0x71624b, roughness: 0.66, metalness: 0.28 });
const recess = new T.MeshStandardMaterial({ color: 0x15282b, roughness: 0.92 });
const amber = new T.MeshStandardMaterial({ color: 0xffc48a, emissive: 0xffa141, emissiveIntensity: 1.65 });
const cyan = new T.MeshStandardMaterial({ color: 0x64bfbd, emissive: 0x26a8a8, emissiveIntensity: 0.65, flatShading: true });
const violet = new T.MeshStandardMaterial({ color: 0x9a8bc1, emissive: 0x6953a9, emissiveIntensity: 0.53, flatShading: true });

stoneFinish(stone, 0.18, 0.025);
stoneFinish(cliff, 0.28, 0.095);
stoneFinish(deepStone, 0.23, 0.085);
stoneFinish(fieldstone, 0.15, 0.017);
stoneFinish(metal, 0.11, 0.028);

export const palette = { stone, cliff, deepStone, fieldstone, metal, recess, amber, cyan, violet };
const cube = new T.BoxGeometry();
const boulder = new T.IcosahedronGeometry(1, 0);
const boulderDetail = new T.IcosahedronGeometry(1, 1);
const column = new T.CylinderGeometry(0.65, 0.93, 1, 7);

export function mesh(parent: T.Object3D, geometry: T.BufferGeometry, material: T.Material,
  x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) {
  const object = new T.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.scale.set(sx, sy, sz);
  object.receiveShadow = material instanceof T.MeshStandardMaterial;
  parent.add(object);
  return object;
}

export function box(parent: T.Object3D, material: T.Material,
  x: number, y: number, z: number, sx: number, sy: number, sz: number) {
  return mesh(parent, cube, material, x, y, z, sx, sy, sz);
}

export function rock(parent: T.Object3D, x: number, y: number, z: number,
  sx: number, sy: number, sz: number, material = cliff, detailed = false) {
  const object = mesh(parent, detailed ? boulderDetail : boulder, material, x, y, z, sx, sy, sz);
  object.rotation.y = Math.sin(x + z) * Math.PI;
  return object;
}

export function pillar(parent: T.Object3D, x: number, z: number, bottom: number, height: number, width: number) {
  return mesh(parent, column, stone, x, bottom + height / 2, z, width, height, width);
}

// Terrain is built as irregular triangles with per-face mineral and path colors.
export function ground(scene: T.Scene, map: WorldMap) {
  const positions: number[] = [];
  const colors: number[] = [];
  const size = map.tileSize;
  const tones = {
    stone: 0x4c5858, path: 0x69625b, bridge: 0x6a6153, wall: 0x31464c,
    water: 0x22484c, chasm: 0x182c34, moss: 0x364f47,
  };
  function vertex(col: number, row: number, faceCol: number, faceRow: number): [number, number, number] {
    const x = col * size + Math.sin(col * 1.71 + row * 2.9) * 3;
    const z = row * size + Math.sin(col * 3.35 + row * 1.2) * 3;
    const terrain = map.groundAt(faceCol, faceRow);
    const sampled = map.groundAt(Math.floor(x / size), Math.floor(z / size));
    const discontinuity = (terrain !== sampled) &&
      (terrain === 'chasm' || sampled === 'chasm' || terrain === 'water' || sampled === 'water');
    const sampleX = discontinuity ? T.MathUtils.clamp(x, faceCol * size + 0.1, (faceCol + 1) * size - 0.1) : x;
    const sampleZ = discontinuity ? T.MathUtils.clamp(z, faceRow * size + 0.1, (faceRow + 1) * size - 0.1) : z;
    return [x, (map.heightAt?.(sampleX, sampleZ) ?? 0) + Math.sin(x * 0.13 + z * 0.11) * 0.46, z];
  }
  // Adjacent tiles share their horizontal edges. Close any exposed vertical
  // face where a wet bank or chasm steps down from the walkable surface.
  function joinEdge(a: [number, number, number], b: [number, number, number],
    c: [number, number, number], d: [number, number, number]) {
    if (Math.max(Math.abs(a[1] - c[1]), Math.abs(b[1] - d[1])) < 0.01) return;
    const edgeColor = new T.Color(0x537981);
    for (const point of [a, b, c, c, b, d, a, c, b, c, d, b]) {
      positions.push(...point);
      colors.push(edgeColor.r, edgeColor.g, edgeColor.b);
    }
  }

  function corner(col: number, row: number, faceCol: number, faceRow: number) {
    const point = vertex(col, row, faceCol, faceRow);
    if (map.groundAt(faceCol, faceRow) === 'water') point[1] -= 2;
    return point;
  }

  for (let row = 0; row < map.rows; row++) {
    for (let col = 0; col < map.columns; col++) {
      const tile = map.groundAt(col, row);
      const points = [corner(col, row, col, row), corner(col, row + 1, col, row),
        corner(col + 1, row, col, row), corner(col + 1, row + 1, col, row)];
      if (col + 1 < map.columns && tile !== map.groundAt(col + 1, row)) {
        joinEdge(points[2], points[3], corner(col + 1, row, col + 1, row), corner(col + 1, row + 1, col + 1, row));
      }
      if (row + 1 < map.rows && tile !== map.groundAt(col, row + 1)) {
        joinEdge(points[1], points[3], corner(col, row + 1, col, row + 1), corner(col + 1, row + 1, col, row + 1));
      }
      const color = new T.Color(tones[tile]);
      const region = districtTint(col, row, map.areas ?? []);
      if (region !== undefined && tile !== 'wall' && tile !== 'water') color.lerp(new T.Color(region), tile === 'path' ? 0.23 : 0.53);
      for (const triangle of [[0, 1, 2], [2, 1, 3]]) {
        const tint = color.clone().multiplyScalar(0.93 + 0.17 * Math.sin(col * 5 + row * 8 + triangle[0]));
        for (const index of triangle) {
          const point = points[index];
          positions.push(...point);
          colors.push(tint.r, tint.g, tint.b);
        }
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const terrain = new T.Mesh(geometry, stoneFinish(new T.MeshStandardMaterial({
    vertexColors: true, roughness: 0.93, flatShading: true,
  }), 0.26, 0.014));
  terrain.receiveShadow = true;
  scene.add(terrain);
}

export function shell(scene: T.Scene, map: WorldMap) {
  const end = map.columns * map.tileSize;
  for (let i = 0; i <= Math.ceil(end / 58); i++) {
    const x = i * 58;
    const north = x > 1340 && x < 1630 ? -52 : 40;
    for (const z of [north + Math.sin(i * 1.4) * 14, map.rows * map.tileSize - 46 + Math.cos(i * 1.3) * 18]) {
      rock(scene, x, 125, z, 66, 207 + Math.sin(i) * 43, 62, i % 3 ? cliff : stone, true);
      rock(scene, x + 17, 18, z, 33, 54, 38, deepStone);
    }
    for (const z of [110, 228, 352, 490, 625, 760, 920, 1080, 1240, map.rows * map.tileSize - 87]) {
      const y = 257 + Math.sin(i * 0.66 + z) * 32 + Math.sin(z / 110) * 48;
      rock(scene, x, y, z, 81, 57, 110, i % 4 === 1 ? stone : deepStone, true);
    }
  }
  for (let i = 0; i < 10; i++) {
    const z = 45 + i * 68;
    rock(scene, 37, 89, z, 75, 151, 59, i % 3 ? cliff : deepStone, true);
    rock(scene, end + 4, 102, z, 75, 181, 59, deepStone, true);
  }
  for (const [x, z, height, width] of [[189, 133, 186, 36], [485, 118, 274, 42],
    [682, 541, 156, 23], [975, 478, 180, 34], [1012, 282, 248, 32], [1266, 79, 194, 27], [1408, 628, 205, 38], [1680, 605, 180, 31]]) {
    rock(scene, x, height * 0.44, z, width, height * 0.65, width, cliff, true);
    rock(scene, x + 9, height * 0.65, z - 7, width * 0.62, height * 0.61, width * 0.7, stone);
  }
}
