import type { Area, Building, Gate, Ground, Interactable, Prop } from './types';

export const reachColumns = 112;

export function reachGround(column: number, row: number): Ground {
  const edge = 4 + Math.round(2 * Math.sin(column * 0.41));
  if (row < edge || row >= 46 - edge || column >= reachColumns - 3) return 'wall';
  const cleft = 80 + Math.round(1.7 * Math.sin(row * 0.38));
  if (row >= 17 && row <= 29 && Math.abs(column - cleft) <= 3) {
    return row >= 22 && row <= 24 ? 'bridge' : 'chasm';
  }
  if ((column - 95) ** 2 / 32 + (row - 9) ** 2 / 8 < 1 ||
      (column - 91) ** 2 / 9 + (row - 37) ** 2 / 7 < 1) return 'wall';
  if (row >= 22 && row <= 24 && column >= 72 && column <= 89) return 'path';
  if ((row >= 13 && row <= 15) || (row >= 31 && row <= 34) ||
      (column >= 85 && column <= 87 && row >= 14 && row <= 34)) return 'path';
  return row > 24 && column < 92 ? 'moss' : 'stone';
}

function blend(value: number) {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}

export function reachHeight(x: number, y: number) {
  const extent = blend((x - 1030) / 140) * (1 - blend((x - 1380) / 54));
  const north = 40 * (1 - blend((y - 248) / 108));
  const grove = 26 * blend((y - 438) / 85);
  const bridge = 32 * blend((x - 1140) / 95) * (1 - blend((x - 1348) / 85)) *
    (1 - blend((Math.abs(y - 376) - 25) / 64));
  if (x >= 1120 && reachGround(Math.floor(x / 16), Math.floor(y / 16)) === 'chasm') return -104;
  return (north - grove + Math.sin(x / 56) * Math.sin(y / 64) * 5) * extent + bridge;
}

export const reachAreas: Area[] = [
  { name: 'Glassreach', x: 1040, y: 0, width: 750, height: 736 },
  { name: 'High Shelf', x: 1130, y: 110, width: 280, height: 153 },
  { name: 'The Needle Crossing', x: 1220, y: 350, width: 146, height: 52 },
  { name: 'Gloam Grove', x: 1090, y: 490, width: 280, height: 168 },
  { name: 'The Echo Niche', x: 1512, y: 138, width: 153, height: 90 },
  { name: 'The Listening Vault', x: 1410, y: 240, width: 245, height: 270 },
  { name: 'The Unmarked Stair', x: 1651, y: 305, width: 90, height: 135 },
];

export const reachBuildings: Building[] = [
  { x: 1346, y: 329, width: 22, height: 23, roof: 'ancient', elevation: 130 },
  { x: 1346, y: 408, width: 22, height: 23, roof: 'ancient', elevation: 94 },
  { x: 1510, y: 134, width: 144, height: 19, roof: 'ancient', elevation: 44 },
  { x: 1510, y: 153, width: 16, height: 42, roof: 'ancient', elevation: 43 },
  { x: 1640, y: 153, width: 14, height: 65, roof: 'ancient', elevation: 61 },
  { x: 1530, y: 213, width: 57, height: 12, roof: 'ancient', elevation: 32 },
  { x: 1420, y: 248, width: 235, height: 19, roof: 'ancient' },
  { x: 1420, y: 468, width: 235, height: 19, roof: 'ancient' },
  { x: 1420, y: 267, width: 19, height: 65, roof: 'ancient' },
  { x: 1420, y: 389, width: 19, height: 79, roof: 'ancient' },
  { x: 1636, y: 267, width: 19, height: 66, roof: 'ancient' },
  { x: 1636, y: 384, width: 19, height: 84, roof: 'ancient' },
  { x: 1655, y: 310, width: 80, height: 23, roof: 'ancient' },
  { x: 1655, y: 384, width: 80, height: 23, roof: 'ancient' },
  { x: 1730, y: 333, width: 15, height: 51, roof: 'ancient' },
  { x: 1535, y: 290, width: 24, height: 28, roof: 'ancient' },
  { x: 1535, y: 408, width: 24, height: 28, roof: 'ancient' },
];

export const reachGates: Gate[] = [
  { id: 'listening-seam', x: 1636, y: 333, width: 19, height: 51, roof: 'ancient' },
];

export const reachObjects: Interactable[] = [
  {
    id: 'needle-mark', name: 'Needle crossing marker', x: 1370, y: 374, kind: 'inspect',
    discovery: {
      id: 'needle-mark', title: 'The Needle Crossing',
      text: 'Notches run up the stone like a tide chart. The highest mark is cut on the far side.',
    },
  },
  {
    id: 'echo-niche', name: 'Weathered votive', x: 1606, y: 175, kind: 'inspect',
    discovery: {
      id: 'echo-niche', title: 'The echo niche',
      text: 'Tiny lampholders face into a cleft in the rock. Something on the other side answers the dripping water.',
    },
  },
  {
    id: 'bridge-log', name: 'Water-stained logbook', x: 862, y: 425, kind: 'inspect',
    discovery: {
      id: 'bridge-log', title: 'Water-stained logbook',
      text: '“North shelf for stone. South grove for glass. Both roads meet at the listening doors.”',
    },
  },
  {
    id: 'north-inscription', name: 'Split inscription', x: 1244, y: 216, kind: 'inspect',
    discovery: {
      id: 'north-inscription', title: 'The missing note',
      text: '“Return the throat of glass to the listening engine. The wall will remember its opening.”',
    },
  },
  {
    id: 'glass-reed', name: 'Glass reed', x: 1254, y: 554, kind: 'collect',
    item: 'Glass reed', description: 'A hollow crystal that hums when you turn it toward the ruin.',
  },
  {
    id: 'listening-engine', name: 'Listening engine', x: 1579, y: 353, kind: 'mechanism',
    gate: 'listening-seam', requires: 'Glass reed',
    hint: 'Three rings turn in silence. The narrow, hollow socket is empty.',
    success: {
      id: 'listening-engine', title: 'A wall that listens',
      text: 'The reed sings in the socket. An unmarked section of the east wall slides aside.',
    },
  },
  {
    id: 'hidden-stair', name: 'Unmarked wall', x: 1632, y: 358, kind: 'gate',
    gate: 'listening-seam', hint: 'The stone is seamless, except for a thin line of cold air.',
  },
  {
    id: 'stair-tablet', name: 'Buried survey', x: 1712, y: 356, kind: 'inspect',
    discovery: {
      id: 'stair-tablet', title: 'Survey of the upper dark',
      text: 'The survey labels the Hollow as level seven. One arrow points up and is marked “outside the machine.”',
    },
  },
];

export const reachProps: Prop[] = [
  { kind: 'lantern', x: 1168, y: 359 }, { kind: 'lantern', x: 1237, y: 356 },
  { kind: 'lantern', x: 1364, y: 394 }, { kind: 'lantern', x: 1371, y: 214 },
  { kind: 'lantern', x: 1346, y: 524 },
  ...[
    [1109, 218], [1169, 189], [1218, 262], [1281, 182], [1357, 253], [1434, 192],
    [1107, 509], [1176, 565], [1220, 529], [1274, 583], [1317, 495], [1386, 539], [1503, 212], [1567, 167], [1613, 190],
    [1366, 345], [1396, 398], [1451, 442], [1594, 425], [1672, 353], [1714, 453],
  ].map(([x, y], i): Prop => ({ kind: 'crystal', x, y, tint: i % 3 === 0 ? 'purple' : 'cyan' })),
  ...[
    [1073, 524], [1104, 545], [1136, 507], [1185, 538], [1218, 565], [1255, 571],
    [1297, 551], [1320, 530], [1375, 491], [1414, 546], [1510, 515], [1650, 524],
    [1192, 348], [1194, 409], [1368, 356], [1394, 380], [1540, 192], [1579, 187], [1075, 240], [1127, 252], [1299, 218], [1362, 194],
  ].map(([x, y]): Prop => ({ kind: 'fungus', x, y })),
];
