import * as T from 'three';

export class SurfaceView {
  private readonly scene = new T.Scene();
  private readonly camera = new T.PerspectiveCamera(54, 1, 0.1, 1900);

  private readonly companion?: T.Object3D;

  constructor(iven?: T.Object3D) {
    this.scene.background = new T.Color(0x9bd5ed);
    this.scene.fog = new T.FogExp2(0xc5e4ef, 0.00205);
    this.scene.add(new T.HemisphereLight(0xfff0ce, 0x426269, 2.3));
    const sunshine = new T.DirectionalLight(0xffe6aa, 3.2);
    sunshine.position.set(-180, 130, -95);
    this.scene.add(sunshine);

    const ground = new T.PlaneGeometry(840, 880, 48, 51);
    ground.rotateX(-Math.PI / 2);
    ground.translate(0, -3, -300);
    const points = ground.getAttribute('position');
    const colors: number[] = [];
    const tint = new T.Color();
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i);
      const z = points.getZ(i);
      const near = 0.2 + Math.min(1, Math.abs(z) / 140) * 0.8;
      points.setY(i, -1.5 + near * (Math.sin(x * 0.044 + z * 0.017) * 3.4 + Math.sin(z * 0.035) * 5.1));
      tint.setHSL(0.247 + Math.sin(x * 0.051 + z * 0.032) * 0.04, 0.46, 0.26 + 0.045 * Math.cos(x + z));
      colors.push(tint.r, tint.g, tint.b);
    }
    ground.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    ground.computeVertexNormals();
    this.scene.add(new T.Mesh(ground, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true })));

    const mountain = new T.IcosahedronGeometry(1, 1);
    const granite = new T.MeshStandardMaterial({ color: 0x60768d, roughness: 0.95, flatShading: true });
    const snow = new T.MeshStandardMaterial({ color: 0xecf3ed, roughness: 0.83, flatShading: true });
    for (const [x, y, z, w, h] of [[-240, 2, -435, 135, 135], [-107, 12, -490, 121, 164],
      [31, 8, -558, 142, 197], [186, 5, -524, 132, 162], [299, 2, -455, 111, 124]]) {
      const rock = new T.Mesh(mountain, granite);
      rock.position.set(x, y, z);
      rock.scale.set(w, h, w * 0.75);
      rock.rotation.z = Math.sin(x) * 0.22;
      this.scene.add(rock);
      const cap = new T.Mesh(mountain, snow);
      cap.position.set(x + 3, y + h * 0.67, z);
      cap.scale.set(w * 0.42, h * 0.34, w * 0.40);
      cap.rotation.z = rock.rotation.z;
      this.scene.add(cap);
    }

    const trunk = new T.MeshStandardMaterial({ color: 0x55382c, roughness: 0.9 });
    const leaf = [0x2d5943, 0x46744a, 0x638d50].map(color =>
      new T.MeshStandardMaterial({ color, roughness: 0.84, flatShading: true }));
    const bark = new T.CylinderGeometry(0.35, 1, 1, 7);
    for (let i = 0; i < 38; i++) {
      const sign = i % 2 ? -1 : 1;
      const x = sign * (15 + (i * 13.87 % 172));
      const z = -31 - (i * 12.21 % 212);
      const size = i === 1 ? 21 : 8 + (i * 5.21 % 11);
      const tree = new T.Mesh(bark, trunk);
      tree.position.set(x, size * 0.36, z);
      tree.scale.set(size * 0.12, size * 1.1, size * 0.12);
      this.scene.add(tree);
      for (let j = 0; j < 3; j++) {
        const part = new T.Mesh(mountain, leaf[(i + j) % leaf.length]);
        part.position.set(x + (j - 1) * size * 0.27, size * (0.92 + j * 0.10), z + Math.sin(j) * size * 0.21);
        part.scale.set(size * 0.49, size * 0.66, size * 0.45);
        this.scene.add(part);
      }
    }

    const blades: number[] = [];
    for (let i = 0; i < 510; i++) {
      const x = (i * 1.71 % 64) - 32;
      const z = -2 - (i * 5.727 % 74);
      const y = -1.25;
      const h = 0.65 + (i % 7) * 0.13;
      blades.push(x - 0.13, y, z, x + 0.26, y + h, z + 0.16, x + 0.14, y, z);
    }
    const grass = new T.BufferGeometry();
    grass.setAttribute('position', new T.Float32BufferAttribute(blades, 3));
    grass.computeVertexNormals();
    this.scene.add(new T.Mesh(grass, new T.MeshStandardMaterial({ color: 0x67904d, side: T.DoubleSide })));
    const sun = new T.Mesh(new T.SphereGeometry(16, 20, 12), new T.MeshBasicMaterial({ color: 0xfff6d2, fog: false }));
    sun.position.set(-152, 123, -422);
    this.scene.add(sun);
    if (iven) {
      this.companion = iven.clone();
      this.companion.position.set(13, -1.5, -26);
      this.companion.rotation.y = Math.PI;
      this.scene.add(this.companion);
    }
  }

  render(renderer: T.WebGLRenderer, width: number, height: number, progress: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(1 + progress * 0.6, 4.25 + progress * 0.7, 10 - progress * 2.2);
    this.camera.lookAt(-8 + progress, 27, -187);
    renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.companion?.removeFromParent();
    const geometries = new Set<T.BufferGeometry>();
    const materials = new Set<T.Material>();
    this.scene.traverse(object => {
      if (!(object instanceof T.Mesh)) return;
      geometries.add(object.geometry);
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
    });
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) material.dispose();
  }
}
