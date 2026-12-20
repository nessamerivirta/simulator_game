import Phaser from 'phaser';
import type { Building, Prop, WorldMap } from './types';

type Paint = (color: string, x: number, y: number, width: number, height: number) => void;

function painter(context: CanvasRenderingContext2D): Paint {
  return (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
}

function randomGenerator(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const floorColors = {
  chasm: ['#142931', '#192c36', '#1d3039', '#1e3540'],
  moss: ['#244144', '#2a4d49', '#304752', '#26434b'],
  stone: ['#30283e', '#352c44', '#322a41', '#392d47'],
  path: ['#554051', '#5f4657', '#574353', '#62495b'],
  water: ['#143548', '#173b50', '#153948', '#193a4e'],
  wall: ['#171426', '#191629', '#1d192d', '#1a1628'],
  bridge: ['#594047', '#62474d', '#523b44', '#684950'],
};

function paintGround(paint: Paint, map: WorldMap) {
  const random = randomGenerator(8842);
  const size = map.tileSize;
  for (let row = 0; row < map.rows; row++) {
    for (let col = 0; col < map.columns; col++) {
      const kind = map.groundAt(col, row);
      const x = col * size;
      const y = row * size;
      const colors = floorColors[kind];
      paint(colors[Math.floor(random() * colors.length)], x, y, size, size);

      if (kind === 'path') {
        const seam = (row % 2) * 7 + 4;
        paint('#453445', x, y, size, 1);
        paint('#483547', x + seam, y, 1, size);
        paint('#765563', x + seam + 2, y + 2, 4, 1);
      } else if (kind === 'water') {
        paint('#255268', x + 3, y + 5, 6, 1);
        if (map.groundAt(col - 1, row) !== 'water') {
          paint('#1b283f', x, y, 3, size);
          paint('#458683', x + 3, y + 2, 1, size - 4);
        }
      } else if (kind === 'bridge') {
        for (let offset = 0; offset < size; offset += 4) {
          paint('#332734', x + offset, y, 1, size);
          paint('#937067', x + offset + 1, y + 2, 1, size - 4);
        }
        if (map.groundAt(col, row - 1) !== 'bridge') paint('#b28279', x, y + 1, size, 2);
        if (map.groundAt(col, row + 1) !== 'bridge') paint('#a16b68', x, y + size - 3, size, 2);
      } else if (kind === 'wall' && map.groundAt(col, row + 1) !== 'wall') {
        paint('#352941', x, y + 3, size, 13);
        paint('#4e385b', x + 1, y + 3, size - 2, 2);
        paint('#241d34', x + 2, y + 13, size - 3, 3);
      }

      const texture = kind === 'water' ? '#346078' : kind === 'wall' ? '#2b2239' : '#82607544';
      for (let mark = 0; mark < 4; mark++) {
        paint(texture, x + Math.floor(random() * (size - 4)), y + Math.floor(random() * (size - 2)),
          1 + Math.floor(random() * 4), 1);
      }
    }
  }
}

function paintCrystal(paint: Paint, x: number, y: number, purple: boolean) {
  const [shadow, body, light, edge] = purple
    ? ['#4b365f', '#8e56a9', '#ce80e3', '#f4b4ff']
    : ['#235359', '#3b9c9b', '#6ce0cc', '#c2ffdb'];
  paint('#141526', x - 13, y - 3, 27, 8);
  for (const [dx, height, width] of [[-9, 10, 6], [-4, 25, 9], [5, 15, 8]]) {
    paint(shadow, x + dx, y - height + 3, width, height);
    paint(body, x + dx + 1, y - height + 1, width - 2, height - 1);
    paint(light, x + dx + 1, y - height + 3, 2, height - 7);
    paint(edge, x + dx + 2, y - height, width - 4, 2);
    paint(body, x + dx + width - 2, y - 6, 2, 4);
  }
  paint(light, x - 14, y - 4, 2, 2);
  paint(body, x + 16, y, 3, 2);
}

function paintProp(paint: Paint, prop: Prop) {
  const { x, y, kind } = prop;
  switch (kind) {
    case 'crystal':
      paintCrystal(paint, x, y, prop.tint === 'purple');
      break;
    case 'lantern':
      paint('#211925', x - 6, y - 2, 12, 4);
      paint('#402631', x - 2, y - 25, 4, 25);
      paint('#8e5460', x - 1, y - 23, 1, 21);
      paint('#392331', x - 6, y - 27, 12, 11);
      paint('#bb6949', x - 4, y - 25, 8, 8);
      paint('#ffb467', x - 3, y - 24, 6, 6);
      paint('#fff0af', x - 1, y - 23, 2, 4);
      paint('#e88c61', x - 5, y - 28, 10, 2);
      break;
    case 'fungus':
      for (let i = 0; i < 4; i++) {
        const dx = i * 5 - 8;
        const dy = (i % 3) * 3;
        paint('#447a78', x + dx, y - 7 + dy, 2, 7);
        paint('#38726e', x + dx - 2, y - 11 + dy, 6, 4);
        paint('#78d0b8', x + dx - 1, y - 12 + dy, 4, 2);
        paint('#a3e6cb', x + dx, y - 12 + dy, 1, 1);
      }
      break;
    case 'crate':
      paint('#251a28', x - 7, y - 11, 15, 13);
      paint('#8b574a', x - 6, y - 10, 12, 10);
      paint('#af7560', x - 5, y - 9, 10, 2);
      paint('#563545', x - 3, y - 7, 2, 7);
      paint('#563545', x + 3, y - 7, 2, 7);
      break;
    case 'ruin':
      paint('#251d34', x - 13, y - 3, 27, 6);
      paint('#50405e', x - 9, y - 15, 18, 15);
      paint('#796282', x - 7, y - 17, 14, 4);
      paint('#2d253c', x + 4, y - 12, 3, 12);
      paint('#668994', x - 4, y - 11, 2, 7);
      paint('#7eb4aa', x - 2, y - 12, 4, 2);
      break;
  }
}

export function groundTexture(map: WorldMap) {
  const canvas = document.createElement('canvas');
  canvas.width = map.columns * map.tileSize;
  canvas.height = map.rows * map.tileSize;
  const context = canvas.getContext('2d')!;
  paintGround(painter(context), map);
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

export function propTexture(prop: Prop) {
  const canvas = document.createElement('canvas');
  canvas.width = 36;
  canvas.height = 34;
  const context = canvas.getContext('2d')!;
  if (prop.kind === 'crystal') {
    context.translate(18, 29);
    context.scale(0.65, 0.65);
    context.translate(-18, -29);
  }
  paintProp(painter(context), { ...prop, x: 18, y: 29 });
  return canvas;
}

export function actorTexture(scene: Phaser.Scene, key: string, coat: string, hair: string, stride = 0, appearance?: import('./types').Resident['appearance']) {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, 17, 24)!;
  const paint = painter(texture.context);
  paint('#16112070', 1, 20, 15, 4);
  paint('#1e1729', 4, 16, 4, 5 + stride);
  paint('#242032', 9, 16, 4, 5 - stride);
  paint('#968170', 4, 20 + stride, 4, 1);
  paint('#968170', 9, 20 - stride, 4, 1);
  paint('#201626', 1, 9, 15, 8);
  paint(coat, 2, 9, 13, 8);
  paint('#ecc799', 2, 14, 2, 3);
  paint('#c49479', 13, 14, 2, 3);
  paint('#ddbb94', 7, 11, 3, 6);
  paint('#201523', 4, 1, 9, 9);
  paint(hair, 5, 1, 7, 4);
  paint(appearance?.skin ?? '#ce9b80', 5, 5, 7, 5);
  paint(appearance?.skin ?? '#f1c39a', 5, 5, 5, 3);
  paint('#392439', 6, 6, 1, 1);
  paint('#392439', 10, 6, 1, 1);
  if (appearance?.style === 'hood') {
    paint(coat, 3, 0, 11, 3);
    paint(coat, 3, 3, 2, 8);
    paint(coat, 12, 3, 2, 8);
  }
  if (appearance?.style === 'beard') paint(hair, 5, 8, 7, 3);
  if (appearance?.style === 'bun') paint(hair, 7, 0, 4, 3);
  if (appearance?.style === 'braid') paint(hair, 11, 4, 1, 8);
  texture.refresh();
}

export function hangingCrystalTexture(purple: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 70;
  canvas.height = 48;
  const context = canvas.getContext('2d')!;
  const colors = purple ? ['#584071', '#9273ca', '#e3bfff'] : ['#2b6477', '#4abac1', '#baf5e9'];
  const draw = painter(context);
  const shards = [[25, 12, 3, 25], [35, 15, 5, 31], [44, 11, 3, 23]];
  for (const [x, y, width, length] of shards) {
    for (let row = y; row < length; row++) {
      const half = Math.min(Math.floor((length - row) * 0.6), width);
      draw(colors[0], x - half, row, half * 2 + 1, 1);
      draw(colors[1], x - half, row, half + 1, 1);
      if (half >= 2) draw(colors[2], x - half + 1, row, 1, 1);
    }
  }
  // The rock cap covers the shard roots and catches their reflected light.
  const rock = (color: string, points: readonly (readonly [number, number])[]) => {
    context.fillStyle = color;
    context.beginPath();
    for (const [x, y] of points) context.lineTo(x, y);
    context.closePath();
    context.fill();
  };
  rock('#1b1b2c', [[1, 2], [15, 1], [29, 3], [41, 0], [62, 3], [69, 8],
    [58, 12], [48, 16], [37, 20], [28, 17], [17, 15], [12, 10], [3, 9]]);
  rock('#313148', [[7, 6], [21, 6], [29, 3], [38, 6], [47, 3], [61, 6], [56, 10],
    [38, 12], [30, 15], [20, 12], [17, 9]]);
  rock(purple ? '#514263' : '#35505a', [[17, 12], [27, 13], [32, 12], [41, 10], [52, 10],
    [48, 15], [39, 19], [33, 17], [27, 17]]);
  return canvas;
}

export function objectTexture(kind: import('./types').Interactable['kind']) {
  const canvas = document.createElement('canvas');
  canvas.width = 28;
  canvas.height = 31;
  const draw = painter(canvas.getContext('2d')!);
  draw('#141322', 2, 26, 24, 4);
  if (kind === 'mechanism') {
    draw('#38345e', 6, 8, 16, 20);
    draw('#7964a0', 8, 4, 12, 21);
    draw('#ac9bd2', 10, 4, 8, 2);
    draw('#35234e', 10, 8, 8, 9);
    draw('#61d6d3', 11, 10, 6, 2);
    draw('#d2ffff', 13, 9, 2, 7);
    draw('#604675', 4, 23, 20, 4);
  } else {
    draw('#4b445e', 7, 18, 14, 10);
    draw('#72708f', 6, 17, 16, 3);
    if (kind === 'collect') {
      draw('#398b9d', 12, 5, 5, 12);
      draw('#a6ffe4', 13, 3, 2, 14);
    } else {
      draw('#937188', 7, 10, 14, 8);
      draw('#ddc0ab', 8, 10, 12, 6);
      draw('#634d6b', 10, 12, 8, 1);
      draw('#634d6b', 11, 14, 5, 1);
    }
  }
  return canvas;
}

export function creatureTexture(species: import('./types').Creature['species']) {
  const canvas = document.createElement('canvas');
  canvas.width = 20;
  canvas.height = 10;
  const draw = painter(canvas.getContext('2d')!);
  if (species === 'glider') {
    draw('#296d79', 1, 5, 18, 2);
    draw('#52a8a2', 4, 4, 12, 2);
    draw('#a6ead6', 8, 3, 4, 3);
    draw('#296d79', 9, 7, 2, 2);
  } else if (species === 'lantern-slug') {
    draw('#325b49', 2, 7, 16, 3);
    draw('#689661', 5, 5, 11, 3);
    draw('#dbc783', 6, 4, 3, 2);
    draw('#f3e19c', 13, 4, 3, 2);
    draw('#a6be69', 16, 3, 1, 4);
  } else {
    draw('#221e2e', 2, 6, 16, 2);
    draw('#414257', 4, 3, 12, 4);
    draw('#80668c', 6, 2, 7, 2);
    for (const x of [3, 7, 12, 16]) draw('#332e3d', x, 7, 2, 3);
    draw('#f0b968', 6, 5, 2, 1);
    draw('#f0b968', 12, 5, 2, 1);
  }
  return canvas;
}
