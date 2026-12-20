import * as T from 'three';
import type { Resident } from '../types';
import { box, mesh, palette } from './CavernGeometry';

type Ring = readonly [y: number, width: number, depth: number, forward: number];

function loft(parent: T.Object3D, material: T.Material, rings: readonly Ring[], sides = 8) {
  const vertices: number[] = [];
  const indices: number[] = [];
  for (const [y, width, depth, forward] of rings) {
    for (let k = 0; k < sides; k++) {
      const angle = (k + 0.5) * Math.PI * 2 / sides;
      vertices.push(Math.cos(angle) * width, y, forward + Math.sin(angle) * depth);
    }
  }
  for (let row = 0; row < rings.length - 1; row++) {
    for (let k = 0; k < sides; k++) {
      const a = row * sides + k;
      const b = row * sides + (k + 1) % sides;
      indices.push(a, a + sides, b, b, a + sides, b + sides);
    }
  }
  for (let k = 1; k < sides - 1; k++) {
    const top = (rings.length - 1) * sides;
    indices.push(0, k, k + 1, top, top + k + 1, top + k);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return mesh(parent, geo, material, 0, 0, 0);
}

function fabric(color: T.ColorRepresentation) {
  return new T.MeshStandardMaterial({ color, roughness: 0.91, flatShading: true });
}

const leather = fabric(0x30292b);
const seams = fabric(0x858074);
const pupil = fabric(0x211c28);
const round = new T.CylinderGeometry(0.52, 0.52, 0.32, 9);
const stud = new T.OctahedronGeometry(0.34);

export class HollowResident {
  readonly object = new T.Group();
  workstation?: T.Object3D;
  private readonly torso = new T.Group();
  private readonly arms: T.Group[] = [];
  private readonly wrists: T.Group[] = [];
  private readonly phase: number;

  constructor(private readonly resident: Resident, ground: number) {
    this.phase = resident.x * 0.27;
    const appearance = resident.appearance;
    const style = appearance?.style ?? 'braid';
    const keeper = style === 'beard';
    const coat = fabric(resident.coat);
    const panel = fabric(0x41494b);
    const trim = fabric(0xb69b77);
    const skin = fabric(appearance?.skin ?? '#bc8e75');
    const hair = fabric(appearance?.hair ?? '#241e2e');
    const [width, height] = appearance?.build ?? [1, 1];
    this.object.scale.set(width, height, width);
    this.object.position.set(resident.x, ground, resident.y);
    this.object.add(this.torso);
    const t = this.torso;

    for (const side of [-1, 1]) {
      const leg = new T.Group();
      leg.position.x = side * 0.92;
      leg.position.z = side * 0.14;
      this.object.add(leg);
      loft(leg, panel, [[1.75, 0.53, 0.57, 0], [4.85, 0.62, 0.66, 0.12], [10.4, 0.82, 0.8, 0]]);
      loft(leg, leather, [[0.08, 0.73, 1.15, 0.35], [0.74, 0.77, 1.19, 0.36],
        [1.32, 0.64, 0.88, 0.15], [2.78, 0.64, 0.66, 0]]);
      box(leg, seams, 0, 2.26, 0.65, 0.89, 0.22, 0.16);
    }

    loft(t, panel, [[6.2, 1.96, 1.28, 0], [10.4, 1.66, 1.03, 0], [14.75, 2.47, 1.35, 0],
      [16.4, 2.16, 1.08, 0], [17.12, 0.86, 0.68, 0]]);
    // Two separate lapels and panels expose the legs through the open coat.
    for (const side of [-1, 1]) {
      const flap = loft(t, coat, [[keeper ? 7.6 : 5.3, 0.68, 0.39, 0.88],
        [10.6, 0.74, 0.47, 1.01], [14.85, 1.04, 0.57, 1.0], [16.42, 0.70, 0.3, 0.58]]);
      flap.position.x = side * (keeper ? 0.98 : 1.14);
      flap.rotation.z = side * (keeper ? 0.018 : 0.052);
      const braid = box(t, trim, side * 0.55, 14.2, 1.48, 0.24, 4.38, 0.16);
      braid.rotation.z = side * 0.15;
    }
    loft(t, leather, [[10.0, 1.72, 1.14, 0.05], [10.55, 1.74, 1.16, 0.05]]);
    box(t, palette.metal, 0.16, 10.28, 1.25, 0.69, 0.63, 0.19);
    loft(t, trim, [[16.1, 1.46, 1.17, 0.3], [16.68, 1.35, 0.97, 0.05], [17.31, 1.01, 0.74, 0]]);
    const scarf = box(t, trim, keeper ? -0.75 : 0.62, keeper ? 14.35 : 15.05, 1.63,
      keeper ? 0.83 : 0.55, keeper ? 3.2 : 1.9, 0.24);
    scarf.rotation.z = keeper ? -0.17 : 0.25;

    for (const side of [-1, 1]) {
      const arm = new T.Group();
      arm.position.set(side * 2.08, 16.0, 0);
      arm.rotation.z = side * 0.15;
      t.add(arm);
      this.arms.push(arm);
      loft(arm, coat, [[-3.85, 0.62, 0.61, 0.15], [-2.0, 0.76, 0.70, 0.1],
        [-0.6, 0.91, 0.83, 0], [0.65, 0.65, 0.63, 0]]);
      const wrist = new T.Group();
      wrist.position.set(0, -3.55, 0.16);
      arm.add(wrist);
      this.wrists.push(wrist);
      loft(wrist, panel, [[-3.25, 0.41, 0.42, 0.7], [-2.75, 0.49, 0.5, 0.61], [0.58, 0.63, 0.61, 0.1]]);
      loft(wrist, trim, [[-3.3, 0.42, 0.42, 0.7], [-2.92, 0.47, 0.47, 0.62]]);
      loft(wrist, skin, [[-4.24, 0.29, 0.31, 0.71], [-3.85, 0.44, 0.38, 0.69], [-3.14, 0.38, 0.36, 0.66]]);
    }

    loft(t, skin, [[16.78, 0.67, 0.61, 0], [18.0, 0.78, 0.72, 0.08],
      [18.3, 0.79, 0.73, 0.12]]);
    loft(t, skin, [[17.74, 0.68, 0.76, 0.31], [18.12, 1.14, 0.96, 0.18],
      [19.25, 1.34, 1.12, 0.09], [20.48, 1.31, 1.07, 0.03], [21.37, 0.96, 0.91, -0.04]]);
    loft(t, skin, [[18.73, 0.19, 0.27, 1.09], [19.06, 0.29, 0.33, 1.25], [19.72, 0.18, 0.15, 1.03]]);
    for (const x of [-0.55, 0.55]) {
      box(t, pupil, x, 19.65, 1.055, 0.43, 0.15, 0.16);
      box(t, hair, x, 19.99, 1.039, 0.49, 0.12, 0.17);
    }
    box(t, leather, 0, 18.37, 1.14, 0.53, 0.08, 0.06);

    loft(t, hair, [[keeper ? 20.25 : 19.8, 1.39, 1.02, -0.2],
      [21.23, 1.42, 1.19, -0.08], [22.03, 1.23, 0.92, -0.17],
      [22.32, 0.66, 0.61, -0.2]]);
    if (keeper) {
      loft(t, hair, [[17.76, 0.49, 0.3, 0.97], [18.15, 1.07, 0.47, 0.82], [18.61, 1.02, 0.29, 0.79]]);
      mesh(t, round, palette.metal, 0.98, 13.2, 1.62).rotation.x = Math.PI / 2;
    } else if (style === 'hood') {
      loft(t, coat, [[18.8, 1.64, 0.94, -0.46], [20.4, 1.70, 1.42, -0.26],
        [21.72, 1.56, 1.37, -0.16], [22.9, 0.81, 1.01, -0.48]]);
      for (const sign of [-1, 1]) box(t, trim, sign * 1.54, 19.7, 0.36, 0.17, 3.04, 0.77);
    } else if (style === 'bun') {
      const bun = loft(t, hair, [[21.75, 0.50, 0.65, -0.65], [22.6, 0.76, 0.73, -0.66],
        [23.38, 0.51, 0.52, -0.69]]);
      bun.position.x = 0.35;
      mesh(t, stud, palette.metal, 1.38, 18.82, 0.35);
    } else if (style === 'cropped') {
      const band = box(t, trim, 0, 20.88, 0.88, 2.43, 0.23, 0.29);
      band.rotation.z = -0.10;
      box(t, leather, -1.7, 11.1, 0.98, 1.6, 2.37, 0.71);
    } else {
      const braidEnd = loft(t, hair, [[16.2, 0.21, 0.26, -0.54], [18.1, 0.45, 0.46, -0.76],
        [20.82, 0.69, 0.59, -1.02]]);
      braidEnd.position.x = -0.83;
      mesh(t, stud, palette.metal, -1.29, 18.54, 0.43);
      box(t, leather, 1.67, 9.7, 0.72, 1.57, 1.96, 0.71);
      box(t, palette.metal, 1.69, 10.18, 1.12, 0.65, 0.27, 0.25);
    }

    if (resident.chore) this.addWorkProps(resident.chore);
  }

  private addWorkProps({ kind, heading }: NonNullable<Resident['chore']>) {
    const wrist = this.wrists[1];
    if (kind === 'sweep') {
      box(wrist, leather, 0, -6.0, 0.9, 0.38, 12, 0.42);
      box(wrist, palette.metal, 0, -11.9, 0.9, 2.7, 1.4, 1.2);
      return;
    }
    const station = new T.Group();
    station.rotation.y = Math.PI / 2 - heading;
    station.position.set(this.resident.x + Math.cos(heading) * 8,
      this.object.position.y, this.resident.y + Math.sin(heading) * 8);
    this.workstation = station;
    box(station, palette.fieldstone, 0, 3.25, 0, 8, 6.5, 5);
    box(station, palette.metal, 0, 6.65, 0, 8.6, 0.5, 5.6);
    for (const [x, z] of [[-2.6, 0.9], [0, -1.3], [2.4, 0.4]]) {
      mesh(station, stud, kind === 'tend' ? palette.cyan : palette.amber, x, 7.23, z, 2.0, 2.8, 2.0);
    }
    if (kind === 'tend') box(wrist, palette.metal, 0, -4.4, 1.7, 1.2, 1.5, 2.5);
  }

  updateIdle(time: number, observerX: number, observerY: number, observing: boolean) {
    const breath = Math.sin(time * 1.48 + this.phase);
    this.torso.position.y = breath * 0.07;
    this.torso.rotation.z = Math.sin(time * 0.72 + this.phase) * 0.024;
    for (const [index, wrist] of this.wrists.entries()) wrist.rotation.x = -0.13 + breath * (index ? 0.064 : -0.044);
    const chore = this.resident.chore;
    if (chore && !observing) {
      const cycle = Math.sin(time * (chore.kind === 'sweep' ? 2.8 : 1.65) + this.phase);
      this.object.rotation.y = Math.PI / 2 - chore.heading;
      this.torso.rotation.x = chore.kind === 'sweep' ? 0.10 : 0.26 + cycle * 0.08;
      this.torso.rotation.y = cycle * (chore.kind === 'sweep' ? 0.30 : 0.10);
      this.arms[0].rotation.x = -0.36 - cycle * 0.13;
      this.arms[1].rotation.x = chore.kind === 'sweep' ? -0.15 - cycle * 0.15 : -0.80 - cycle * 0.30;
      this.arms[1].rotation.z = 0.16 + cycle * 0.14;
      return;
    }
    this.torso.rotation.x = this.torso.rotation.y = 0;
    for (const [index, arm] of this.arms.entries()) {
      arm.rotation.x = 0;
      arm.rotation.z = index ? 0.15 : -0.15;
    }
    this.object.rotation.y = Math.atan2(observerX - this.object.position.x, observerY - this.object.position.z);
  }
}
