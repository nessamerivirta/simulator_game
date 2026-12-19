import * as T from 'three';
import { box, mesh, palette, pillar, rock } from './CavernGeometry';
import { veinTree } from './VeinTree';

const ring = new T.TorusGeometry(1, 0.085, 6, 24, Math.PI);
const growth = new T.MeshStandardMaterial({ color: 0x3c5450, roughness: 0.91, flatShading: true });
const inlay = new T.MeshStandardMaterial({ color: 0x7db4a1, emissive: 0x3d7c6f, emissiveIntensity: 0.57 });

function tube(scene: T.Scene, points: readonly (readonly [number, number, number])[],
  width: number, material: T.Material) {
  const shape = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
  mesh(scene, new T.TubeGeometry(shape, 22, width, 7), material, 0, 0, 0);
}

export function finaleArchitecture(scene: T.Scene, heightAt: (x: number, z: number) => number) {
  veinTree(scene, 2331, heightAt(2331, 281), 281);
  // Roots span the basin and attach to the ceiling. Their low ends lie outside the trail.
  for (const [x, z, offset] of [[2073, 153, 0], [2188, 226, 1], [2330, 273, 2], [2440, 191, 3]]) {
    const bottom = heightAt(x + 33, z + 24);
    tube(scene, [[x - 37, 173 + offset * 16, z - 73], [x, 137, z - 34],
      [x - 10, 93, z - 10], [x + 25, 50, z + 6], [x + 33, bottom - 3, z + 24]],
      5.2 + offset * 0.9, growth);
    tube(scene, [[x, 131, z - 29], [x - 5, 96, z - 6], [x + 24, 53, z + 10]],
      0.45, inlay);
  }
  for (const [x, z, height] of [[2107, 152, 72], [2345, 137, 83], [2440, 326, 90], [2514, 184, 115]]) {
    rock(scene, x, height * 0.5, z, 17, height, 14, palette.deepStone, true);
  }
  const arch = mesh(scene, ring, palette.fieldstone, 2405, 48, 228, 34, 27, 21);
  arch.rotation.y = Math.PI / 2;
  const frame = mesh(scene, ring, inlay, 2402.9, 48.5, 228, 30, 25, 9);
  frame.rotation.y = Math.PI / 2;
  for (let x = 2225; x < 2364; x += 16) {
    const z = 337 + Math.sin(x / 44) * 7;
    box(scene, palette.fieldstone, x, heightAt(x, z) + 0.27, z, 15.1, 0.52, 18);
  }

  // The conduit uses the same worn stone, with just enough infrastructure to show its purpose.
  for (const z of [430, 512]) {
    tube(scene, [[1976, 39, z], [2012, 53, z], [2084, 53, z], [2140, 47, z], [2205, 80, z]],
      2.45, palette.metal);
    tube(scene, [[1980, 46, z], [2039, 62, z], [2104, 60, z], [2164, 65, z], [2216, 115, z]],
      0.69, inlay);
    for (const x of [1989, 2047, 2103, 2148, 2190]) {
      pillar(scene, x, z, 0, 44, 4.8);
      box(scene, palette.metal, x, 18, z, 9.5, 1.5, 10.1);
    }
  }
  for (let x = 1980; x < 2224; x += 20) {
    box(scene, palette.stone, x, 0.19, 474, 19.7, 0.43, 62);
  }
  box(scene, palette.fieldstone, 2207, 0.55, 474, 29, 1.13, 61);
  for (const z of [448, 500]) {
    for (const x of [2196, 2218]) {
      pillar(scene, x, z, 0, 8, 2);
    }
    box(scene, palette.metal, 2207, 7, z, 23, 1.2, 1);
    box(scene, inlay, 2207, 1.3, z, 23, 0.53, 1);
  }
}
