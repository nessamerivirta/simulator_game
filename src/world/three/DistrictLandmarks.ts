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
  for (const [x, z, width, height] of [[3040, 798, 17, 31], [3145, 858, 24, 50],
    [3275, 937, 32, 63], [3337, 1014, 20, 45], [3139, 1020, 25, 52]]) {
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
