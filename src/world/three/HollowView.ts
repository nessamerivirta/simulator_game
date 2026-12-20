import { terraceCourts } from '../terraceCourts';
import { terraceCourtsArt } from './TerraceCourtsArt';
import { clothMarketShift, washGardenShift } from '../hollowCommons';
import { hollowCommonsArt } from './HollowCommonsArt';
import { villageLandscape } from './VillageLandscape';
import { fieldSiteArt } from './FieldSiteArt';
import { districtLandmarks } from './DistrictLandmarks';
import { SurfaceView } from './SurfaceView';
import { finaleArchitecture } from './FinaleArchitecture';
import type { Animal } from '../../exploration/Wildlife';
import { WildlifeArt } from './WildlifeArt';
import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import type { Gate, Point, Prop, WorldMap } from '../types';
import { box, ground, mesh, palette, pillar, rock, shell } from './CavernGeometry';
import { drownedArch, reachCliffs, reachCrossing, reachGate, reachObject, ruin } from './ReachArchitecture';
import { HollowResident } from './HollowResident';
import { HollowAtmosphere } from './HollowAtmosphere';
import { batchSettlement } from './batch';
import { beacon, crossing, dwelling, plaza, shadows, stairway } from './HollowArchitecture';

const cap = new T.SphereGeometry(1, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2);
const shard = new T.CylinderGeometry(0.23, 0.79, 1, 5);
const tip = new T.ConeGeometry(0.41, 0.67, 5);
const cone = new T.ConeGeometry(1, 1, 7);
const stem = new T.CylinderGeometry(0.36, 0.81, 1, 6);
const glass = new T.OctahedronGeometry(1);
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
  private readonly composer: EffectComposer;
  private readonly bloom: UnrealBloomPass;
  private readonly scene = new T.Scene();
  private readonly camera = new T.PerspectiveCamera(54, 1, 0.45, 1540);
  private readonly dialoguePanel = document.querySelector<HTMLElement>('#dialogue')!;
  private readonly dialogueSpeaker = document.querySelector<HTMLElement>('#speaker')!;
  private readonly labels = document.querySelectorAll<HTMLElement>('#world-labels .world-label');
  private readonly viewHost = document.querySelector<HTMLElement>('.game-frame')!;
  private readonly labelHost = document.querySelector<HTMLElement>('#world-labels')!;
  private readonly targets = new Map<string, T.Object3D>();
  private readonly gates = new Map<string, T.Group>();
  private readonly gateForms = new Map<string, Gate>();
  private readonly movingGates = new Map<T.Group, { start: number; distance: number }>();
  private iven?: T.Object3D;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  private readonly commons: ReturnType<typeof hollowCommonsArt>;
  private readonly updateDistrictGlow: (time: number) => void;
  private readonly storyVisuals: ReturnType<typeof finaleArchitecture>;
  private readonly lightSources: { position: T.Vector3; color: number; energy: number; reach: number }[] = [];
  private readonly activeLights: T.PointLight[] = [];
  private readonly wildlife: { animal: Animal; art: WildlifeArt }[];
  private readonly residents: { model: HollowResident; index: number }[] = [];
  private readonly look = new T.Vector3();
  private readonly projected = new T.Vector3();
  private lastFrame = '';
  private previousTick = 0;
  private slowTicks = 0;
  private pixelBudget = 1050000;
  private readonly halo = glowTexture();
  private surface?: SurfaceView;
  private surfaceFrame = '';
  private readonly atmosphere: HollowAtmosphere;
  private readonly beaconSignal: T.MeshStandardMaterial;
  private readonly beaconWarm = new T.Color(0x49c7a6);
  private readonly beaconCold = new T.Color(0x849cff);
  private readonly heightAt: (x: number, y: number) => number;
  private width = 0;
  private height = 0;

  constructor(map: WorldMap, animals: readonly Animal[] = []) {
    this.heightAt = map.heightAt ?? (() => 0);
    this.renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    const gl = this.renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const device = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : '';
    if (/swiftshader|llvmpipe|software/i.test(device) || !gl.getExtension('EXT_color_buffer_float')) {
      this.pixelBudget = 430000;
    }
    this.renderer.domElement.className = 'hollow-view';
    this.renderer.domElement.hidden = true;

    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    const target = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 2 });
    this.composer = new EffectComposer(this.renderer, target);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new T.Vector2(1, 1), 0.19, 0.48, 1.15);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    this.scene.background = new T.Color(0x101a34);
    this.scene.fog = new T.FogExp2(0x233555, 0.00195);
    this.scene.add(new T.HemisphereLight(0x6daac9, 0x704674, 1.06));

    const shaft = new T.DirectionalLight(0x66c7d9, 1.5);
    shaft.position.set(550, 170, 265);
    shaft.target.position.set(431, 0, 400);
    shaft.castShadow = true;
    shaft.shadow.mapSize.set(1024, 1024);
    shaft.shadow.camera.left = -235;
    shaft.shadow.camera.right = 235;
    shaft.shadow.camera.top = 198;
    shaft.shadow.camera.bottom = -198;
    shaft.shadow.camera.far = 590;
    shaft.shadow.bias = -0.00052;
    shaft.shadow.normalBias = 0.24;
    shaft.shadow.radius = 3;
    this.scene.add(shaft, shaft.target);
    this.light(466, 33, 398, 0xffac62, 3350, 170);
    this.light(621, 53, 408, 0xffb474, 4250, 205);
    this.light(292, 49, 369, 0xffbc85, 3700, 183);
    this.light(647, 69, 406, 0x69cdd7, 5600, 190);
    this.light(826, 43, 389, 0xffae66, 3800, 220);
    this.light(560, 29, 416, 0x56caac, 2100, 114);
    this.light(566, 89, 428, 0x718ce8, 4600, 193);
    this.light(491, 45, 349, 0x746bd4, 1750, 126);
    for (const [x, y, z, tint, energy, reach] of [
      [1090, 52, 233, 0x70acd6, 2850, 190], [1196, 67, 151, 0x3e91dd, 4750, 231],
      [1330, 63, 135, 0x54d5cd, 4600, 201], [1380, 37, 196, 0xb892e3, 3400, 190],
      [1205, 6, 556, 0x41d2bd, 4400, 197], [1300, 33, 572, 0x567ede, 6100, 228],
      [1383, 73, 386, 0x67cfe0, 5650, 240], [1360, -56, 390, 0x4365d1, 4750, 215],
      [1486, 27, 351, 0xfbb36b, 2750, 154], [1563, 42, 366, 0x73c7bc, 3700, 185],
      [1630, 29, 194, 0x9483d8, 3200, 150], [1700, 31, 356, 0x846bca, 2550, 152],
      [1722, 35, 475, 0xdd985d, 3900, 200], [1834, 34, 482, 0x5bc3ba, 4170, 190],
      [1926, 51, 470, 0x997ed9, 5050, 185],
      [1938, 41, 287, 0xb189db, 3470, 176], [2044, 57, 191, 0x6bbdd8, 4400, 218],
      [2158, 59, 224, 0x519edc, 5500, 212], [2214, 36, 321, 0x76ceaa, 5200, 197],
      [2326, 75, 265, 0x5abdd5, 7200, 241], [2371, 38, 199, 0x8c74cf, 3750, 175],
      [2433, 84, 236, 0xf1cf88, 6050, 190], [2440, 38, 291, 0x72c8a9, 3590, 167],
      [2039, 45, 468, 0xe9a46c, 4340, 147], [2112, 35, 451, 0x5daab4, 4330, 158],
      [2208, 61, 472, 0xbb9ed5, 4600, 168],
    ]) this.light(x, y, z, tint, energy, reach);
    for (let i = 0; i < 8; i++) {
      const light = new T.PointLight();
      this.activeLights.push(light);
      this.scene.add(light);
    }
    // Several depth-separated wisps soften the crossing and its far rock face.
    this.wisp(575, 8, 427, 0x629eab, 175, 37, 0.19);
    this.wisp(702, 22, 370, 0x8b77c7, 170, 61, 0.35);
    this.wisp(779, 63, 337, 0x9381d4, 185, 87, 0.31);
    this.wisp(862, 24, 426, 0x74c9cf, 226, 58, 0.3);
    this.wisp(987, 80, 382, 0x8e88ce, 240, 110, 0.32);
    this.wisp(1252, 43, 131, 0x4997bf, 164, 23, 0.21);
    this.wisp(1302, 64, 87, 0x459fa7, 147, 104, 0.27);
    this.wisp(1358, 53, 121, 0x617bb6, 123, 32, 0.24);
    this.wisp(1183, 20, 566, 0x519b91, 165, 44, 0.15);
    this.wisp(1332, 31, 561, 0x5377b6, 175, 47, 0.24);
    this.wisp(1238, 39, 622, 0x4c9f9e, 179, 105, 0.24);
    this.wisp(1292, -15, 376, 0x697bc5, 122, 85, 0.23);
    this.light(1990, 20, 446, 0xe9a46c, 1600, 75);
    this.light(2080, 22, 563, 0xe7a457, 2500, 100);
    this.light(2090, 18, 619, 0x79a9a7, 1800, 85);
    this.wisp(1518, 13, 331, 0x65bcb9, 145, 22, 0.23);
    this.wisp(1594, 37, 428, 0x8877c1, 106, 34, 0.25);
    this.wisp(1779, 24, 473, 0x6a8ca8, 101, 38, 0.20);
    this.wisp(2073, 27, 207, 0x507dad, 163, 62, 0.26);
    this.wisp(2190, 16, 236, 0x4ca09a, 185, 50, 0.27);
    this.wisp(2327, 45, 246, 0x70aade, 196, 86, 0.25);
    this.wisp(2440, 70, 223, 0xc3ac78, 96, 142, 0.26);
    this.glow(649, 76, 392, 0x62dbd6, 46, 0.32);
    this.glow(562, 73, 424, 0x64cea9, 67, 0.19);

    ground(this.scene, map);
    shell(this.scene, map);
    reachCliffs(this.scene, map);
    reachCrossing(this.scene, map, this.heightAt);
    drownedArch(this.scene, this.heightAt);
    this.updateDistrictGlow = districtLandmarks(this.scene, this.heightAt);
    fieldSiteArt(this.scene, this.heightAt);
    villageLandscape(this.scene, map);
    terraceCourtsArt(this.scene, this.heightAt);
    for (const [spot, tint, power, reach] of [
      [terraceCourts.bell, 0xffae73, 4200, 176],
      [terraceCourts.water, 0x78dfb7, 3650, 150],
      [terraceCourts.reeds, 0xe9a475, 2150, 95],
      [terraceCourts.sail, 0xba86aa, 1800, 82],
      [terraceCourts.story, 0xa2c8bc, 1700, 85],
      [terraceCourts.beds, 0x79ce95, 1400, 80],
    ] as const) {
      this.light(spot.x, this.heightAt(spot.x, spot.y) + 18, spot.y, tint, power, reach);
    }
    this.commons = hollowCommonsArt(this.scene, this.heightAt);
    const marketX = 666 + clothMarketShift;
    const gardenX = 329 + washGardenShift;
    this.light(marketX, this.heightAt(marketX, 859) + 20, 859, 0xffb788, 3750, 150);
    this.light(gardenX, this.heightAt(gardenX, 1123) + 17, 1123, 0x76cebe, 3000, 145);
    for (const [x, z, tint] of [[254, 961, 0xcb905c], [795, 980, 0xf3a463], [495, 1215, 0xd7ac72],
      [1566, 106, 0x7bbdce], [1682, 231, 0xa2c8cf], [1164, 1066, 0x9e78bb],
      [1334, 1190, 0xc29d60], [1494, 995, 0x79bc89], [1640, 1152, 0x64ab95],
      [1853, 657, 0x9b7cb8], [1890, 894, 0x6da9a7], [2852, 140, 0x71bc91],
      [3050, 232, 0x71be9b], [2042, 883, 0xe59a57], [2111, 1142, 0xc29161],
      [3341, 864, 0xb185dc], [3137, 1066, 0xb77eb7]]) {
      this.light(x, this.heightAt(x, z) + 13, z, tint, 1250, 69);
    }
    for (const [x, z, color] of [[434, 848, 0xe9a475], [575, 903, 0xffb875], [521, 1130, 0xffa456], [1499, 892, 0x7bc2a0], [1719, 982, 0x93d6af], [493, 1060, 0xf3bd7a], [1672, 102, 0x8cdfeb], [1287, 1052, 0xaa85d7],
      [1598, 1024, 0x81dca2], [1865, 839, 0xb69bcf], [2934, 277, 0x78cd91],
      [2074, 1112, 0xe9a46c], [3220, 932, 0xd381cb]]) {
      this.light(x, this.heightAt(x, z) + 32, z, color, 2900, 170);
    }
    this.storyVisuals = finaleArchitecture(this.scene, this.heightAt);
    for (const [x, z, scale] of [[1455, 311, 17], [1503, 280, 28], [1592, 297, 22],
      [1607, 420, 25], [1523, 443, 18], [1456, 410, 15]]) {
      this.fungi(x, this.heightAt(x, z), z, scale);
      this.light(x, this.heightAt(x, z) + scale * 0.8, z, x % 2 ? 0x9878d3 : 0x51d5bd, 2100, 112);
    }
    shadows(this.scene, map, this.halo);
    stairway(this.scene, this.heightAt);
    crossing(this.scene, this.heightAt);
    this.beaconSignal = beacon(this.scene, this.heightAt);
    plaza(this.scene, this.heightAt);

    for (const building of map.buildings) {
      if (building.roof === 'ancient') ruin(this.scene, building, this.heightAt);
      else dwelling(this.scene, building, this.heightAt);
    }
    for (const gate of map.gates ?? []) {
      this.gates.set(gate.id, reachGate(this.scene, gate, this.heightAt));
      this.gateForms.set(gate.id, gate);
    }
    for (const prop of map.props) this.prop(prop);
    for (const [x, z, height, size] of [[292, 360, 135, 8], [451, 307, 151, 9], [586, 414, 148, 10],
      [722, 384, 156, 10], [821, 325, 142, 8], [958, 481, 139, 6], [656, 526, 142, 11],
      [1199, 122, 181, 10], [1311, 99, 194, 12], [1395, 137, 186, 9], [1274, 386, 190, 9],
      [1192, 541, 152, 8], [1367, 572, 157, 8], [1518, 326, 152, 6], [1871, 473, 109, 5]]) {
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
      const model = new HollowResident(resident, this.heightAt(resident.x, resident.y));
      this.scene.add(model.object);
      if (model.workstation) this.scene.add(model.workstation);
      if (resident.id === 'iven') this.iven = model.object;
      this.residents.push({ model, index });
    });
    for (const object of map.interactables ?? []) {
      this.targets.set(object.id, reachObject(this.scene, object, this.heightAt));
    }
    this.wildlife = animals.map(animal => {
      const art = new WildlifeArt(animal);
      this.scene.add(art.root);
      return { animal, art };
    });
    this.atmosphere = new HollowAtmosphere(this.scene, map);
    batchSettlement(this.scene, new Set([...this.targets.values(), ...this.commons.animated, ...this.gates.values(), ...Object.values(this.storyVisuals), ...this.residents.map(r => r.model.object), ...this.wildlife.map(a => a.art.root)]));
    this.viewHost.insertBefore(this.renderer.domElement, this.viewHost.querySelector('.top-hud'));
  }

  private light(x: number, y: number, z: number, color: number, energy: number, distance: number) {
    this.lightSources.push({ position: new T.Vector3(x, y, z), color, energy, reach: distance });
  }

  private updateLights() {
    const eye = this.camera.position;
    const visible = this.lightSources.map(source => ({
      source, distance: source.position.distanceTo(eye) / source.reach,
    })).sort((a, b) => a.distance - b.distance);
    for (const [index, light] of this.activeLights.entries()) {
      const { source } = visible[index];
      light.position.copy(source.position);
      light.color.setHex(source.color);
      light.intensity = source.energy;
      light.distance = source.reach;
    }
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

  openGate(id: string, animate = false) {
    if (id === 'upper-conduit') {
      this.storyVisuals.basin.visible = true;
      this.storyVisuals.stairFlow.visible = false;
    }
    if (id === 'lift-shutter') this.storyVisuals.liftPower.visible = true;
    const gate = this.gates.get(id);
    const data = this.gateForms.get(id);
    if (gate && data?.form && animate && !this.reducedMotion.matches) {
      this.movingGates.set(gate, {
        start: performance.now(), distance: (data.elevation ?? 32) * (data.form === 'water' ? -1.2 : 1.2),
      });
    } else if (gate) {
      gate.visible = false;
    }
    this.lastFrame = '';
  }

  hideObject(id: string) {
    this.setObjectVisibility(id, false);
  }

  showObject(id: string) {
    this.setObjectVisibility(id, true);
  }

  private setObjectVisibility(id: string, visible: boolean) {
    const object = this.targets.get(id);
    if (object) {
      object.visible = visible;
      this.lastFrame = '';
    }
  }

  setVisible(visible: boolean) {
    if (this.renderer.domElement.hidden === visible) {
      this.renderer.domElement.hidden = !visible;
      this.lastFrame = '';
    }
  }

  render(origin: Point, angle: number, pitch: number, eyeHeight: number, fov: number, time: number, canSee?: (from: Point, to: Point) => boolean) {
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
    this.updateDistrictGlow(time);
    this.commons.update(this.reducedMotion.matches ? 0 : time);
    for (const [gate, movement] of this.movingGates) {
      const progress = T.MathUtils.clamp((performance.now() - movement.start) / 1100, 0, 1);
      gate.position.y = progress * movement.distance;
      if (progress === 1) {
        gate.visible = false;
        this.movingGates.delete(gate);
      }
    }
    // The third heartbeat starts late and shifts toward violet.
    const beat = time % 6900;
    const cold = beat >= 4400;
    const offset = cold ? beat - 4790 : beat % 2200;
    const pulse = offset < 0 ? 0 : Math.exp(-offset / 230);
    this.beaconSignal.emissive.copy(this.beaconWarm).lerp(this.beaconCold, cold ? pulse : 0);
    this.beaconSignal.emissiveIntensity = 0.43 + pulse * 1.12;
    if (width !== this.width || height !== this.height) {
      this.width = width;
      this.height = height;
      const density = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(this.pixelBudget / (width * height)));
      this.renderer.setPixelRatio(density);
      this.renderer.setSize(width, height, false);
      this.composer.setPixelRatio(density);
      this.composer.setSize(width, height);
      this.camera.aspect = width / height;
    }
    this.camera.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.tan(T.MathUtils.degToRad(fov) / 2) / this.camera.aspect));
    this.camera.updateProjectionMatrix();
    const tilt = pitch * 0.0065;
    this.camera.position.set(origin.x, this.heightAt(origin.x, origin.y) + eyeHeight, origin.y);
    this.look.set(Math.cos(angle) * Math.cos(tilt), Math.sin(tilt), Math.sin(angle) * Math.cos(tilt))
      .add(this.camera.position);
    this.camera.lookAt(this.look);
    this.updateLights();

    for (const { animal, art } of this.wildlife) art.update(time, this.heightAt(animal.x, animal.y));
    for (const { model, index } of this.residents) model.updateIdle(time / 1000, origin.x, origin.y, !this.dialoguePanel.hidden && this.dialogueSpeaker.textContent === this.labels[index]?.textContent);
    // Keep the glow sprites and local light spill on slower GPUs.
    if (this.pixelBudget >= 750000) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
    const bounds = this.labelHost.getBoundingClientRect();
    const view = this.viewHost.getBoundingClientRect();
    for (const label of this.labels) label.hidden = true;
    for (const { model: { object }, index } of this.residents) {
      const label = this.labels[index];
      if (!label?.textContent || this.camera.position.distanceTo(object.position) > 85 ||
        (canSee && !canSee(origin, { x: object.position.x, y: object.position.z }))) continue;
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

  renderSurface(progress: number) {
    const width = this.viewHost.clientWidth;
    const height = this.viewHost.clientHeight;
    if (!width || !height) return;
    const frame = `${width}:${height}:${progress}`;
    if (frame === this.surfaceFrame) return;
    this.surfaceFrame = frame;
    this.surface ??= new SurfaceView(this.iven);
    if (width !== this.width || height !== this.height) {
      this.width = width;
      this.height = height;
      const density = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(this.pixelBudget / (width * height)));
      this.renderer.setPixelRatio(density);
      this.renderer.setSize(width, height, false);
      this.composer.setPixelRatio(density);
      this.composer.setSize(width, height);
      this.camera.aspect = width / height;
    }
    this.surface.render(this.renderer, width, height, progress);
  }

  leaveSurface() {
    this.surface?.dispose();
    this.surface = undefined;
    this.surfaceFrame = '';
    this.lastFrame = '';
  }

  dispose() {
    this.leaveSurface();
    this.bloom.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
