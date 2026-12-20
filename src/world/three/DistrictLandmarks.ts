import { geodeCrowns } from '../districts';
import * as T from 'three';
import { box, mesh, palette, pillar, rock } from './CavernGeometry';
import { veinTree } from './VeinTree';

const crystal = new T.OctahedronGeometry();
const ring = new T.TorusGeometry(1, 0.065, 6, 32);
const bowl = new T.CylinderGeometry(1, 0.68, 1, 13);
const slate = new T.MeshStandardMaterial({ color: 0x675469, roughness: 0.83, metalness: 0.26 });
const song = new T.MeshStandardMaterial({ color: 0xc481c4, emissive: 0x924399, emissiveIntensity: 0.82, roughness: 0.28 });
const moss = new T.MeshStandardMaterial({ color: 0x63977a, emissive: 0x315e44, emissiveIntensity: 0.5, roughness: 0.92 });

export function districtLandmarks(scene: T.Scene, heightAt: (x: number, z: number) => number) {
  function plinth(x: number, z: number, tint: T.Material, span: number) {
    const y = heightAt(x, z);
    mesh(scene, bowl, palette.fieldstone, x, y + 1.5, z, span, 3, span);
    mesh(scene, bowl, tint, x, y + 3.04, z, span * 0.87, 0.4, span * 0.87);
  }

  function paving(points: readonly (readonly [number, number])[], material: T.Material, width: number) {
    for (let j = 1; j < points.length; j++) {
      const [x0, z0] = points[j - 1];
      const [x1, z1] = points[j];
      const length = Math.hypot(x1 - x0, z1 - z0);
      const count = Math.ceil(length / 11);
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        const x = T.MathUtils.lerp(x0, x1, t);
        const z = T.MathUtils.lerp(z0, z1, t);
        const slab = box(scene, material, x, heightAt(x, z) + 0.46, z, width, 0.37, length / count - 0.6);
        slab.rotation.y = Math.atan2(x1 - x0, z1 - z0);
      }
    }
  }

  function post(x: number, z: number, height: number, tint: T.Material) {
    const y = heightAt(x, z);
    pillar(scene, x, z, y, height, 1.7);
    box(scene, tint, x, y + height, z, 3.2, 2.8, 3.2);
  }

  paving([[473, 755], [495, 851], [455, 905], [500, 989], [515, 1076], [545, 1195]], palette.fieldstone, 20);
  paving([[455, 905], [395, 918], [397, 973], [500, 989], [559, 953], [587, 932]], palette.stone, 12);
  for (const [x, z] of [[392, 856], [579, 856], [402, 985], [604, 1095]]) post(x, z, 17, palette.amber);

  // The bakehouse court is a place to work. A hearth, low tables and drying
  // poles line the path between the occupied houses.
  const hearthX = 538;
  const hearthZ = 1120;
  const base = heightAt(hearthX, hearthZ);
  mesh(scene, bowl, palette.deepStone, hearthX, base + 7, hearthZ, 12, 14, 11);
  box(scene, palette.recess, hearthX, base + 3.6, hearthZ - 10.1, 8, 6, 2);
  box(scene, palette.amber, hearthX, base + 2.8, hearthZ - 11.1, 6, 1.5, 0.8);
  for (const [x, z] of [[505, 1047], [529, 1058], [553, 1108]]) {
    const y = heightAt(x, z);
    for (const side of [-1, 1]) box(scene, palette.cliff, x + side * 4.5, y + 2.1, z, 2.3, 4.2, 4.1);
    box(scene, palette.fieldstone, x, y + 4.55, z, 13, 1, 6.1);
    for (const offset of [-3.8, 0, 3.6]) mesh(scene, bowl, palette.metal, x + offset, y + 5.3, z, 1.45, 0.7, 1.3);
  }

  // Stillwater's landing, a sheltered spore station, and the growers' lanes
  // each give the paths a recognizable destination.
  paving([[1519, 111], [1643, 110], [1684, 114], [1715, 151], [1750, 154]], palette.metal, 14);
  for (const x of [1705, 1720, 1743]) {
    const z = 163;
    post(x, z, 7, palette.cyan);
  }
  paving([[1218, 780], [1248, 871], [1218, 963], [1270, 1040], [1255, 1151]], palette.stone, 10);
  paving([[1571, 783], [1580, 860], [1573, 936], [1599, 990], [1606, 1099]], palette.fieldstone, 13);
  for (const [x, z] of [[1217, 968], [1234, 971], [1244, 981]]) {
    const y = heightAt(x, z);
    mesh(scene, bowl, palette.metal, x, y + 1.5, z, 2.9, 3, 3);
    mesh(scene, crystal, palette.violet, x, y + 4.5, z, 1.25, 3.0, 1.25);
  }

  paving([[1851, 619], [1866, 701], [1866, 829], [1868, 871]], slate, 17);
  for (const z of [701, 766, 831]) {
    for (const x of [1835, 1895]) post(x, z, 25, palette.violet);
    box(scene, palette.cliff, 1865, 24.5 + heightAt(1865, z), z, 64, 3.7, 4);
  }
  for (const [x, z, h] of [[2048, 819, 34], [2124, 898, 50], [2045, 969, 39], [2123, 1059, 54]]) {
    const y = heightAt(x, z);
    mesh(scene, bowl, slate, x, y + h / 2, z, 13, h, 13);
    for (let band = 1; band < 4; band++) mesh(scene, bowl, palette.metal, x, y + h * band / 4, z, 13.6, 1.8, 13.6);
    box(scene, palette.amber, x, y + 8, z - 12, 7, 1.3, 2);
  }
  paving([[2087, 746], [2084, 850], [2078, 957], [2080, 1130]], palette.metal, 17);

  // A spring-fed grove and a stone circuit tie the old Overgrowth to the geodes.
  paving([[2636, 260], [2720, 287], [2846, 270], [2962, 295], [3024, 376], [3045, 511]], palette.stone, 11);
  paving([[3049, 690], [3072, 770], [3101, 857], [3162, 927], [3137, 1002]], slate, 11);
  // Hollow: banked fire bowls and an amber drying court.
  for (const [x, z] of [[455, 963], [545, 985], [488, 1072], [572, 1094], [510, 1184]]) {
    const y = heightAt(x, z);
    plinth(x, z, palette.amber, 10);
    for (let j = 0; j < 5; j++) {
      const angle = j * Math.PI * 0.4;
      mesh(scene, crystal, palette.amber, x + Math.cos(angle) * 7, y + 8, z + Math.sin(angle) * 7, 1.8, 4.1, 1.8);
    }
  }

  // Stillwater: pale standing stones reflected in the inlet.
  for (const [x, z, h] of [[1614, 101, 28], [1638, 82, 44], [1661, 76, 63], [1689, 76, 48], [1715, 95, 31]]) {
    const y = heightAt(x, z);
    rock(scene, x, y + h * 0.36, z, 7, h * 0.65, 10, palette.fieldstone, true);
    mesh(scene, crystal, palette.cyan, x, y + h * 0.64, z, 2.4, 7, 2.4);
  }

  // Glowbeds: stacked green growing bowls, deep enough to hold light.
  for (const [x, z, h] of [[1540, 900, 17], [1625, 911, 24], [1553, 1024, 26], [1650, 1082, 34]]) {
    const y = heightAt(x, z);
    for (let j = 0; j < 3; j++) {
      const radius = 15 - j * 3;
      mesh(scene, bowl, palette.cliff, x, y + h * j / 3, z, radius, 3.5, radius);
      mesh(scene, bowl, moss, x, y + h * j / 3 + 2.1, z, radius * 0.88, 0.35, radius * 0.88);
    }
  }

  // Archive: amethyst-washed niches and repeated shelves.
  for (const x of [1808, 1925]) {
    for (const z of [684, 750, 814, 865]) {
      const y = heightAt(x, z);
      for (const level of [5, 12, 19]) box(scene, slate, x, y + level, z, 8, 1.7, 34);
      for (const edge of [-17, 17]) pillar(scene, x, z + edge, y, 23, 3.2);
      mesh(scene, crystal, palette.violet, x, y + 16, z, 2, 4, 2);
    }
  }

  // Overgrowth: a canopy with living mineral branches.
  for (const [x, z] of [[2810, 187], [2955, 356]]) veinTree(scene, x, heightAt(x, z), z);

  // Upper Conduit: ordered copper hoops and amber gauge lights.
  for (const z of [815, 875, 947, 1025, 1095]) {
    const x = 2077;
    const y = heightAt(x, z);
    mesh(scene, ring, palette.metal, x, y + 36, z, 33, 37, 18);
    box(scene, palette.amber, x + 26, y + 22, z, 3.5, 1.4, 3);
    box(scene, palette.amber, x - 26, y + 22, z, 3.5, 1.4, 3);
  }

  // Geodes: hollow violet crowns surround the pool, with warm cores like bells.
  for (const [x, z, baseWidth, height] of geodeCrowns) {
    const width = baseWidth * 0.62;
    const y = heightAt(x, z);
    rock(scene, x, y + 3, z, width, 8, width, slate, true);
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      const shard = mesh(scene, crystal, i % 2 ? song : palette.violet,
        x + Math.cos(angle) * width * 0.65, y + height * 0.42, z + Math.sin(angle) * width * 0.65,
        width * 0.31, height * (0.36 + i % 3 * 0.13), width * 0.31);
      shard.rotation.set(Math.sin(angle) * 0.35, angle, -Math.cos(angle) * 0.35);
    }
    mesh(scene, crystal, palette.amber, x, y + height * 0.29, z, 3, 7, 3);
  }
  return (time: number) => { song.emissiveIntensity = 0.73 + 0.34 * (0.5 + 0.5 * Math.sin(time / 650)); };
}
