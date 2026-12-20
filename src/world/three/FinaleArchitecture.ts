import * as T from 'three';
import { box, mesh, palette, pillar, rock } from './CavernGeometry';
import { sign } from './Signage';
import { veinTree } from './VeinTree';

const ring = new T.TorusGeometry(1, 0.085, 6, 24, Math.PI);
const growth = new T.MeshStandardMaterial({ color: 0x3c5450, roughness: 0.91, flatShading: true });
const iron = new T.MeshStandardMaterial({ color: 0x46484a, metalness: 0.54, roughness: 0.68 });
const ochre = new T.MeshStandardMaterial({ color: 0xa18447, roughness: 0.9 });
const inlay = new T.MeshStandardMaterial({ color: 0x7db4a1, emissive: 0x3d7c6f, emissiveIntensity: 0.57 });

function tube(scene: T.Object3D, points: readonly (readonly [number, number, number])[],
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

  // Shallow growing bowls shelter beneath a canopy fed by glowing seepwater.
  const bowl = new T.CylinderGeometry(0.98, 0.62, 1, 13);
  for (const [index, [x, z]] of [[1458, 294], [1510, 286], [1593, 291],
    [1456, 425], [1519, 445], [1604, 420]].entries()) {
    const y = heightAt(x, z);
    const radius = 13 + index % 3 * 3;
    mesh(scene, bowl, palette.fieldstone, x, y + 1.65, z, radius, 3.4, radius * 0.7);
    mesh(scene, bowl, growth, x, y + 3.35, z, radius * 0.91, 0.4, radius * 0.63);
    for (let j = 0; j < 11; j++) {
      const angle = j * 2.4;
      const r = Math.sqrt(j / 11) * radius * 0.84;
      const nx = x + Math.cos(angle) * r;
      const nz = z + Math.sin(angle) * r * 0.64;
      const stalk = 1.2 + j % 4;
      mesh(scene, bowl, growth, nx, y + 3.6 + stalk / 2, nz, 0.45, stalk, 0.45);
      rock(scene, nx, y + 3.6 + stalk, nz, 2.2, 1.0, 2.2, j % 3 === 0 ? palette.violet : palette.cyan, true);
    }
    const crown = y + 65 + index % 3 * 7;
    tube(scene, [[x - 27, crown + 38, z - 7], [x - 10, crown + 16, z], [x, crown, z],
      [x + 7, crown - 16, z + 6]], 1.65, growth);
    tube(scene, [[x + 7, crown - 16, z + 6], [x + 5, y + 15, z + 4], [x + 2, y + 4, z]],
      0.34, index % 2 ? palette.violet : palette.cyan);
  }
  for (const [x, z, height] of [[1441, 282, 54], [1556, 276, 82], [1625, 407, 69], [1460, 448, 49]]) {
    rock(scene, x, height * 0.37, z, 15, height * 0.7, 18, palette.deepStone, true);
  }

  // The archive chain links the winch, the jammed door, and its overhead pulley.
  for (let x = 1825; x < 1887; x += 2.6) {
    const link = mesh(scene, ring, palette.metal, x, 20 - Math.sin(x / 20) * 1.2, 421, 1.5, 1.1, 1);
    link.rotation.x = Math.round(x / 2.6) % 2 ? Math.PI / 2 : 0;
  }
  tube(scene, [[1814, 8, 425], [1826, 20, 421], [1888, 21, 421], [1889, 44, 413]], 0.53, palette.metal);
  box(scene, palette.amber, 1823, 13, 427, 1.6, 2.7, 1.55);
  box(scene, iron, 1820, 1, 433, 9.5, 2, 27);
  for (const offset of [-4, 4]) box(scene, palette.metal, 1819 + offset, 3.2, 441, 1.4, 5, 10);
  tube(scene, [[1940, 8, 445], [1936, 29, 416], [1908, 29, 399], [1899, 26, 359]], 1.6, palette.cyan);

  // The two branches come away from the gate at different heights.
  const height = heightAt(2426, 252);
  tube(scene, [[2390, height + 1, 211], [2407, height + 1, 232], [2425, height + 1, 251],
    [2439, height - 0.5, 271], [2460, height - 2, 286]], 2.6, palette.stone);
  tube(scene, [[2390, height + 2.5, 211], [2407, height + 2.5, 232], [2425, height + 2.5, 251]], 0.85, palette.cyan);
  tube(scene, [[2411, height + 1, 220], [2426, height + 1, 250], [2410, height + 1, 282],
    [2371, height + 1, 308]], 1.5, palette.metal);
  const basin = new T.Group();
  scene.add(basin);
  const basinBottom = heightAt(2460, 286);
  box(scene, palette.deepStone, 2460, basinBottom + 0.2, 286, 21, 0.4, 17);
  for (const side of [-1, 1]) {
    box(scene, palette.fieldstone, 2460 + side * 11, basinBottom + 1.1, 286, 1.8, 2.2, 19);
    box(scene, palette.fieldstone, 2460, basinBottom + 1.1, 286 + side * 9.5, 24, 2.2, 1.8);
  }
  box(basin, inlay, 2460, basinBottom + 0.95, 286, 19, 0.22, 16);
  tube(basin, [[2425, height + 2, 252], [2439, height + 0.6, 271], [2460, basinBottom + 1, 286]], 0.66, inlay);
  basin.visible = false;
  const stairFlow = new T.Group();
  scene.add(stairFlow);
  tube(stairFlow, [[2424, height + 2.6, 251], [2410, height + 2.3, 282], [2371, height + 1.9, 308]], 0.73, palette.cyan);
  box(scene, palette.metal, 2426, height + 4, 252, 9.5, 1.5, 6);
  box(scene, palette.amber, 2426, height + 9.6, 253.8, 1.9, 1.05, 0.75);
  for (const z of [239, 248, 257]) box(scene, palette.cyan, 2421, height + 0.4, z, 2.4, 0.35, 2.4);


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
  // The intake uses welded panels, walkways and surface markings.
  for (let z = 534; z <= 629; z += 13) {
    box(scene, iron, 2085, 0.29, z, 60, 0.56, 12.4);
    for (const x of [2060, 2110]) box(scene, palette.metal, x, 0.62, z, 2.9, 0.24, 11.6);
    box(scene, ochre, 2073, 0.65, z, 1.1, 0.18, 10);
  }
  for (const x of [2054, 2116]) {
    tube(scene, [[x, 7, 534], [x, 9, 561], [x, 32, 588], [x, 44, 617], [x, 44, 634]], 2.8, iron);
    for (const z of [548, 565, 591, 625]) {
      box(scene, iron, x, 16, z, 5, 32, 4);
      box(scene, ochre, x, 11, z, 5.2, 2.5, 4.2);
    }
    box(scene, iron, x, 20, 630, 21, 40, 4);
  }
  const route = [[1955, 469], [1955, 509], [1988, 509], [1988, 440], [2031, 440], [2031, 469], [2150, 469]] as const;
  for (let i = 1; i < route.length; i++) {
    const [x0, z0] = route[i - 1];
    const [x, z] = route[i];
    box(scene, ochre, (x + x0) / 2, 0.49, (z + z0) / 2, Math.abs(x - x0) + 1.5, 0.13, Math.abs(z - z0) + 1.5);
  }
  sign(scene, 1960.5, 19, 463, 27, -Math.PI / 2, 'RESTRICTED', 'FOLLOW YELLOW LINE');
  sign(scene, 2092, 17, 625, 27, Math.PI, 'SURFACE INTAKE', 'WEATHER RECORDS');
  sign(scene, 2105, 16, 532, 21, Math.PI, 'INTAKE BAY', 'AUTHORIZED CREW');
  for (let step = 0; step < 5; step++) {
    box(scene, palette.stone, 1936 + step * 6, step * 0.12, 474, 5.9, 0.3 + step * 0.24, 64);
  }
  const liveCable = [[2126, 7, 456], [2125, 18, 443], [2156, 33, 431], [2205, 67, 430], [2205, 124, 430]] as const;
  const liftCable = [[2128, 5, 458], [2144, 2, 451], [2170, 1.4, 451], [2205, 1.5, 450]] as const;
  tube(scene, liveCable, 0.63, palette.amber);
  tube(scene, liftCable, 0.71, palette.recess);
  const liftPower = new T.Group();
  scene.add(liftPower);
  tube(liftPower, liftCable, 0.79, palette.amber);
  for (const z of [448, 500]) {
    box(liftPower, palette.amber, 2207, 1.75, z, 23, 0.65, 1.15);
  }
  liftPower.visible = false;
  box(scene, palette.fieldstone, 2207, 0.55, 474, 29, 1.13, 61);
  for (const z of [448, 500]) {
    for (const x of [2196, 2218]) {
      pillar(scene, x, z, 0, 8, 2);
    }
    box(scene, palette.metal, 2207, 7, z, 23, 1.2, 1);
    box(scene, inlay, 2207, 1.3, z, 23, 0.53, 1);
  }
  return { basin, stairFlow, liftPower };
}
