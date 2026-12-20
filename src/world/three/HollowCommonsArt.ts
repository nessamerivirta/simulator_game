import { clothMarketShift, washGardenShift } from '../hollowCommons';
import * as T from 'three';
import { box, mesh, palette, rock } from './CavernGeometry';

const soft = (color: number, glow: number) => new T.MeshStandardMaterial({
  color, emissive: glow, emissiveIntensity: 0.31, side: T.DoubleSide, roughness: 0.9,
});
const cloth = [soft(0x9a4969, 0x562940), soft(0xbd8b52, 0x654929), soft(0x4d8c83, 0x285955)];
const brass = new T.MeshStandardMaterial({ color: 0x967253, roughness: 0.72, metalness: 0.38 });
const pool = new T.MeshPhysicalMaterial({
  color: 0x347a76, emissive: 0x173b40, emissiveIntensity: 0.62, roughness: 0.3, clearcoat: 0.72,
});
const trough = new T.CylinderGeometry(1, 0.81, 1, 22);
const rim = new T.TorusGeometry(1, 0.055, 6, 25);
const gem = new T.OctahedronGeometry();

export function hollowCommonsArt(scene: T.Scene, heightAt: (x: number, z: number) => number) {
  const movingCloth: T.Mesh[] = [];
  const waterLights: T.Mesh[] = [];

  const market = new T.Group();
  market.position.x = clothMarketShift;
  const garden = new T.Group();
  garden.position.x = washGardenShift;
  scene.add(market, garden);
  const marketHeight = (x: number, z: number) => heightAt(x + clothMarketShift, z);
  const gardenHeight = (x: number, z: number) => heightAt(x + washGardenShift, z);

  function canopy(x: number, z: number, width: number, depth: number, material: T.Material) {
    const y = marketHeight(x, z);
    for (const dx of [-width / 2, width / 2]) {
      for (const dz of [-depth / 2, depth / 2]) {
        box(market, palette.metal, x + dx, y + 12.5, z + dz, 2.4, 25, 2.4);
      }
    }
    const geometry = new T.PlaneGeometry(width + 4, depth + 5, 12, 9);
    geometry.rotateX(-Math.PI / 2);
    const points = geometry.getAttribute('position');
    for (let i = 0; i < points.count; i++) {
      const px = points.getX(i);
      const pz = points.getZ(i);
      points.setY(i, 2.9 * Math.sin((px / width + 0.5) * Math.PI) + 2.1 * Math.cos(pz * 0.09) - 0.082 * pz);
    }
    geometry.computeVertexNormals();
    mesh(market, geometry, material, x, y + 24, z);
    for (let i = 0; i < 6; i++) {
      const px = x - width * 0.45 + i * width * 0.18;
      const flag = mesh(market, new T.PlaneGeometry(3.2, 6.4 + (i % 3) * 2.2), material,
        px, y + 19.5, z + depth * 0.50);
      movingCloth.push(flag);
    }
  }

  // Three open-sided stalls face the shared market court.
  canopy(648, 823, 43, 26, cloth[0]);
  canopy(700, 842, 35, 29, cloth[1]);
  canopy(676, 896, 40, 23, cloth[2]);
  for (const [x, z] of [[648, 829], [694, 847], [676, 892]]) {
    const y = marketHeight(x, z);
    box(market, palette.cliff, x, y + 2.8, z, 21, 5.6, 8);
    box(market, palette.fieldstone, x, y + 6, z, 23, 1.2, 9);
    for (const offset of [-7, -2, 4, 8]) {
      box(market, cloth[Math.abs(offset) % 3], x + offset, y + 6.9, z, 3.2, 0.6, 5);
    }
  }
  for (const [x, z] of [[625, 859], [716, 867], [654, 910]]) {
    const y = marketHeight(x, z);
    mesh(market, trough, palette.fieldstone, x, y + 1.8, z, 8.5, 3.6, 5.5);
    for (const dx of [-4, 0, 4]) mesh(market, gem, palette.amber, x + dx, y + 5.25, z, 0.75, 1.5, 0.75);
  }

  // Warm pools and a slow wheel give the wash garden a different silhouette.
  function bath(x: number, z: number, radius: number) {
    const y = gardenHeight(x, z);
    mesh(garden, trough, palette.fieldstone, x, y + 1.4, z, radius, 2.8, radius * 0.82);
    mesh(garden, trough, pool, x, y + 2.86, z, radius * 0.94, 0.12, radius * 0.78);
    const ring = mesh(garden, rim, brass, x, y + 2.85, z, radius, radius * 0.82, 2.5);
    ring.rotation.x = Math.PI / 2;
    for (let i = 0; i < 7; i++) {
      const angle = i * 2.4;
      waterLights.push(mesh(garden, gem, palette.cyan,
        x + Math.cos(angle) * radius * 0.63, y + 3.1, z + Math.sin(angle) * radius * 0.48,
        0.85, 0.44, 0.96));
    }
  }
  bath(318, 1131, 24);
  bath(364, 1146, 14);
  bath(314, 1172, 13);
  const x = 299;
  const z = 1112;
  const y = gardenHeight(x, z);
  const wheel = new T.Group();
  wheel.position.set(x, y + 13, z);
  garden.add(wheel);
  mesh(wheel, rim, brass, 0, 0, 0, 12.5, 12.5, 3.0);
  mesh(wheel, rim, palette.metal, 0, 0, 0, 9.7, 9.7, 3);
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5;
    const spoke = box(wheel, palette.metal, Math.cos(angle) * 5.7, Math.sin(angle) * 5.7, 0, 10.8, 0.9, 1.2);
    spoke.rotation.z = angle;
    const paddle = box(wheel, palette.fieldstone, Math.cos(angle) * 12.8, Math.sin(angle) * 12.8, 0, 1.6, 4.1, 4.2);
    paddle.rotation.z = angle;
  }
  mesh(wheel, gem, palette.amber, 0, 0, 0, 1.6, 1.6, 2);
  for (const [px, pz] of [[289, 1128], [308, 1108], [335, 1156], [345, 1171], [379, 1146]]) {
    const floor = gardenHeight(px, pz);
    rock(garden, px, floor + 1.1, pz, 6.7, 3.2, 5.5, palette.cliff, true);
    for (const dx of [-3, 0, 2.5]) mesh(garden, gem, palette.cyan, px + dx, floor + 3, pz, 0.7, 2.1, 1.0);
  }

  return {
    animated: [wheel, ...movingCloth, ...waterLights],
    update(time: number) {
      wheel.rotation.z = time * 0.00052;
      movingCloth.forEach((flag, i) => { flag.rotation.x = Math.sin(time / 570 + i * 0.5) * 0.18; });
      waterLights.forEach((light, i) => { light.scale.y = 0.36 + 0.18 * Math.sin(time / 440 + i * 2); });
    },
  };
}
