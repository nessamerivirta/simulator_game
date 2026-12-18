import * as T from 'three';
import type { Point, Prop, WorldMap } from '../types';
import { box, ground, mesh, palette, pillar, rock, shell } from './CavernGeometry';
import { HollowAtmosphere } from './HollowAtmosphere';
import { batchSettlement } from './batch';
import { beacon, crossing, dwelling, plaza, shadows, stairway } from './HollowArchitecture';

const head = new T.IcosahedronGeometry(1, 1);
const cap = new T.SphereGeometry(1, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2);
const shard = new T.CylinderGeometry(0.23, 0.79, 1, 5);
const tip = new T.ConeGeometry(0.41, 0.67, 5);
const cone = new T.ConeGeometry(1, 1, 7);
const stem = new T.CylinderGeometry(0.36, 0.81, 1, 6);
const glass = new T.OctahedronGeometry(1);
const skin = new T.MeshStandardMaterial({ color: 0xbb9381, roughness: 0.95 });
const cloth = new T.MeshStandardMaterial({ color: 0x343543, roughness: 0.96 });
const foliage = new T.MeshStandardMaterial({
  color: 0x69c4ab, emissive: 0x268e7a, emissiveIntensity: 1.05, roughness: 0.83, flatShading: true,
});
const stems = new T.MeshStandardMaterial({ color: 0x445d54, roughness: 0.92, flatShading: true });

function glowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const context = canvas.getContext('2d')!;
  const halo = context.createRadialGradient(32, 32, 1, 32, 32, 32);
  halo.addColorStop(0, 'rgba(255,255,255,0.82)');
  halo.addColorStop(0.25, 'rgba(255,255,255,0.23)');
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = halo;
  context.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(canvas);
}

export class HollowView {
  private readonly renderer: T.WebGLRenderer;
  private readonly scene = new T.Scene();
  private readonly camera = new T.PerspectiveCamera(54, 1, 0.45, 1540);
  private readonly labels = document.querySelectorAll<HTMLElement>('#world-labels .world-label');
  private readonly viewHost = document.querySelector<HTMLElement>('.game-frame')!;
  private readonly labelHost = document.querySelector<HTMLElement>('#world-labels')!;
  private readonly targets = new Map<string, T.Object3D>();
  private readonly residents: { object: T.Group; index: number }[] = [];
  private readonly look = new T.Vector3();
  private readonly projected = new T.Vector3();
  private lastFrame = '';
  private previousTick = 0;
  private slowTicks = 0;
  private pixelBudget = 1050000;
  private readonly halo = glowTexture();
  private readonly atmosphere: HollowAtmosphere;
  private readonly heightAt: (x: number, y: number) => number;
  private width = 0;
  private height = 0;

  constructor(map: WorldMap) {
    this.heightAt = map.heightAt ?? (() => 0);
    this.renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.domElement.className = 'hollow-view';
    this.renderer.domElement.hidden = true;

    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    this.scene.background = new T.Color(0x101a34);
    this.scene.fog = new T.FogExp2(0x233555, 0.00195);
    this.scene.add(new T.HemisphereLight(0x6daac9, 0x704674, 1.06));

    const shaft = new T.DirectionalLight(0x66c7d9, 1.5);
    shaft.position.set(550, 170, 265);
    shaft.target.position.set(431, 0, 400);
    this.scene.add(shaft, shaft.target);
    this.light(466, 33, 398, 0xffac62, 3350, 170);
    this.light(621, 53, 408, 0xffb474, 4250, 205);
    this.light(292, 49, 369, 0xffbc85, 3700, 183);
    this.light(690, 96, 352, 0x69cdd7, 5300, 225);
    this.light(826, 43, 389, 0xffae66, 3800, 220);
    this.light(576, 75, 414, 0xb575ef, 5600, 190);
    // Several depth-separated wisps soften the crossing and its far rock face.
    this.wisp(575, 8, 427, 0x629eab, 175, 37, 0.19);
    this.wisp(702, 22, 370, 0x8b77c7, 170, 61, 0.35);
    this.wisp(779, 63, 337, 0x9381d4, 185, 87, 0.31);
    this.wisp(862, 24, 426, 0x74c9cf, 226, 58, 0.3);
    this.wisp(987, 80, 382, 0x8e88ce, 240, 110, 0.32);
    this.glow(649, 76, 392, 0x62dbd6, 46, 0.40);

    ground(this.scene, map);
    shell(this.scene);
    shadows(this.scene, map, this.halo);
    stairway(this.scene, this.heightAt);
    crossing(this.scene, this.heightAt);
    beacon(this.scene, this.heightAt);
    plaza(this.scene, this.heightAt);

    for (const building of map.buildings) {
      if (building.x < 1080) dwelling(this.scene, building, this.heightAt);
    }
    for (const prop of map.props) if (prop.x < 1110) this.prop(prop);
    for (const [x, z, height, size] of [[292, 360, 135, 8], [451, 307, 151, 9], [586, 414, 148, 10],
      [722, 384, 156, 10], [821, 325, 142, 8], [958, 481, 139, 6], [656, 526, 142, 11]]) {
      rock(this.scene, x, height + 27, z, size * 2.8, 41, size * 2, palette.cliff, true);
      const hanging = mesh(this.scene, cone, palette.cliff, x, height + 9, z, size, 47, size);
      hanging.rotation.z = Math.PI;
      this.crystals(x + size * 0.8, height + 6, z, size * 0.82, x % 2 === 0, true);
    }
    for (const [x, z, scale] of [[356, 420, 10], [402, 416, 8], [491, 343, 10],
      [642, 472, 16], [660, 506, 17], [897, 474, 13], [665, 282, 11], [262, 422, 16]]) {
      this.fungi(x, this.heightAt(x, z), z, scale);
    }

    map.residents.forEach((resident, index) => {
      if (resident.x > 1080) return;
      const group = new T.Group();
      group.position.set(resident.x, this.heightAt(resident.x, resident.y), resident.y);
      const coat = new T.MeshStandardMaterial({ color: resident.coat, roughness: 0.95 });
      mesh(group, stem, coat, 0, 9, 0, 4.8, 14, 3.8);
      mesh(group, head, skin, 0, 17.5, 0, 3.4, 3.7, 3.3);
      mesh(group, cap, cloth, 0, 18.8, 0, 3.9, 3, 3.7);
      mesh(group, stem, palette.metal, 0, 13.8, 0, 3.4, 2.3, 3.4);
      for (const x of [-1.05, 1.05]) {
        box(group, cloth, x, 18, 3, 0.55, 0.52, 0.45);
      }
      box(group, cloth, -1.5, 2.3, 0, 1.7, 4.6, 2.1);
      box(group, cloth, 1.5, 2.3, 0, 1.7, 4.6, 2.1);
      this.scene.add(group);
      this.residents.push({ object: group, index });
    });
    for (const object of map.interactables ?? []) {
      if (object.x > 1080) continue;
      const y = this.heightAt(object.x, object.y);
      box(this.scene, palette.fieldstone, object.x, y + 3.8, object.y, 8, 7.6, 7);
      const mark = mesh(this.scene, glass, object.kind === 'collect' ? palette.cyan : palette.amber,
        object.x, y + 8.6, object.y, 3, 1, 2.5);
      this.targets.set(object.id, mark);
    }
    this.atmosphere = new HollowAtmosphere(this.scene, map);
    batchSettlement(this.scene, new Set([...this.targets.values(), ...this.residents.map(r => r.object)]));
    this.viewHost.insertBefore(this.renderer.domElement, this.viewHost.querySelector('.top-hud'));
  }

  private light(x: number, y: number, z: number, color: number, energy: number, distance: number) {
    const light = new T.PointLight(color, energy, distance);
    light.position.set(x, y, z);
    this.scene.add(light);
  }

  private glow(x: number, y: number, z: number, color: number, size: number, opacity: number) {
    const sprite = new T.Sprite(new T.SpriteMaterial({
      map: this.halo, color, transparent: true, opacity, depthWrite: false,
      blending: T.AdditiveBlending, fog: true,
    }));
    sprite.position.set(x, y, z);
    sprite.scale.set(size, size, 1);
    this.scene.add(sprite);
  }

  private wisp(x: number, y: number, z: number, color: number, width: number, height: number, opacity: number) {
    const mist = new T.Sprite(new T.SpriteMaterial({
      map: this.halo, color, transparent: true, opacity, depthWrite: false,
      blending: T.AdditiveBlending, fog: false,
    }));
    mist.position.set(x, y, z);
    mist.scale.set(width, height, 1);
    this.scene.add(mist);
  }

  private crystals(x: number, y: number, z: number, scale: number, purple: boolean, hanging = false) {
    const color = purple ? palette.violet : palette.cyan;
    for (const [dx, dz, length, tilt] of [[0, 0, 1.45, 0.14], [-0.36, 0.1, 0.92, 0.42], [0.35, -0.12, 0.73, -0.38]]) {
      const group = new T.Group();
      group.position.set(x + scale * dx, y, z + scale * dz);
      group.rotation.z = tilt + (hanging ? Math.PI : 0);
      group.rotation.y = x * 0.21;
      mesh(group, shard, color, 0, scale * length * 0.45, 0, scale * 0.33, scale * length, scale * 0.33);
      mesh(group, tip, color, 0, scale * length * 1.01, 0, scale * 0.24, scale * 0.48, scale * 0.24);
      this.scene.add(group);
    }
    this.glow(x, y + scale * (hanging ? -0.5 : 0.55), z, purple ? 0x7384e1 : 0x48dec3, scale * 6, 0.37);
  }

  private fungi(x: number, y: number, z: number, scale: number) {
    for (const [dx, dz, height] of [[0, 0, 1], [0.5, 0.27, 0.62], [-0.4, -0.24, 0.48]]) {
      const rx = x + dx * scale;
      const rz = z + dz * scale;
      const top = y + height * scale;
      const stalk = mesh(this.scene, stem, stems, rx, (top + y) / 2, rz, 1.4, height * scale, 1.4);
      stalk.rotation.z = dx * 0.25;
      const crown = mesh(this.scene, cap, foliage, rx, top, rz, scale * 0.34, scale * 0.17, scale * 0.32);
      crown.rotation.z = dx * 0.4;
    }
  }

  private prop(prop: Prop) {
    const { x, y: z } = prop;
    const floor = this.heightAt(x, z);
    if (prop.kind === 'crystal') this.crystals(x, floor, z, 4.2 + Math.sin(x) * 1.3, prop.tint === 'purple');
    if (prop.kind === 'fungus') this.fungi(x, floor, z, 4 + Math.sin(x + z) * 1.8);
    if (prop.kind === 'lantern') {
      pillar(this.scene, x, z, floor, 20, 1.5);
      box(this.scene, palette.metal, x, floor + 22, z, 5.6, 1.8, 5.6);
      mesh(this.scene, glass, palette.amber, x, floor + 19.3, z, 2.1, 4.1, 2.1);
      this.glow(x, floor + 20, z, 0xff9543, 29, 0.50);
    }
    if (prop.kind === 'ruin') rock(this.scene, x, floor + 4, z, 8, 9, 7, palette.stone);
    if (prop.kind === 'crate') box(this.scene, palette.metal, x, floor + 3, z, 8, 6, 7);
  }

  hideObject(id: string) {
    const object = this.targets.get(id);
    if (object) {
      object.visible = false;
      this.lastFrame = '';
    }
  }

  setVisible(visible: boolean) {
    if (this.renderer.domElement.hidden === visible) {
      this.renderer.domElement.hidden = !visible;
      this.lastFrame = '';
    }
  }

  render(origin: Point, angle: number, pitch: number, eyeHeight: number, fov: number, time: number) {
    const width = this.viewHost.clientWidth;
    const height = this.viewHost.clientHeight;
    if (!width || !height) return;
    const delta = time - this.previousTick;
    this.previousTick = time;
    this.slowTicks = delta > 49 && delta < 450 ? this.slowTicks + 1 : Math.max(0, this.slowTicks - 1);
    if (this.slowTicks >= 12 && this.pixelBudget > 570000) {
      this.pixelBudget = Math.max(570000, this.pixelBudget * 0.78);
      this.slowTicks = 0;
      this.width = 0;
    }
    // Camera motion stays frame-rate independent. Idle ambience refreshes at 20 Hz.
    const animation = Math.floor(time / 50);
    const frame = `${width}:${height}:${origin.x}:${origin.y}:${angle}:${pitch}:${eyeHeight}:${fov}:${animation}`;
    if (frame === this.lastFrame && this.width === width) return;
    this.lastFrame = frame;
    this.atmosphere.update(time / 1000);
    if (width !== this.width || height !== this.height) {
      this.width = width;
      this.height = height;
      const density = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(this.pixelBudget / (width * height)));
      this.renderer.setPixelRatio(density);
      this.renderer.setSize(width, height, false);
      this.camera.aspect = width / height;
    }
    this.camera.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.tan(T.MathUtils.degToRad(fov) / 2) / this.camera.aspect));
    this.camera.updateProjectionMatrix();
    const tilt = pitch * 0.0065;
    this.camera.position.set(origin.x, this.heightAt(origin.x, origin.y) + eyeHeight, origin.y);
    this.look.set(Math.cos(angle) * Math.cos(tilt), Math.sin(tilt), Math.sin(angle) * Math.cos(tilt))
      .add(this.camera.position);
    this.camera.lookAt(this.look);

    for (const { object } of this.residents) object.rotation.y = Math.atan2(origin.x - object.position.x, origin.y - object.position.z);
    this.renderer.render(this.scene, this.camera);
    const bounds = this.labelHost.getBoundingClientRect();
    const view = this.viewHost.getBoundingClientRect();
    for (const label of this.labels) label.hidden = true;
    for (const { object, index } of this.residents) {
      const label = this.labels[index];
      if (!label || this.camera.position.distanceTo(object.position) > 85) continue;
      this.projected.copy(object.position);
      this.projected.y += 23;
      this.projected.project(this.camera);
      const { x, y, z } = this.projected;
      if (Math.abs(x) > 0.88 || Math.abs(y) > 0.9 || z < -1 || z > 1) continue;
      label.style.left = `${view.left - bounds.left + (x + 1) * width / 2}px`;
      label.style.top = `${view.top - bounds.top + (1 - y) * height / 2}px`;
      label.hidden = false;
    }
  }

  dispose() {
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
