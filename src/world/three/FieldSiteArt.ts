import * as T from 'three';
import { fieldSites } from '../fieldSites';
import { box, mesh, palette, rock } from './CavernGeometry';

const crystal = new T.OctahedronGeometry();
const cylinder = new T.CylinderGeometry(1, 1, 1, 12);
const bowl = new T.CylinderGeometry(1, 0.53, 1, 12);
const hoop = new T.TorusGeometry(1, 0.08, 6, 24);
const wood = new T.MeshStandardMaterial({ color: 0x645044, roughness: 0.95 });
const fiber = new T.MeshStandardMaterial({ color: 0x957cad, emissive: 0x6a4384, emissiveIntensity: 0.53, roughness: 0.68 });
const glaze = new T.MeshStandardMaterial({ color: 0x578586, emissive: 0x254751, emissiveIntensity: 0.55, roughness: 0.4 });

export function fieldSiteArt(scene: T.Scene, heightAt: (x: number, y: number) => number) {
  for (const { id, x, y } of fieldSites) {
    const group = new T.Group();
    group.position.set(x, heightAt(x, y), y + 6);
    scene.add(group);

    switch (id) {
      case 'loom':
        for (const sign of [-1, 1]) box(group, wood, sign * 11, 10.1, 0, 3, 20, 3);
        for (const h of [6, 19]) box(group, wood, 0, h, 0, 24, 2, 2);
        for (let i = -8; i <= 8; i += 2) box(group, i % 4 ? fiber : palette.amber, i, 12.5, 0, 0.31, 12, 0.3);
        box(group, fiber, -2, 9.5, 0.4, 12, 5, 0.9);
        break;
      case 'kiln':
        rock(group, 0, 6.8, 1, 17, 15, 15, wood, true);
        box(group, palette.recess, 0, 4.5, -12, 12, 8, 4);
        box(group, palette.amber, 0, 1.8, -14.1, 8, 2, 0.7);
        mesh(group, cylinder, palette.metal, 7, 17, 6, 3, 19, 3);
        for (const [i, offset] of [-14, 11, 17].entries()) mesh(group, bowl, i % 2 ? wood : glaze, offset, 2.2, -15, 3, 4.4, 3);
        break;
      case 'chimes':
      case 'rain-harp':
        for (const side of [-1, 1]) box(group, id === 'chimes' ? wood : palette.cliff, side * 13, 12, 0, 2.1, 24, 2.4);
        box(group, palette.metal, 0, 23, 0, 28, 1, 1.3);
        for (let i = 0; i < 7; i++) {
          const h = 6 + (i % 4) * 2.4;
          const material = id === 'chimes' ? palette.metal : fiber;
          mesh(group, cylinder, material, (i - 3) * 3.2, 18 - h / 2, 0, id === 'chimes' ? 0.8 : 0.31, h, 0.55);
        }
        if (id === 'rain-harp') mesh(group, bowl, glaze, 0, 0.7, 1, 13, 1.4, 7);
        break;
      case 'boat':
        mesh(group, bowl, wood, 0, 1.3, 0, 8, 2.6, 19);
        mesh(group, bowl, palette.recess, 0, 2.73, 0, 6.8, 0.4, 16);
        for (const z of [-8, 1, 9]) box(group, palette.fieldstone, 0, 3.1, z, 10, 0.65, 1.8);
        box(group, wood, 5.7, 3.8, -1, 0.8, 0.8, 23).rotation.y = -0.3;
        break;
      case 'fossil':
        rock(group, 0, 2, 0, 19, 5, 12, palette.fieldstone, true);
        for (let i = -3; i <= 3; i++) {
          mesh(group, crystal, palette.cyan, i * 4.7, 4.25 + 0.45 * Math.cos(i), i % 2 * 4, 2.8, 0.27, 0.8);
          mesh(group, crystal, glaze, i * 4.7 + 2.7, 4.25, i % 2 * 4, 0.4, 0.27, 1.2);
        }
        break;
      case 'spore-nest':
        for (let i = 0; i < 9; i++) {
          const angle = i * 2.399;
          const radius = 4 + i * 1.4;
          rock(group, Math.cos(angle) * radius, 1.6, Math.sin(angle) * radius, 4, 2.7, 3.2, palette.cliff, true);
          mesh(group, crystal, palette.amber, Math.cos(angle) * radius, 2.7, Math.sin(angle) * radius, 1.1, 1.4, 1.1);
        }
        break;
      case 'seed-press':
        box(group, wood, 0, 2.7, 0, 20, 5.4, 10);
        box(group, palette.metal, 0, 9, 3, 2.8, 9, 2.8);
        mesh(group, hoop, palette.metal, 0, 14, 3, 5, 5, 3).rotation.x = Math.PI / 2;
        for (let i = 0; i < 8; i++) mesh(group, bowl, i % 2 ? glaze : wood, (i % 4 - 1.5) * 4, 5.6, 0 - Math.floor(i / 4) * 3, 1.4, 0.65, 1.1);
        break;
      case 'irrigation':
        for (let i = 0; i < 4; i++) {
          mesh(group, bowl, palette.cliff, 0, 1.1 + i * 2.15, i * 10, 9, 2.2 + i * 4.3, 7);
          mesh(group, bowl, glaze, 0, 2.35 + i * 4.3, i * 10, 8.2, 0.2, 6.2);
        }
        break;
      case 'map-table':
        box(group, palette.cliff, 0, 2.7, 0, 19, 5.4, 13);
        box(group, palette.fieldstone, 0, 5.8, 0, 24, 1.7, 16);
        for (const [x, z, w, d] of [[-5, 0, 0.55, 11], [1, 5, 12, 0.55], [6, 1.5, 0.55, 7], [3, -2, 6, 0.55]]) {
          box(group, fiber, x, 6.68, z, w, 0.14, d);
        }
        break;
      case 'sealed-jars':
        box(group, palette.cliff, 0, 5.6, 4, 22, 11.2, 3.1);
        for (let i = 0; i < 6; i++) {
          const level = Math.floor(i / 3) * 5 + 2;
          const x = (i % 3 - 1) * 7;
          mesh(group, bowl, glaze, x, level + 1.5, 0, 2.3, 3, 2.3);
          mesh(group, cylinder, palette.metal, x, level + 3.4, 0, 1.35, 0.8, 1.35);
          box(group, palette.fieldstone, x, level + 1.4, -2, 2, 0.85, 0.25);
        }
        break;
      case 'root-cradle':
        for (let i = 0; i < 6; i++) {
          const side = i % 2 ? -1 : 1;
          const strand = mesh(group, hoop, wood, side * (3 + i), 14 + i * 3, i - 3, 13, 18, 3.5);
          strand.rotation.set(0.16 * side, i * 0.33, side * 0.25);
        }
        for (const side of [-1, 1]) mesh(group, crystal, palette.cyan, side * 11, 18, 1, 1.0, 2.9, 1.15);
        break;
      case 'leaf-mosaic':
        rock(group, 0, 1.6, 0, 16, 3.3, 15, palette.deepStone, true);
        for (let i = 0; i < 9; i++) {
          const angle = i * Math.PI * 2 / 9;
          const leaf = mesh(group, crystal, i < 4 ? glaze : palette.cyan, Math.cos(angle) * 8, 3.2, Math.sin(angle) * 8, 4, 0.5, 1.85);
          leaf.rotation.y = -angle;
        }
        break;
      case 'pump':
        box(group, palette.cliff, 0, 2.8, 0, 16, 5.6, 13);
        for (const x of [-4, 4]) {
          mesh(group, cylinder, palette.metal, x, 10, 0, 2.7, 9, 2.7);
          mesh(group, cylinder, palette.fieldstone, x, 15.1, 0, 1, 4.1, 1);
        }
        box(group, palette.metal, 0, 17.8, 0, 16, 1.1, 1.3).rotation.z = 0.22;
        break;
      case 'counterweight':
        for (const side of [-1, 1]) box(group, palette.cliff, side * 8, 15.5, 0, 3, 31, 3);
        box(group, palette.metal, 0, 30, 0, 19, 3, 4);
        box(group, palette.recess, 0, 12, 0, 9, 13, 6);
        for (const h of [8, 12, 16]) box(group, palette.amber, 0, h, -3.1, 8, 0.75, 0.35);
        break;
      case 'prisms':
        for (const [i, material] of [fiber, palette.amber, glaze].entries()) {
          mesh(group, crystal, material, (i - 1) * 13, 13 + i * 3, i * 5, 5, 13, 4);
          box(group, material, (i - 1) * 13 + 7, 0.21, i * 6 - 8, 4.6, 0.12, 19).rotation.y = 0.37;
        }
        break;
      case 'bell':
        mesh(group, hoop, palette.metal, 0, 13, 0, 13, 17, 3.5);
        mesh(group, bowl, fiber, 0, 15.3, 0, 7, 9, 7).rotation.z = Math.PI;
        mesh(group, crystal, palette.amber, 0, 9.8, 0, 1, 2, 1);
        break;
      case 'rail-memorial':
        for (const x of [-8, 8]) box(group, wood, x, 3.6, 0, 1.2, 7.2, 1.25);
        box(group, palette.metal, 0, 7, 0, 17.5, 0.5, 0.7);
        for (const x of [-5, -1.5, 3.2, 6]) mesh(group, hoop, wood, x, 6.4, 0.3, 0.9, 1.7, 2);
        break;
    }
  }
}
