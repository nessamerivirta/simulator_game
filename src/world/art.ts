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

const roofColors = {
  copper: ['#674052', '#8c4d56', '#aa6460'],
  slate: ['#35405b', '#455474', '#626d8b'],
  violet: ['#48314f', '#614163', '#826086'],
};

function paintBuilding(paint: Paint, building: Building) {
  const { x, y, width, height, roof } = building;
  const [shade, tile, shine] = roofColors[roof];
  const front = y + height;
  paint('#100f1c99', x - 5, y + 8, width + 15, height + 1);
  paint('#1b1728', x, y, width, height);
  paint('#553b4b', x + 3, front - 25, width - 6, 23);
  paint('#775060', x + 3, front - 25, width - 6, 3);
  paint('#362636', x + 3, front - 5, width - 6, 3);
  for (let beam = x + 7; beam < x + width - 4; beam += 19) {
    paint('#2b2132', beam, front - 22, 3, 18);
    paint('#96646b', beam + 3, front - 20, 1, 13);
  }

  const roofHeight = height - 23;
  for (let row = 0; row < roofHeight; row += 4) {
    const inset = Math.max(0, 10 - row);
    const span = width - inset * 2;
    paint(shade, x + inset, y + row, span, Math.min(4, roofHeight - row));
    paint(row < roofHeight / 2 ? tile : shade, x + inset + 2, y + row, span - 4, 2);
    for (let seam = x + inset + 5 + row % 8; seam < x + width - inset - 4; seam += 9) {
      paint(shine, seam, y + row, 4, 1);
      paint('#24192677', seam + 4, y + row, 1, Math.min(3, roofHeight - row));
    }
  }
  paint(shine, x + 11, y, width - 22, 2);
  paint('#271e31', x - 2, y + roofHeight - 2, width + 4, 4);
  paint(shade, x, y + roofHeight - 2, width, 1);
  paint('#2c2132', x + width - 23, y + 7, 9, 15);
  paint('#765363', x + width - 25, y + 7, 13, 3);

  const center = x + Math.floor(width / 2);
  paint('#271b29', center - 7, front - 19, 14, 19);
  paint('#ab705e', center - 6, front - 18, 12, 2);
  paint('#423035', center - 4, front - 15, 8, 13);
  paint('#eaa46a', center + 2, front - 7, 1, 1);
  paint('#9b6c66', center - 8, front - 2, 16, 2);
  for (const window of [x + 16, x + width - 26]) {
    paint('#271c2a', window - 1, front - 19, 12, 12);
    paint('#a7534c', window, front - 18, 10, 9);
    paint('#f4a66a', window + 1, front - 17, 8, 6);
    paint('#ffcf89', window + 2, front - 17, 3, 3);
    paint('#663743', window + 4, front - 18, 2, 9);
    paint('#c07d68', window - 1, front - 9, 12, 2);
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

export function paintWorld(scene: Phaser.Scene, map: WorldMap) {
  const width = map.columns * map.tileSize;
  const height = map.rows * map.tileSize;
  const key = `terrain-${map.name}`;
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, width, height)!;
    const paint = painter(texture.context);
    paintGround(paint, map);
    for (const building of map.buildings) paintBuilding(paint, building);
    for (const prop of map.props) paintProp(paint, prop);
    texture.refresh();
  }
  scene.add.image(0, 0, key).setOrigin(0);
}

export function actorTexture(scene: Phaser.Scene, key: string, coat: string, hair: string, stride = 0) {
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
  paint('#ce9b80', 5, 5, 7, 5);
  paint('#f1c39a', 5, 5, 5, 3);
  paint('#392439', 6, 6, 1, 1);
  paint('#392439', 10, 6, 1, 1);
  texture.refresh();
}
