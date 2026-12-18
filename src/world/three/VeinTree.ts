import * as T from 'three';
import { palette, rock, mesh } from './CavernGeometry';

const bark = new T.MeshStandardMaterial({ color: 0x384849, roughness: 0.78, flatShading: true });
const sap = new T.MeshStandardMaterial({
  color: 0x60b7a3, emissive: 0x35a292, emissiveIntensity: 0.8, roughness: 0.47,
});
const leaves = new T.MeshStandardMaterial({
  color: 0x245e56, emissive: 0x20645e, emissiveIntensity: 0.25, roughness: 0.63,
  side: T.DoubleSide, vertexColors: true, flatShading: true,
});

type Point3 = readonly [number, number, number];

function branch(group: T.Group, points: readonly Point3[], start: number, finish: number) {
  const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
  const steps = points.length * 4;
  const geometry = new T.TubeGeometry(curve, steps, 1, 7);
  const position = geometry.getAttribute('position');
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const center = curve.getPointAt(t);
    const radius = T.MathUtils.lerp(start, finish, t) * (1 + Math.sin(t * 11) * 0.067);
    for (let side = 0; side <= 7; side++) {
      const n = i * 8 + side;
      const point = new T.Vector3().fromBufferAttribute(position, n).sub(center).multiplyScalar(radius).add(center);
      position.setXYZ(n, point.x, point.y, point.z);
    }
  }
  geometry.computeVertexNormals();
  const limb = mesh(group, geometry, bark, 0, 0, 0);
  limb.castShadow = true;
}

function veins(group: T.Group) {
  const traces: Point3[][] = [
    [[-4, 3, 5], [-8, 24, 4], [-9, 44, 9], [-7, 67, 9], [0, 86, 8], [5, 105, 5], [0, 122, 8]],
    [[-11, 12, 1], [-10, 30, -1], [-13, 46, 1], [-20, 64, 10], [-31, 76, 17], [-43, 82, 21]],
    [[1, 62, 15], [6, 73, 15], [16, 86, 17], [29, 89, 15], [41, 101, 12]],
  ];
  for (const trace of traces) {
    const curve = new T.CatmullRomCurve3(trace.map(([x, y, z]) => new T.Vector3(x, y, z)));
    mesh(group, new T.TubeGeometry(curve, 32, 0.25, 4), sap, 0, 0, 0);
  }
}

function crown(group: T.Group, centers: readonly Point3[]) {
  const pos: number[] = [];
  const colors: number[] = [];
  const tint = new T.Color();
  for (const [index, [x, y, z]] of centers.entries()) {
    for (let i = 0; i < 22; i++) {
      const angle = i * 2.399 + index;
      const distance = Math.sqrt((i + 1) / 22) * 15;
      const root = new T.Vector3(x + Math.cos(angle) * distance, y + Math.sin(i * 3.41) * 5,
        z + Math.sin(angle) * distance);
      const side = new T.Vector3(Math.cos(angle + 1.57), 0.18, Math.sin(angle + 1.57));
      const tip = root.clone().add(new T.Vector3(Math.cos(angle) * 7, -(4 + i % 4), Math.sin(angle) * 7));
      const ridge = root.clone().lerp(tip, 0.48);
      ridge.y += 1.35;
      const left = ridge.clone().addScaledVector(side, 2.3);
      const right = ridge.clone().addScaledVector(side, -2.3);
      const vertices = [root, left, ridge, left, tip, ridge, root, ridge, right, ridge, tip, right];
      tint.setHSL(0.39 + (i % 5) * 0.029, 0.44, 0.49 + (i % 4) * 0.09);
      for (const v of vertices) {
        pos.push(v.x, v.y, v.z);
        colors.push(tint.r, tint.g, tint.b);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  mesh(group, geo, leaves, 0, 0, 0);
}

// Replaces the tallest plaza fungus in its existing rock-and-root bed.
export function veinTree(scene: T.Scene, x: number, y: number, z: number) {
  const tree = new T.Group();
  tree.position.set(x, y, z);
  scene.add(tree);
  branch(tree, [[0, -5, 0], [-4, 38, 1], [-3, 67, 8], [6, 97, 3], [3, 123, 6], [14, 147, 7]], 11, 1);
  branch(tree, [[-7, 43, 3], [-17, 61, 8], [-32, 75, 15], [-48, 83, 22], [-61, 97, 18]], 5.3, 0.4);
  branch(tree, [[-1, 62, 8], [10, 80, 14], [29, 86, 14], [42, 99, 11], [58, 105, 13]], 5.3, 0.5);
  branch(tree, [[4, 93, 2], [-3, 105, -13], [-20, 120, -23], [-30, 134, -31]], 4.5, 0.6);
  branch(tree, [[2, 109, 4], [13, 121, 13], [22, 129, 25], [43, 141, 27]], 3.8, 0.4);
  branch(tree, [[-1, 56, 9], [8, 61, 25], [15, 74, 44], [11, 86, 49]], 3.4, 0.45);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4 + 0.5;
    branch(tree, [[0, 9, 0], [Math.cos(a) * 10, 4.3, Math.sin(a) * 10],
      [Math.cos(a) * 26, -0.5, Math.sin(a) * 26]], 4.4, 0.45);
  }
  veins(tree);
  crown(tree, [[-53, 96, 20], [-35, 91, 13], [54, 105, 14], [39, 101, 18],
    [-26, 132, -25], [-11, 125, -17], [17, 148, 9], [40, 140, 27], [13, 85, 44]]);
  rock(tree, -9, 1.5, 4, 14, 5, 12, palette.cliff, true);
}
