import * as T from 'three';
import { terraceCourts } from '../terraceCourts';
import { box, mesh, palette, pillar, rock } from './CavernGeometry';

const bowl = new T.CylinderGeometry(1, 0.72, 1, 14);
const arch = new T.TorusGeometry(1, 0.09, 6, 24, Math.PI);
const dome = new T.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);
const shard = new T.OctahedronGeometry();
const copper = new T.MeshStandardMaterial({ color: 0xad7861, roughness: 0.57, metalness: 0.42 });
const water = new T.MeshStandardMaterial({ color: 0x4b9993, emissive: 0x287a72, emissiveIntensity: 0.74, roughness: 0.23 });
const canvas = [0x9d5269, 0x549489, 0x9a784f].map(color => new T.MeshStandardMaterial({
  color, roughness: 0.89, side: T.DoubleSide,
}));

export function terraceCourtsArt(scene: T.Scene, heightAt: (x: number, z: number) => number) {
  const { bell, water: garden, reeds, sail, story, beds } = terraceCourts;
  const bellY = heightAt(bell.x, bell.y);
  // A stone arch and a copper bell make a landmark visible from the home lane.
  for (const sign of [-1, 1]) {
    const x = bell.x + sign * 27;
    pillar(scene, x, bell.y + 2, heightAt(x, bell.y + 2), 34, 7);
    box(scene, palette.fieldstone, x, bellY + 27, bell.y + 2, 15, 3.5, 14);
    rock(scene, x + sign * 7, bellY + 6, bell.y + 8, 13, 15, 14, palette.cliff, true);
    for (const offset of [-23, 21]) {
      box(scene, palette.fieldstone, bell.x + sign * 27, bellY + 2.4, bell.y + offset, 19, 3.8, 7.5);
    }
  }
  mesh(scene, arch, palette.fieldstone, bell.x, bellY + 34, bell.y + 2, 27, 24, 21);
  const hanger = box(scene, palette.metal, bell.x, bellY + 43, bell.y + 2, 1.6, 18, 1.6);
  hanger.rotation.z = 0.03;
  mesh(scene, bowl, copper, bell.x, bellY + 33, bell.y + 2, 10, 13, 10).rotation.z = Math.PI;
  mesh(scene, shard, palette.amber, bell.x, bellY + 24.9, bell.y + 2, 1.5, 2.8, 1.5);
  for (const x of [bell.x - 19, bell.x + 19]) {
    mesh(scene, bowl, copper, x, bellY + 3, bell.y - 20, 4.5, 2, 4.5);
    mesh(scene, shard, palette.amber, x, bellY + 6, bell.y - 20, 1.2, 2.6, 1.4);
  }

  // The garden and the southern shelter break up the rest of the open slope.
  for (const [i, [dx, dz, span]] of [[-18, -20, 12], [0, -3, 17], [-20, 20, 11], [17, 18, 9]].entries()) {
    const x = garden.x + dx;
    const z = garden.y + dz;
    const y = heightAt(x, z);
    mesh(scene, bowl, palette.fieldstone, x, y + 1.2 + i * 0.27, z, span, 2.5, span * 0.78);
    mesh(scene, bowl, water, x, y + 2.5 + i * 0.27, z, span * 0.90, 0.15, span * 0.70);
    for (const offset of [-0.5, 0, 0.5]) mesh(scene, shard, palette.cyan,
      x + span * offset, y + 2.9 + i * 0.27, z, 0.8, 1.05, 0.65);
  }
  const reedY = heightAt(reeds.x, reeds.y);
  for (const offset of [-22, 22]) pillar(scene, reeds.x + offset, reeds.y, reedY, 20, 2.9);
  for (let i = 0; i < 9; i++) {
    const z = reeds.y - 13 + i * 3.2;
    mesh(scene, arch, i % 2 ? copper : palette.fieldstone, reeds.x, reedY + 18, z, 22, 13, 2.6);
  }
  for (const offset of [-10, 11]) box(scene, palette.fieldstone, reeds.x + offset, reedY + 2.2, reeds.y + 9, 17, 3.5, 6.5);

  const sailY = heightAt(sail.x, sail.y);
  for (const x of [-21, 20]) pillar(scene, sail.x + x, sail.y, sailY, 26, 2.7);
  box(scene, copper, sail.x, sailY + 24, sail.y, 43, 0.8, 1.3);
  for (let i = 0; i < 5; i++) {
    const flag = mesh(scene, new T.PlaneGeometry(5.3, 12 - i % 3 * 1.8), canvas[i % canvas.length],
      sail.x - 15 + i * 7.4, sailY + 17.9, sail.y);
    flag.rotation.y = Math.sin(i * 2.1) * 0.26;
  }
  const storyY = heightAt(story.x, story.y);
  for (let i = -2; i <= 2; i++) {
    const x = story.x + i * 12;
    const height = 14 + (2 - Math.abs(i)) * 4;
    rock(scene, x, storyY + height * 0.52, story.y - 5, 9, height * 0.8, 5, palette.fieldstone, true);
    mesh(scene, shard, i % 2 ? palette.cyan : palette.amber, x, storyY + height * 0.63, story.y - 1.3, 1.6, 4, 1.2);
  }
  const bedY = heightAt(beds.x, beds.y);
  for (const row of [-16, 0, 16]) {
    box(scene, palette.fieldstone, beds.x, bedY + 1.3, beds.y + row, 30, 2.6, 8);
    for (const col of [-11, -5, 2, 10]) {
      const height = 2.6 + Math.cos(col + row) * 0.8;
      box(scene, copper, beds.x + col, bedY + 3, beds.y + row, 0.52, height, 0.52);
      mesh(scene, dome, row === 0 ? palette.amber : palette.cyan, beds.x + col, bedY + 3 + height / 2, beds.y + row, 2.4, 1, 2.4);
    }
  }
}
