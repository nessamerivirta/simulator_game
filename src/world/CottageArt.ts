import type { Building } from './types';

const EAVE = 30;
const PITCH = 23;

const palettes = {
  copper: ['#c59572', '#7b403d', '#b96b52'],
  slate: ['#b2a292', '#3c4d64', '#69839a'],
  violet: ['#ba999c', '#57405d', '#8e6e8d'],
};

interface Face {
  texture: ImageData;
  heightAt: Uint8Array;
}

export interface CottageArt {
  front: Face;
  side: Face;
}

function paintFace(length: number, gable: boolean, palette: readonly string[]): Face {
  const height = EAVE + PITCH + 2;
  const canvas = document.createElement('canvas');
  canvas.width = length;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  const [plaster, roof, trim] = palette;
  function paint(color: string, x: number, z: number, w: number, h: number) {
    context.fillStyle = color;
    context.fillRect(x, height - z - h, w, h);
  }
  paint(plaster, 0, 0, length, height);
  paint('#554552', 0, 0, length, 5);
  for (let x = 1; x < length; x += 8) paint('#85706b', x, 2 + (x % 3), 5, 1);
  for (let x = 3; x < length; x += 7) {
    const z = 7 + (x * 19) % 18;
    paint('#6e435229', x, z, 4, 1);
    paint('#fff0c04a', x + 2, z + 4, 3, 1);
  }
  paint('#61414a', 0, 25, length, 4);
  paint('#966155', 0, 28, length, 1);
  for (const x of [0, Math.round(length * 0.32), Math.round(length * 0.68), length - 3]) {
    paint('#553845', x, 4, 3, 24);
    paint('#88565a', x + 2, 5, 1, 21);
  }
  const windows = gable ? [0.19, 0.81] : [0.19, 0.5, 0.81];
  for (const center of windows) {
    const x = Math.round(length * center) - 5;
    paint('#5b3946', x - 5, 10, 20, 13);
    paint(trim, x - 4, 11, 3, 10);
    paint(trim, x + 11, 11, 3, 10);
    paint('#9e523d', x, 11, 10, 11);
    paint('#ffd18c', x + 1, 13, 8, 8);
    paint('#fff0b4', x + 2, 17, 5, 3);
    paint('#a3624b', x + 4, 12, 1, 10);
    paint('#87544b', x, 16, 10, 1);
    paint('#67444b', x - 1, 9, 12, 2);
    paint('#c68b67', x - 1, 10, 12, 1);
  }
  if (gable) {
    const x = Math.floor(length / 2);
    paint('#6c493f', x - 8, 1, 16, 23);
    paint('#9b6450', x - 6, 2, 12, 20);
    for (let plank = x - 5; plank <= x + 5; plank += 3) paint('#784b45', plank, 2, 1, 20);
    paint('#e9b46b', x + 4, 9, 2, 2);
    paint('#322734', x - 6, 0, 12, 2);
    paint('#ba8672', x - 7, 22, 14, 1);
  }

  const heightAt = new Uint8Array(length);
  for (let x = 0; x < length; x++) {
    const crown = gable ? Math.floor(PITCH * (1 - Math.abs(2 * x / (length - 1) - 1))) : 8;
    const top = EAVE + crown;
    heightAt[x] = top;
    if (gable) {
      paint('#8c665b', x, EAVE, 1, crown);
      for (let z = EAVE + 3; z < top - 4; z += 4) paint('#643f43', x, z, 1, 1);
      paint(roof, x, Math.max(EAVE - 1, top - 5), 1, Math.min(5, crown + 1));
      paint(trim, x, top - 2, 1, 2);
    } else {
      paint(roof, x, EAVE - 3, 1, crown + 3);
      if (x % 7 < 5) paint(trim, x, EAVE + 4, 1, 2);
      if ((x + 3) % 7 < 5) paint(trim, x, EAVE, 1, 1);
    }
    paint('#482c3d', x, EAVE - 2, 1, 2);
  }
  return { texture: context.getImageData(0, 0, length, height), heightAt };
}

export function cottageArt(building: Building): CottageArt | undefined {
  if (building.roof === 'ancient') return undefined;
  const palette = palettes[building.roof];
  return { front: paintFace(building.width, true, palette), side: paintFace(building.height, false, palette) };
}
