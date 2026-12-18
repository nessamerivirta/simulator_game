import * as T from 'three';
import type { Building, WorldMap } from '../types';
import { stoneFinish } from './StoneFinish';
import { box, mesh, palette, pillar, rock } from './CavernGeometry';

const archShape = new T.Shape();
archShape.moveTo(-1, 0);
archShape.lineTo(1, 0);
archShape.lineTo(1, 1);
archShape.absarc(0, 1, 1, 0, Math.PI, false);
archShape.lineTo(-1, 0);
const archFace = new T.ShapeGeometry(archShape, 9);
const canopy = new T.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);
const ring = new T.TorusGeometry(1, 0.12, 5, 15, Math.PI);
const fullRing = new T.TorusGeometry(1, 0.10, 6, 24);
const chimney = new T.CylinderGeometry(0.65, 1, 1, 7);
const tile = new T.CylinderGeometry(1, 1, 1, 6);

export function dwelling(scene: T.Scene, building: Building, heightAt: (x: number, y: number) => number) {
  const x = building.x + building.width / 2;
  const z = building.y + building.height / 2;
  const floor = heightAt(x, z);
  const sx = building.width * 0.47;
  const sz = building.height * 0.52;
  const front = building.y + building.height;
  const back = building.y;
  const wall = building.roof === 'copper' ? palette.fieldstone : palette.stone;

  rock(scene, x, floor + 12, z, sx * 1.17, 26, sz, wall, true);
  mesh(scene, canopy, wall, x, floor + 24, z, sx * 1.14, 33, sz * 0.98);
  rock(scene, x - sx * 0.57, floor + 28, z - 7, sx * 0.57, 32, sz * 0.73, palette.cliff, true).castShadow = true;
  rock(scene, x + sx * 0.67, floor + 22, z - sz * 0.45, sx * 0.37, 26, sz * 0.55, palette.cliff);
  mesh(scene, chimney, palette.cliff, x - sx * 0.55, floor + 54, z - sz * 0.3, 5, 35, 5);
  mesh(scene, chimney, palette.metal, x - sx * 0.55, floor + 70, z - sz * 0.3, 6, 4, 6);

  for (const [face, direction] of [[front, 1], [back, -1]]) {
    const base = heightAt(x, face);
    const facade = new T.Group();
    facade.position.set(x, base, face);
    facade.rotation.y = direction === 1 ? 0 : Math.PI;
    scene.add(facade);
    // Stone portal, recessed door, and inset amber windows.
    mesh(facade, archFace, palette.fieldstone, 0, 0, 0.6, 12, 15, 1);
    mesh(facade, archFace, palette.recess, 0, 0.2, 0.9, 8, 12, 1);
    mesh(facade, ring, palette.metal, 0, 12.3, 1.05, 8, 12, 1);
    mesh(facade, ring, palette.fieldstone, 0, 14.2, 0.94, 11, 14, 1);
    for (const side of [-1, 1]) {
      box(facade, palette.fieldstone, side * 10.1, 7.5, 0.9, 2.0, 15, 1.8);
      box(facade, palette.metal, side * 8.6, 8.0, 1.66, 0.4, 15, 0.43);
    }
    box(facade, palette.fieldstone, 0, 0.5, 2, 22, 1.5, 5);
    box(facade, palette.amber, 2, 13, 1.25, 0.8, 4.5, 0.7);
    for (const side of [-1, 1]) {
      const px = sx * 0.57 * side;
      mesh(facade, archFace, palette.recess, px, 12, -3, 7, 7, 1);
      mesh(facade, archFace, palette.amber, px, 13, -2.7, 4.8, 5.2, 1);
      box(facade, palette.metal, px, 17.5, -2.48, 0.6, 9.5, 0.6);
      box(facade, palette.fieldstone, px, 12, -1.9, 13.5, 1.2, 3.5);
    }
    for (const side of [-1, 1]) {
      rock(facade, side * sx * 0.81, 13, -6, 11, 24, 10, palette.cliff);
    }
  }
  for (const direction of [-1, 1]) {
    const gallery = new T.Group();
    gallery.rotation.y = direction * Math.PI / 2;
    gallery.position.set(direction > 0 ? building.x + building.width - 1 : building.x + 1,
      floor, z + sz * 0.1);
    scene.add(gallery);
    for (const offset of [-15, 15]) {
      mesh(gallery, archFace, palette.fieldstone, offset, 6, 0, 7.3, 10, 1);
      mesh(gallery, archFace, palette.recess, offset, 7.5, 0.15, 5.2, 8.5, 1);
      mesh(gallery, archFace, palette.amber, offset, 9.2, 0.32, 3.8, 6.5, 1);
      box(gallery, palette.metal, offset, 14.5, 0.5, 0.7, 11, 0.7);
      box(gallery, palette.fieldstone, offset, 7, 1.4, 12, 1.5, 2.8);
    }
  }
}

export function crossing(scene: T.Scene, heightAt: (x: number, y: number) => number) {
  for (let x = 672; x <= 815; x += 8) {
    const y = heightAt(x, 388);
    const deck = box(scene, palette.fieldstone, x, y + 0.36, 388, 8, 1.2, 42);
    deck.rotation.z = Math.atan2(heightAt(x + 4, 388) - heightAt(x - 4, 388), 8);
    if ((x - 672) % 16 === 0) {
      for (const z of [368, 408]) {
        pillar(scene, x, z, y - 3, 10, 1.8);
        box(scene, palette.metal, x + 4, y + 6, z, 15.9, 1.1, 1.2);
      }
    }
  }
}

export function stairway(scene: T.Scene, heightAt: (x: number, y: number) => number) {
  for (let z = 230; z < 343; z += 5) {
    const y = heightAt(464, z);
    box(scene, palette.fieldstone, 464, y + 0.4, z, 39, 2.4, 5.1);
    if (z % 20 === 10) {
      pillar(scene, 443, z, y - 1, 5, 2);
      pillar(scene, 485, z, y - 1, 5, 2);
    }
  }
}

export function beacon(scene: T.Scene, heightAt: (x: number, y: number) => number) {
  const x = 650;
  const base = heightAt(x, 392);
  for (const z of [345, 440]) {
    rock(scene, x, base + 27, z, 16, 43, 13, palette.cliff, true);
    pillar(scene, x, z, base + 18, 54, 6);
  }
  const span = mesh(scene, ring, palette.fieldstone, x, base + 45, 392, 48, 38, 48);
  span.rotation.y = Math.PI / 2;
  span.castShadow = true;
  const crown = mesh(scene, fullRing, palette.metal, x - 1, base + 76, 392, 13, 13, 11);
  crown.rotation.y = Math.PI / 2;
  const signal = palette.cyan.clone();
  const core = mesh(scene, new T.OctahedronGeometry(), signal, x - 1, base + 76, 392, 5, 10, 5);
  core.rotation.y = 0.6;
  for (let i = 0; i < 9; i++) {
    const z = 359 + i * 8;
    mesh(scene, tile, palette.fieldstone, x - 5, heightAt(x - 5, z) + 0.24, z, 5.5, 0.6, 4.2);
  }
  return signal;
}

export function shadows(scene: T.Scene, map: WorldMap, gradient: T.Texture) {
  const material = new T.MeshBasicMaterial({
    map: gradient, color: 0x071018, transparent: true, opacity: 0.6, depthWrite: false,
  });
  const plane = new T.PlaneGeometry(1, 1);
  function contact(x: number, z: number, width: number, depth: number) {
    const shadow = mesh(scene, plane, material, x, (map.heightAt?.(x, z) ?? 0) + 0.46, z, width, depth, 1);
    shadow.rotation.x = -Math.PI / 2;
  }
  for (const building of map.buildings) {
    if (building.x > 1050) continue;
    contact(building.x + building.width / 2, building.y + building.height / 2,
      building.width * 1.65, building.height * 1.7);
  }
  for (const prop of map.props) {
    if (prop.x < 1050 && (prop.kind === 'lantern' || prop.kind === 'ruin')) contact(prop.x, prop.y, 24, 21);
  }
}

export function plaza(scene: T.Scene, heightAt: (x: number, y: number) => number) {
  const pos: number[] = [];
  const colors: number[] = [];
  const worn = new T.Color();
  function course(x: number) { return 387 + Math.sin((x - 371) / 77) * 4.2; }
  for (let x = 373; x < 640; x += 13) {
    for (let row = 0; row < 3; row++) {
      const px = x + (row === 1 ? 6.5 : 0);
      const z = course(px) + (row - 1) * 11.6;
      const corners = [[px + 0.4, z - 5.6], [px + 12.6, z - 5.6],
        [px + 0.4, z + 5.6], [px + 12.6, z + 5.6]];
      const tint = worn.setHex(row === 1 ? 0x657377 : 0x776b64)
        .multiplyScalar(0.94 + Math.sin(px * 2.2 + row) * 0.07);
      for (const index of [0, 2, 1, 1, 2, 3]) {
        const [u, v] = corners[index];
        pos.push(u, heightAt(u, v) + 0.55, v);
        colors.push(tint.r, tint.g, tint.b);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const surface = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.87 });
  const paving = new T.Mesh(geo, stoneFinish(surface, 0.18, 0.009));
  paving.receiveShadow = true;
  scene.add(paving);
}
