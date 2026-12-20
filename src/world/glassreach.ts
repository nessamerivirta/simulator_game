import type { Area, Building, Gate, Ground, Interactable, Prop } from './types';

export const reachColumns = 125;

export function reachGround(column: number, row: number): Ground {
  if (column >= 110) {
    if (column >= 123 || row < 26 || row > 32) return 'wall';
    return row >= 28 && row <= 30 ? 'path' : 'stone';
  }
  const edge = 4 + Math.round(2 * Math.sin(column * 0.41));
  if (row < edge || row >= 46 - edge || column >= reachColumns - 3) return 'wall';
  if (row === 11 && column >= 75 && column <= 85) return 'path';
  if ((column - 81) ** 2 / 61 + (row - 8) ** 2 / 10 < 1) return 'water';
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
  const ground = reachGround(Math.floor(x / 16), Math.floor(y / 16));
  if (x >= 1120 && ground === 'chasm') return -104;
  if (x >= 1120 && ground === 'water') return 33;
  return (north - grove + Math.sin(x / 56) * Math.sin(y / 64) * 5) * extent + bridge;
}

export const reachAreas: Area[] = [
  { name: 'Glassreach', x: 1040, y: 0, width: 750, height: 736 },
  { name: 'Silt Cut', x: 1662, y: 152, width: 83, height: 109 },
  { name: 'The Relay Archive', x: 1775, y: 415, width: 197, height: 113 },
  { name: 'High Shelf', x: 1130, y: 110, width: 280, height: 153 },
  { name: 'Stillwater Lake', x: 1152, y: 64, width: 277, height: 122 },
  { name: 'The Needle Crossing', x: 1220, y: 350, width: 146, height: 52 },
  { name: 'Gloam Grove', x: 1090, y: 490, width: 280, height: 168 },
  { name: 'The Echo Niche', x: 1512, y: 138, width: 153, height: 90 },
  { name: 'The Glowbeds', x: 1410, y: 240, width: 245, height: 270 },
  { name: 'The Unmarked Stair', x: 1651, y: 305, width: 90, height: 135 },
];

export const reachBuildings: Building[] = [
  { x: 1346, y: 329, width: 22, height: 23, roof: 'ancient', elevation: 130 },
  { x: 1346, y: 408, width: 22, height: 23, roof: 'ancient', elevation: 94 },
  { x: 1510, y: 134, width: 144, height: 19, roof: 'ancient', elevation: 44 },
  { x: 1510, y: 153, width: 16, height: 42, roof: 'ancient', elevation: 43 },
  { x: 1640, y: 153, width: 14, height: 65, roof: 'ancient', elevation: 61 },
  { x: 1530, y: 213, width: 57, height: 12, roof: 'ancient', elevation: 32 },
  { x: 1660, y: 145, width: 18, height: 59, roof: 'ancient', elevation: 70 },
  { x: 1712, y: 176, width: 20, height: 80, roof: 'ancient', elevation: 62 },
  { x: 1420, y: 248, width: 66, height: 19, roof: 'ancient', elevation: 22 },
  { x: 1555, y: 248, width: 100, height: 19, roof: 'ancient', elevation: 31 },
  { x: 1420, y: 468, width: 85, height: 19, roof: 'ancient', elevation: 24 },
  { x: 1570, y: 468, width: 85, height: 19, roof: 'ancient', elevation: 32 },
  { x: 1420, y: 267, width: 19, height: 65, roof: 'ancient', elevation: 25 },
  { x: 1420, y: 389, width: 19, height: 79, roof: 'ancient', elevation: 29 },
  { x: 1636, y: 267, width: 19, height: 66, roof: 'ancient' },
  { x: 1636, y: 384, width: 19, height: 84, roof: 'ancient' },
  { x: 1655, y: 310, width: 80, height: 23, roof: 'ancient' },
  { x: 1655, y: 384, width: 80, height: 23, roof: 'ancient' },
  { x: 1730, y: 333, width: 15, height: 51, roof: 'ancient' },
  { x: 1535, y: 290, width: 24, height: 28, roof: 'ancient' },
  { x: 1535, y: 408, width: 24, height: 28, roof: 'ancient' },
];

export const reachGates: Gate[] = [
  { id: 'overgrowth-door', x: 1856, y: 403, width: 64, height: 13, roof: 'ancient', form: 'shutter', elevation: 38 },
  { id: 'stillwater-sluice', x: 1176, y: 160, width: 39, height: 29, roof: 'ancient', form: 'water', elevation: 7 },
  { id: 'upper-conduit', x: 1942, y: 415, width: 18, height: 114, roof: 'ancient', elevation: 66, form: 'bulkhead' },
  { id: 'listening-seam', x: 1636, y: 333, width: 19, height: 51, roof: 'ancient' },
];

export const reachObjects: Interactable[] = [
  {
    id: 'lake-gauge', name: 'Stillwater gauge', x: 1283, y: 185, kind: 'inspect',
    discovery: {
      id: 'lake-cup', title: 'The Cup at Stillwater',
      text: 'A Cup is cut into the gauge above the waterline. The lake is motionless until a ring of ripples arrives without a drop falling.',
    },
  },
  {
    id: 'iven-notes', name: 'Iven’s field notebook', x: 1386, y: 181, kind: 'inspect',
    discovery: {
      id: 'iven-field-notes', title: 'Iven’s last field notes',
      text: '“The lake ripples when the beacon flashes late. The old pipes at the Glowbeds carry the same beat. I’m going to the archive on the southeast trail to see where they lead.”',
    },
  },
  {
    id: 'grove-bed', name: 'Carved growing bed', x: 1278, y: 527, kind: 'inspect',
    discovery: {
      id: 'grove-frond', title: 'The Frond in Gloam Grove',
      text: 'A Frond is cut into the rim. Filaments descend from the carving into the wet stone where the fungi feed.',
    },
  },
  {
    id: 'spore-folio', name: 'Spore survey', x: 1189, y: 580, kind: 'inspect',
    discovery: {
      id: 'spore-folio', title: 'Two ways to cast spores',
      text: 'A field sketch distinguishes pale caps that release spores when struck from green caps that wait for the cavern to warm.',
    },
  },
  {
    id: 'silt-keepsake', name: 'Carved silt token', x: 1694, y: 209, kind: 'collect',
    item: 'Silt token', description: 'A smooth stone with a spiral thumbprint. Children once traded these along the old maintenance cut.',
  },
  { id: 'glowbeds-ledger', name: 'Growers’ tally', kind: 'inspect', x: 1493, y: 353,
    discovery: { id: 'glowbeds-ledger', title: 'The Glowbeds',
      text: 'Families brought their lamps here at the end of each shift. Children watered the beds, and the growers traded glowcaps for bread and salt.' } },
  { id: 'lake-sluice', name: 'Stuck lake sluice', kind: 'mechanism', form: 'valve', x: 1164, y: 187,
    gate: 'stillwater-sluice', hint: '',
    success: { id: 'lake-sluice', title: 'A shelf below Stillwater',
      text: 'You push the stuck lever free. Water drains from the low shelf beside the sluice, exposing an old survey marker.' } },
  { id: 'lake-survey', name: 'Exposed survey marker', kind: 'inspect', x: 1192, y: 173, afterGate: 'stillwater-sluice',
    discovery: { id: 'lake-survey', title: 'Survey route to open air', category: 'field',
      text: 'A line climbs from the lake to the Upper Conduit. Small tool marks show where crews once stopped to service the route to open air.' } },
  { id: 'north-service-door', name: 'Jammed north service door', kind: 'gate', x: 1884, y: 418,
    gate: 'overgrowth-door', hint: 'The door has stopped partway up. A chain runs west along the wall into the winch alcove.' },
  { id: 'winch-stone', name: 'Stone wedged in the winch', kind: 'mechanism', form: 'rock', x: 1819, y: 443,
    gate: 'winch-cleared', once: true, hint: '',
    success: { id: 'winch-cleared', title: 'The winch is clear',
      text: 'You pry the stone out of the gears. The winch handle moves freely now.' } },
  { id: 'north-winch', name: 'North door winch', kind: 'mechanism', form: 'winch', x: 1824, y: 425,
    gate: 'overgrowth-door', afterDiscovery: 'winch-cleared', hint: 'A stone is wedged in the gears beside the winch. Clear it before you turn the handle.',
    success: { id: 'overgrowth-door', title: 'The north door is open',
      text: 'You crank the handle. The chain pulls the door up, opening the north trail into the Overgrowth.' } },
  {
    id: 'archive-cylinder', name: 'Iven’s recording cylinder', x: 1846, y: 472, kind: 'inspect',
    discovery: {
      id: 'archive-recording', title: 'A signal from above',
      text: '“I heard a reply before I sent my signal. Whatever sent it is also reaching the beacon back home. I’m taking the north service door into the Overgrowth. If it jams again, follow the chain west to the winch.”',
    },
  },
  {
    id: 'upper-door', name: 'Closed flood barrier', x: 1938, y: 472, kind: 'gate', gate: 'upper-conduit',
    hint: 'The warning plate says the barrier stays shut while the service stair is flooded. Follow the marked pipe north into the Overgrowth.',
  },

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
      text: '“North shelf for stone. South grove for glass. Both roads meet at the Glowbeds.”',
    },
  },
  {
    id: 'north-inscription', name: 'Split inscription', x: 1244, y: 216, kind: 'inspect',
    discovery: {
      id: 'north-inscription', title: 'The missing note',
      text: '“Return the throat of glass to the growers’ wind organ. The wall will remember its opening.”',
    },
  },
  {
    id: 'glass-reed', name: 'Glass reed', x: 1254, y: 554, kind: 'collect',
    item: 'Glass reed', description: 'A hollow crystal that hums when you turn it toward the ruin.',
  },
  {
    id: 'listening-engine', name: 'Growers’ wind organ', x: 1579, y: 353, kind: 'mechanism',
    gate: 'listening-seam', requires: 'Glass reed',
    hint: 'The old wind organ is silent. Its reed socket is empty.',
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
  { kind: 'lantern', x: 1264, y: 181 }, { kind: 'lantern', x: 1408, y: 168 },
  { kind: 'ruin', x: 1299, y: 151 }, { kind: 'ruin', x: 1901, y: 454 },
  { kind: 'crystal', x: 1834, y: 512, tint: 'purple' }, { kind: 'crystal', x: 1916, y: 431 },
  { kind: 'fungus', x: 1680, y: 178 }, { kind: 'fungus', x: 1707, y: 244 },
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
