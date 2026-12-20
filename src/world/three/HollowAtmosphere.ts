import * as T from 'three';
import type { WorldMap } from '../types';
import { veinTree } from './VeinTree';
import { mesh, palette, rock } from './CavernGeometry';

const stalkMaterial = new T.MeshStandardMaterial({ color: 0x254953, roughness: 0.8 });
const tunnelStem = new T.MeshStandardMaterial({ color: 0x534076, roughness: 0.75 });
const canopyColors = [0x354977, 0x2d5a5c, 0x59416d];
const veinColors = [0x658bbd, 0x43b592, 0x9f74bc];
const aperture = new T.OctahedronGeometry(1);
const TAU = Math.PI * 2;

function curveMesh(parent: T.Object3D, points: T.Vector3[], radius: number, material: T.Material, segments = 14) {
  const curve = new T.CatmullRomCurve3(points);
  return mesh(parent, new T.TubeGeometry(curve, segments, radius, 4), material, 0, 0, 0);
}

interface Filament {
  root: T.Vector3;
  length: number;
  lean: number;
  phase: number;
  color: T.Color;
}

function giantFungus(scene: T.Scene, x: number, y: number, z: number, height: number, radius: number,
  lean: number, family: number, filaments: Filament[]) {
  const group = new T.Group();
  group.position.set(x, y, z);
  scene.add(group);

  const signal = new T.MeshStandardMaterial({
    color: veinColors[family], emissive: veinColors[family], emissiveIntensity: 0.63, roughness: 0.36,
  });
  const flesh = new T.MeshStandardMaterial({
    color: canopyColors[family], emissive: veinColors[family], emissiveIntensity: 0.095, roughness: 0.39,
    side: T.DoubleSide, flatShading: true,
  });
  const underside = new T.MeshStandardMaterial({
    color: canopyColors[family], emissive: veinColors[family], emissiveIntensity: 0.17, roughness: 0.54,
    side: T.DoubleSide,
  });
  curveMesh(group, [
    new T.Vector3(0, -3, 0), new T.Vector3(lean * -0.5, height * 0.43, -4),
    new T.Vector3(lean * 0.5, height * 0.76, 3), new T.Vector3(lean, height, 0),
  ], radius * 0.12, family === 2 ? tunnelStem : stalkMaterial);
  for (let root = 0; root < 5; root++) {
    const a = root / 5 * TAU;
    curveMesh(group, [
      new T.Vector3(0, 8, 0),
      new T.Vector3(Math.cos(a) * radius * 0.22, 3, Math.sin(a) * radius * 0.22),
      new T.Vector3(Math.cos(a) * radius * 0.46, 0, Math.sin(a) * radius * 0.46),
    ], 0.95, stalkMaterial, 7);
  }

  const rings = 6;
  const slices = 26;
  const positions: number[] = [];
  const indices: number[] = [];
  function surface(t: number, a: number, under: boolean) {
    const flare = (1 + 0.105 * Math.sin(a * 5 + family) + 0.08 * Math.cos(a * 3)) * t * radius;
    const profile = under ? 4 * (1 - t) : (1 - t ** 1.65) * radius * 0.38;
    return new T.Vector3(lean + Math.cos(a) * flare, height + profile +
      Math.sin(a * 4 + family) * t * t * radius * 0.14, Math.sin(a) * flare * (0.72 + family * 0.08));
  }
  for (const under of [false, true]) {
    positions.length = indices.length = 0;
    for (let ring = 0; ring <= rings; ring++) {
      for (let slice = 0; slice <= slices; slice++) {
        const point = surface(ring / rings, slice / slices * TAU, under);
        positions.push(point.x, point.y, point.z);
      }
    }
    for (let ring = 0; ring < rings; ring++) {
      for (let slice = 0; slice < slices; slice++) {
        const i = ring * (slices + 1) + slice;
        indices.push(i, i + slices + 1, i + 1, i + 1, i + slices + 1, i + slices + 2);
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    mesh(group, geometry, under ? underside : flesh, 0, 0, 0);
  }
  if (x > 1080) {
    const rim = new T.MeshStandardMaterial({
      color: 0x68c5c6, emissive: family === 2 ? 0x6187cf : 0x3daeb4, emissiveIntensity: 0.69,
      roughness: 0.55,
    });
    const rimPoints = Array.from({ length: 28 }, (_, i) => surface(0.984, i / 27 * TAU, true));
    curveMesh(group, rimPoints, radius * 0.009, rim, 46);
    for (let i = 0; i < 19; i++) {
      const angle = i * 2.399 + family * 0.91;
      const root = surface(0.63 + i % 4 * 0.108, angle, true);
      root.add(group.position);
      filaments.push({ root,
        length: Math.min(height - 6, radius * (0.50 + i % 6 * 0.19)),
        lean: Math.sin(i * 1.53) * radius * 0.16,
        phase: i * 2.17 + x * 0.014,
        color: new T.Color(family === 2 && i % 4 === 0 ? 0x8eacf2 : i % 4 === 1 ? 0x55bdb3 : 0x58ced3),
      });
    }
  }
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU;
    const first = surface(0.27, a, true);
    const mid = surface(0.63, a + 0.07, true);
    const edge = surface(0.96, a, true);
    first.y -= 0.25;
    mid.y -= 0.35;
    edge.y -= 0.4;
    curveMesh(group, [first, mid, edge], radius * 0.012, signal, 8);
    if (x < 1080 && i % 3 === 0) {
      const tip = edge.clone().add(new T.Vector3(1, -radius * (0.25 + 0.03 * i), 2));
      curveMesh(group, [edge, edge.clone().lerp(tip, 0.5).add(new T.Vector3(2, 0, -1)), tip],
        radius * 0.014, signal, 8);
      mesh(group, aperture, signal, tip.x, tip.y, tip.z, 0.65, 1.1, 0.65);
    }
  }
}

// Two crossed strips per strand give the canopy depth from either approach.
function veilStrands(scene: T.Scene, entries: readonly Filament[], time: { value: number }) {
  const pos: number[] = [];
  const colors: number[] = [];
  const phases: number[] = [];
  const strands: number[] = [];
  for (const { root, length, lean, phase, color } of entries) {
    const steps = 7;
    const thickness = 0.10 + 0.07 * (0.5 + Math.sin(phase));
    for (const axis of [0, 1]) {
      function vertex(row: number, side: number) {
        const t = row / steps;
        const width = thickness * (1 - 0.90 * t) * side;
        pos.push(root.x + lean * t * t + (axis ? 0 : width),
          root.y - t * length, root.z + Math.sin(t * 3.2 + phase) * t * 1.7 + (axis ? width : 0));
        colors.push(color.r, color.g, color.b);
        phases.push(phase);
        strands.push(t);
      }
      for (let row = 0; row < steps; row++) {
        vertex(row, -1); vertex(row + 1, -1); vertex(row, 1);
        vertex(row, 1); vertex(row + 1, -1); vertex(row + 1, 1);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('tint', new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute('phase', new T.Float32BufferAttribute(phases, 1));
  geo.setAttribute('strand', new T.Float32BufferAttribute(strands, 1));
  const material = new T.ShaderMaterial({
    uniforms: { seconds: time },
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: `
      uniform float seconds;
      attribute vec3 tint;
      attribute float phase, strand;
      varying vec3 hue;
      varying float glow;
      void main() {
        vec3 p = position;
        p.x += sin(phase + seconds * 0.69 - strand * 2.7) * strand * 1.8;
        p.z += cos(phase + seconds * 0.42) * strand * 1.1;
        vec4 eye = modelViewMatrix * vec4(p, 1.0);
        hue = tint;
        glow = (0.47 + 0.12 * sin(phase + seconds)) * pow(1.0 - strand, 0.75) *
          exp(-max(0.0, -eye.z) * 0.0018);
        gl_Position = projectionMatrix * eye;
      }`,
    fragmentShader: `
      varying vec3 hue;
      varying float glow;
      void main() {
        gl_FragColor = vec4(hue, glow);
        #include <colorspace_fragment>
      }`,
  });
  scene.add(new T.Mesh(geo, material));
}

function fronds(scene: T.Scene, x: number, y: number, z: number, height: number, family: number) {
  const leaves = new T.MeshStandardMaterial({ color: veinColors[family], emissive: veinColors[family],
    emissiveIntensity: 0.13, side: T.DoubleSide, roughness: 0.49 });
  const group = new T.Group();
  group.position.set(x, y, z);
  scene.add(group);
  for (let i = 0; i < 7; i++) {
    const angle = i * 2.4;
    const tip = new T.Vector3(Math.cos(angle) * height * 0.64, height * (0.46 + i % 3 * 0.22), Math.sin(angle) * height * 0.64);
    const middle = tip.clone().multiplyScalar(0.56);
    middle.y += height * 0.18;
    curveMesh(group, [new T.Vector3(), middle, tip], 0.42, leaves, 9);
    const spread = new T.Vector3(-Math.sin(angle), 0, Math.cos(angle));
    for (const side of [-1, 1]) {
      const edge = middle.clone().addScaledVector(spread, side * height * 0.29);
      edge.y -= height * 0.17;
      const shape = new T.BufferGeometry();
      shape.setFromPoints([new T.Vector3(), middle, edge, middle, tip, edge]);
      shape.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0, 1, 1, 0.5], 2));
      shape.computeVertexNormals();
      mesh(group, shape, leaves, 0, 0, 0);
    }
  }
}

function glyphs(scene: T.Scene) {
  const inlay = new T.MeshStandardMaterial({
    color: 0x4c9f96, emissive: 0x2a858a, emissiveIntensity: 0.66, roughness: 0.44,
  });
  const symbols = [
    [[-2.6, -2.7], [-0.4, -1.5], [1.1, 3], [1.6, -0.5], [2.8, -2.1]],
    [[-2.4, -1], [0.6, 2.8], [2.5, 0.7], [-0.5, -2.7], [-2.4, -1], [1.1, -0.1]],
    [[-2.5, -2.1], [-1.6, 1.4], [1.9, 2.8], [1.3, -1.2], [2.2, -2.5]],
    [[-2.7, 0], [-0.2, 2.4], [0.2, -2.8], [1.2, 0.3], [2.5, 1.1]],
  ];
  for (let i = 0; i < 13; i++) {
    const a = 0.35 + i * 0.201 + Math.sin(i * 3.2) * 0.023;
    const z = 392 + Math.cos(a) * 47;
    const y = 45 + Math.sin(a) * 39;
    const icon = symbols[i % symbols.length];
    const points = icon.map(([u, v]) => new T.Vector3(643.9, y + v * (0.77 + i % 3 * 0.11), z + u));
    curveMesh(scene, points, 0.21, inlay, 10);
  }
  for (const z of [345, 440]) {
    curveMesh(scene, [new T.Vector3(640, 17, z), new T.Vector3(638, 26, z + 4),
      new T.Vector3(639, 38, z - 2), new T.Vector3(643, 52, z)], 0.4, inlay, 16);
  }
}

function luminousMotes(scene: T.Scene, time: { value: number }) {
  const coords: number[] = [];
  const seeds: number[] = [];
  const colors: number[] = [];
  const tint = [new T.Color(0x74f4d8), new T.Color(0xa6a0ff), new T.Color(0xffcf84)];
  for (let i = 0; i < 158; i++) {
    const seed = i * 0.754877666 % 1;
    const x = i < 68 ? 426 + seed * 443 : 1095 + seed * 720;
    const z = i < 68 ? 393 + Math.sin(i * 5.37) * (31 + seed * 57)
      : 318 + Math.sin(i * 5.37) * (120 + seed * 160);
    coords.push(x, 7 + (i * 13.127 % 106), z);
    seeds.push(seed);
    const color = tint[i % 3];
    colors.push(color.r, color.g, color.b);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
  geo.setAttribute('seed', new T.Float32BufferAttribute(seeds, 1));
  geo.setAttribute('tint', new T.Float32BufferAttribute(colors, 3));
  const shader = new T.ShaderMaterial({
    uniforms: { seconds: time },
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      uniform float seconds;
      attribute float seed;
      attribute vec3 tint;
      varying vec3 vTint;
      varying float vGlow;
      void main() {
        vec3 p = position;
        float phase = seconds * (0.35 + seed * 0.21) + seed * 53.0;
        p += vec3(cos(phase), sin(phase * 0.77) * 1.5, sin(phase * 0.41)) * 4.0;
        vec4 eye = modelViewMatrix * vec4(p, 1.0);
        vTint = tint;
        vGlow = (0.43 + 0.31 * sin(phase * 1.72)) * exp(-max(0.0, -eye.z) * 0.0026);
        gl_Position = projectionMatrix * eye;
        gl_PointSize = clamp((120.0 + seed * 210.0) / max(1.0, -eye.z), 1.2, 7.0);
      }`,
    fragmentShader: `
      varying vec3 vTint;
      varying float vGlow;
      void main() {
        float core = 1.0 - smoothstep(0.04, 0.5, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(vTint, core * core * vGlow);
        #include <colorspace_fragment>
      }`,
  });
  const points = new T.Points(geo, shader);
  points.frustumCulled = false;
  scene.add(points);
}

function river(scene: T.Scene, map: WorldMap, time: { value: number }) {
  const vertices: number[] = [];
  const size = map.tileSize;
  for (let row = 0; row < map.rows; row++) {
    for (let col = 0; col < map.columns; col++) {
      const tile = map.groundAt(col, row);
      if (tile !== 'water' && tile !== 'chasm') continue;
      const x = col * size;
      const z = row * size;
      const y = tile === 'chasm' ? -15.5 : x < 1040 ? -0.8 : (map.heightAt?.(x + size / 2, z + size / 2) ?? 0) - 0.6;
      vertices.push(x, y, z, x, y, z + size, x + size, y, z,
        x + size, y, z, x, y, z + size, x + size, y, z + size);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  const material = new T.ShaderMaterial({
    uniforms: { seconds: time },
    vertexShader: `
      varying vec3 world;
      void main() {
        world = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
      }`,
    fragmentShader: `
      uniform float seconds;
      varying vec3 world;
      void main() {
        float ripple = sin(world.z * 0.7 + world.x * 0.39 - seconds * 2.0) *
          sin(world.z * 0.19 - world.x * 0.48 + seconds * 1.12);
        float glint = pow(max(0.0, ripple), 5.0);
        float grazing = pow(1.0 - normalize(cameraPosition - world).y, 3.0);
        float beacon = exp(-abs(world.z - 390.0) * 0.027 - abs(world.x - 720.0) * 0.016);
        vec3 teal = vec3(0.023, 0.16, 0.176);
        vec3 mauve = vec3(0.105, 0.082, 0.202);
        vec3 color = mix(teal, mauve, grazing) + grazing * (
          vec3(0.045, 0.43, 0.36) * glint * beacon +
          vec3(0.34, 0.18, 0.035) * glint * exp(-abs(world.z - 415.0) * 0.05));
        float lake = step(1040.0, world.x);
        float overgrowth = step(1940.0, world.x);
        vec2 center = mix(vec2(1288.0, 136.0), vec2(2193.0, 245.0), overgrowth);
        float radius = length((world.xz - center) * vec2(0.65, 1.0));
        float shimmer = pow(max(0.0, sin(radius * 0.22 - seconds * 0.7)), 9.0) * exp(-radius / 110.0);
        vec3 still = mix(vec3(0.009, 0.036, 0.057), vec3(0.018, 0.093, 0.123), grazing);
        float spill = exp(-abs(world.x - (center.x + 35.0)) * 0.019) * grazing;
        still += vec3(0.025, 0.22, 0.21) * (shimmer * 0.53 + glint * spill * 0.48);
        color = mix(color, still, lake);
        if (world.y < -15.0) color += vec3(0.018, 0.10, 0.13) * (0.7 + glint);

        float haze = smoothstep(130.0, 550.0, distance(cameraPosition, world));
        gl_FragColor = vec4(mix(color, vec3(0.028, 0.058, 0.11), haze), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  scene.add(new T.Mesh(geometry, material));

  const fall = new T.ShaderMaterial({
    uniforms: { seconds: time }, transparent: true, depthWrite: false,
    side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: `
      varying vec2 stream;
      void main() { stream = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      varying vec2 stream;
      uniform float seconds;
      void main() {
        float edge = sin(stream.x * 3.14159);
        float filament = 0.42 + 0.27 * sin(stream.x * 49.0 + sin(stream.y * 15.0));
        float fall = 0.53 + 0.23 * sin(stream.y * 36.0 + seconds * 2.3 + stream.x * 9.0);
        gl_FragColor = vec4(0.22, 0.54, 0.64, edge * filament * fall * 0.6);
      }`,
  });
  const cascadeRow = 6;
  let bank = 0;
  while (bank < map.columns && map.groundAt(bank, cascadeRow) !== 'water') bank++;
  if (bank < map.columns) {
    const x = (bank + 2.5) * size;
    const z = (cascadeRow + 0.5) * size;
    mesh(scene, new T.PlaneGeometry(19, 103), fall, x, 50, z);
    rock(scene, x, 106, z - 7, 23, 12, 14, palette.cliff, true);
  }
}

export class HollowAtmosphere {
  private readonly time = { value: 0 };
  private readonly accents: { material: T.MeshStandardMaterial; phase: number; power: number }[];

  constructor(scene: T.Scene, map: WorldMap) {
    const heightAt = map.heightAt ?? (() => 0);
    const filaments: Filament[] = [];
    for (const [x, z, height, radius, lean, family] of [
      [507, 341, 66, 26, 13, 0],
      [606, 444, 61, 27, -7, 1], [728, 455, 122, 42, -24, 1],
      [807, 319, 97, 40, -17, 0], [918, 394, 128, 45, -18, 2],
      [1504, 285, 96, 38, 19, 1], [1595, 294, 123, 42, -17, 2], [1568, 445, 85, 32, -14, 0],
      [1145, 505, 67, 25, 12, 2], [1200, 513, 84, 31, -15, 1],
      [1125, 561, 69, 26, 13, 1], [1160, 596, 114, 39, 17, 2],
      [1202, 128, 83, 24, 8, 0], [1338, 115, 98, 29, -7, 1],
      [1241, 586, 76, 29, -11, 0], [1301, 575, 90, 34, -13, 1],
      [1367, 528, 56, 20, 10, 1], [1441, 569, 68, 23, -8, 2],
      [1977, 250, 81, 31, 14, 2], [2041, 142, 104, 35, 18, 0],
      [2123, 286, 93, 34, 15, 1], [2205, 183, 96, 38, -8, 1],
      [2262, 316, 112, 39, -19, 2], [2356, 141, 98, 29, 13, 0], [2467, 261, 92, 33, -9, 1],
      [1160, 743, 82, 27, -14, 2], [1248, 765, 107, 39, 19, 1],
      [1589, 730, 91, 33, -16, 0], [2611, 202, 102, 39, 19, 1], [2670, 272, 83, 29, -13, 2],
      [1159, 910, 96, 37, 18, 2], [1304, 930, 124, 45, -19, 2],
      [1235, 1051, 145, 44, -15, 2], [1320, 1186, 112, 39, 19, 0],
      [1573, 930, 88, 35, -13, 1], [1637, 1060, 105, 38, 17, 1],
      [2790, 270, 106, 34, -15, 1], [2959, 179, 110, 36, 17, 0],
      [3009, 832, 67, 25, 10, 2], [3305, 873, 83, 29, -11, 2],
    ]) giantFungus(scene, x, heightAt(x, z), z, height, radius, lean, family, filaments);
    veilStrands(scene, filaments, this.time);
    for (const [x, z, size, family] of [
      [494, 351, 12, 1], [512, 359, 16, 0], [542, 419, 14, 2],
      [566, 436, 20, 2], [604, 421, 13, 1], [721, 438, 22, 1], [773, 340, 16, 0],
      [1446, 316, 17, 1], [1494, 315, 22, 2], [1538, 269, 18, 0], [1579, 319, 24, 1],
      [1490, 442, 19, 2], [1561, 434, 24, 1], [1619, 448, 17, 0],
      [1117, 507, 14, 1], [1154, 493, 16, 2], [1171, 514, 14, 0], [1196, 501, 19, 1], [1220, 520, 15, 2],
      [1124, 533, 12, 1], [1213, 558, 15, 2], [1295, 548, 16, 1], [1362, 553, 13, 0],
      [1215, 170, 12, 0], [1333, 166, 15, 1], [1394, 182, 13, 0],
      [2004, 219, 18, 1], [2119, 288, 18, 2], [2212, 178, 21, 1],
      [2306, 318, 24, 0], [2389, 188, 19, 1], [2444, 257, 16, 2],
      [431, 721, 14, 1], [487, 764, 19, 0], [1448, 78, 16, 1], [1512, 53, 14, 0],
      [1189, 764, 17, 2], [1577, 756, 19, 1], [2596, 249, 21, 0], [2661, 221, 17, 2],
    ]) fronds(scene, x, heightAt(x, z), z, size, family);

    veinTree(scene, 563, heightAt(563, 424), 424);
    glyphs(scene);
    luminousMotes(scene, this.time);
    river(scene, map, this.time);
    this.accents = [palette.cyan, palette.violet, palette.amber].map((material, index) => ({
      material, phase: index * 2.6, power: material.emissiveIntensity,
    }));
  }

  update(seconds: number) {
    this.time.value = seconds;
    for (const { material, phase, power } of this.accents) {
      material.emissiveIntensity = power * (1 + 0.12 * Math.sin(seconds * 0.91 + phase));
    }
  }
}
