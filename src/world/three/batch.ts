import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Bake the static settlement into a handful of material batches. Residents,
// collectible objects and translucent glows retain their own transforms.
export function batchSettlement(scene: T.Scene, dynamic: ReadonlySet<T.Object3D>) {
  scene.updateMatrixWorld(true);
  const groups = new Map<string, T.Mesh[]>();
  function visit(object: T.Object3D) {
    if (dynamic.has(object)) return;
    if (object instanceof T.Mesh && !Array.isArray(object.material) && !object.material.transparent) {
      const x = Math.floor(object.matrixWorld.elements[12] / 430);
      const z = Math.floor(object.matrixWorld.elements[14] / 380);
      const key = `${object.material.uuid}/${object.castShadow}/${object.receiveShadow}/${x}/${z}`;
      const group = groups.get(key) ?? [];
      group.push(object);
      groups.set(key, group);
    }
    for (const child of object.children) visit(child);
  }
  visit(scene);

  for (const objects of groups.values()) {
    if (objects.length < 2) continue;
    const transformed = objects.map(object => {
      const geometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
      geometry.applyMatrix4(object.matrixWorld);
      return geometry;
    });
    const combined = mergeGeometries(transformed);
    for (const geometry of transformed) geometry.dispose();
    if (!combined) continue;
    for (const object of objects) object.removeFromParent();
    const batch = new T.Mesh(combined, objects[0].material);
    batch.castShadow = objects.some(object => object.castShadow);
    batch.receiveShadow = objects.some(object => object.receiveShadow);
    scene.add(batch);
  }
}
