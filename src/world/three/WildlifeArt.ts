import * as T from 'three';
import type { Animal } from '../../exploration/Wildlife';
import { mesh, palette } from './CavernGeometry';

const oval = new T.IcosahedronGeometry(1, 1);
const barb = new T.ConeGeometry(1, 1, 5);
const legs = new T.CylinderGeometry(0.35, 0.63, 1, 5);
const shell = new T.MeshStandardMaterial({ color: 0x434456, roughness: 0.57, flatShading: true });
const joint = new T.MeshStandardMaterial({ color: 0x302d38, roughness: 0.89 });
const membrane = new T.MeshStandardMaterial({
  color: 0x3c878c, emissive: 0x23575f, emissiveIntensity: 0.52, side: T.DoubleSide, roughness: 0.51,
});

export class WildlifeArt {
  readonly root = new T.Group();
  private readonly limbs: T.Group[] = [];

  constructor(private readonly animal: Animal) {
    if (animal.home.species === 'glider') {
      mesh(this.root, oval, palette.cyan, 0, 0, 0, 3.4, 1.6, 1.9);
      for (const sign of [-1, 1]) {
        const fin = new T.Group();
        this.root.add(fin);
        this.limbs.push(fin);
        const shape = new T.BufferGeometry().setFromPoints([
          new T.Vector3(1, 0.25, 0), new T.Vector3(-3, 0, 0),
          new T.Vector3(-4.3, -0.75, sign * 6.7), new T.Vector3(1, 0.25, 0),
          new T.Vector3(-4.3, -0.75, sign * 6.7), new T.Vector3(-0.2, 0.22, sign * 4.1),
        ]);
        shape.computeVertexNormals();
        mesh(fin, shape, membrane, 0, 0, 0);
      }
      const tail = mesh(this.root, barb, membrane, -4.7, -0.2, 0, 0.5, 3.9, 0.8);
      tail.rotation.z = Math.PI / 2;
    } else if (animal.home.species === 'lantern-slug') {
      mesh(this.root, oval, membrane, 0, 1.15, 0, 5.2, 1.45, 2.2);
      mesh(this.root, oval, membrane, 3.7, 1.7, 0, 2.1, 1.4, 1.51);
      for (const x of [-2.7, -0.55, 1.55]) {
        mesh(this.root, oval, palette.amber, x, 2.32, 0, 0.85, 0.67, 1.35);
      }
      for (const side of [-1, 1]) {
        const stalk = mesh(this.root, legs, membrane, 4.42, 2.85, side * 0.8, 0.36, 2.15, 0.36);
        stalk.rotation.z = -0.42;
        mesh(this.root, oval, palette.cyan, 4.9, 3.82, side * 0.93, 0.34, 0.36, 0.34);
      }
    } else {
      mesh(this.root, oval, shell, -0.9, 3.4, 0, 5.3, 3.3, 3.7);
      mesh(this.root, oval, joint, 3.9, 2.45, 0, 2.6, 1.7, 2.25);
      for (const row of [-1, 0, 1]) {
        const carapace = mesh(this.root, oval, row === 0 ? palette.violet : shell,
          -2.4 + row * 1.8, 5.2, 0, 1.2, 1.6, 3.14 - Math.abs(row) * 0.4);
        carapace.rotation.z = row * 0.059;
      }
      for (const sign of [-1, 1]) {
        mesh(this.root, oval, palette.amber, 5.55, 2.65, sign * 1.15, 0.35, 0.30, 0.32);
        for (const x of [-3, 0, 2.8]) {
          const leg = new T.Group();
          this.root.add(leg);
          this.limbs.push(leg);
          leg.position.set(x, 2.0, sign * 2.55);
          const thigh = mesh(leg, legs, shell, 0, 0.38, sign * 1.13, 0.85, 2.66, 0.82);
          thigh.rotation.x = sign * 1.23;
          const claw = mesh(leg, legs, joint, -0.38, -0.61, sign * 2.03, 0.65, 2.8, 0.64);
          claw.rotation.x = sign * 0.41;
        }
      }
    }
  }

  update(time: number, ground: number) {
    const { x, y, gone, heading, home } = this.animal;
    this.root.visible = !gone;
    const glider = home.species === 'glider';
    this.root.position.set(x, ground + (glider ? 10.8 + Math.sin(time / 650) * 1.4 : 0), y);
    this.root.rotation.y = -heading;
    if (home.species === 'lantern-slug') this.root.scale.set(1 + Math.sin(time / 330) * 0.12, 1, 1);
    for (const [index, limb] of this.limbs.entries()) {
      if (glider) limb.rotation.x = (index ? -1 : 1) * Math.sin(time / 140) * 0.42;
      else limb.rotation.y = Math.sin(time / 95 + index * 2.17) * 0.23;
    }
  }
}
