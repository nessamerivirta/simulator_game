import * as T from 'three';
import { box } from './CavernGeometry';

const backing = new T.MeshStandardMaterial({ color: 0x3c3934, roughness: 0.84 });

export function sign(parent: T.Object3D, x: number, y: number, z: number,
  width: number, rotation: number, title: string, note: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 156;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#26272a';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#a6916d';
  context.lineWidth = 5;
  context.strokeRect(7, 7, 498, 142);
  context.textAlign = 'center';
  context.fillStyle = '#ffe0a2';
  context.font = 'bold 43px monospace';
  context.fillText(title, 256, 71, 464);
  context.fillStyle = '#d9cdb6';
  context.font = '26px monospace';
  context.fillText(note, 256, 119, 466);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  const group = new T.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotation;
  parent.add(group);
  const height = width * canvas.height / canvas.width;
  box(group, backing, 0, 0, -0.28, width, height, 0.6);
  const panel = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map: texture }));
  panel.position.z = 0.045;
  group.add(panel);
}
