import type { Area, Ground, Interactable, Prop } from './types';

interface District {
  name: string;
  bounds: readonly [number, number, number, number];
  entry: readonly [number, number, number, number];
  tint: number;
  floor: Ground;
  discovery: readonly [number, number, string, string];
}

// Entries overlap the old map. The larger sections extend the existing
// regions directly, so saved positions and the order of the gates still work.
export const districts: readonly District[] = [
  { name: 'Lantern Hollow', bounds: [5, 38, 64, 81], entry: [25, 38, 33, 54], tint: 0x826b55, floor: 'stone',
    discovery: [512, 1064, 'Community bakehouse', 'At the end of the lamp shift, families baked here on stone warmed by the river. Each door has its own bread stamp.'] },
  { name: 'Stillwater Lake', bounds: [88, 1, 113, 18], entry: [88, 5, 99, 11], tint: 0x577a88, floor: 'stone',
    discovery: [1681, 139, 'White shoreline', 'White mineral rings record where the water stood before the current slowed.'] },
  { name: 'Gloam Grove', bounds: [68, 43, 91, 83], entry: [72, 44, 81, 57], tint: 0x64526f, floor: 'moss',
    discovery: [1287, 1052, 'The spore canopy', 'The tallest caps shelter smaller growth from the falling spores. In the still air, their light looks like rain.'] },
  { name: 'The Glowbeds', bounds: [92, 40, 109, 80], entry: [94, 41, 102, 55], tint: 0x4a806f, floor: 'moss',
    discovery: [1598, 1024, 'Shared planting terraces', 'The growers marked their beds with household emblems. An open palm means anyone may harvest here.'] },
  { name: 'The Relay Archive', bounds: [111, 38, 122, 59], entry: [112, 35, 119, 52], tint: 0x756775, floor: 'stone',
    discovery: [1865, 839, 'Archive index', 'The low chambers kept the village birth records. The oldest entry lists a place simply called Outside.'] },
  { name: 'The Overgrowth', bounds: [153, 2, 200, 32], entry: [154, 11, 176, 19], tint: 0x507b61, floor: 'moss',
    discovery: [2934, 277, 'Root canopy', 'The roots carry clear drops down from the ceiling. Where the water falls, the leaves angle up toward it.'] },
  { name: 'Upper Conduit', bounds: [124, 44, 134, 75], entry: [127, 43, 133, 59], tint: 0x646263, floor: 'stone',
    discovery: [2074, 1112, 'Intake control ledger', 'A maintenance crew logged the rare days when rain from above entered the reserve.'] },
  { name: 'The Singing Geodes', bounds: [182, 38, 215, 72], entry: [187, 24, 193, 47], tint: 0x72527d, floor: 'stone',
    discovery: [3202, 901, 'Singing geodes', 'Drops strike the hollow crystals at different pitches. The same note drifts across the chamber whenever the wind changes.'] },
];

function inRectangle([left, top, right, bottom]: District['bounds'], x: number, y: number) {
  return x >= left && x <= right && y >= top && y <= bottom;
}

function inCavern([left, top, right, bottom]: District['bounds'], x: number, y: number) {
  const horizontal = (2 * x - left - right) / (right - left);
  const vertical = (2 * y - top - bottom) / (bottom - top);
  return horizontal * horizontal + vertical * vertical <= 1 + Math.sin(x * 0.81 + y * 0.43) * 0.08;
}

function districtAt(column: number, row: number) {
  return districts.find(district => inRectangle(district.entry, column, row) || inCavern(district.bounds, column, row));
}

export function districtGround(column: number, row: number): Ground | undefined {
  const district = districtAt(column, row);
  if (!district) return;
  const [left, top, right, bottom] = district.bounds;
  const [, , east] = district.entry;
  // A lake inlet and a geode pool make shoreline routes instead of open squares.
  const pool = district.name === 'Stillwater Lake' ? [111, 8, 2.8, 3.2]
    : district.name === 'The Singing Geodes' ? [203, 61, 6, 5] : undefined;
  if (pool && ((column - pool[0]) / pool[2]) ** 2 + ((row - pool[1]) / pool[3]) ** 2 < 1) return 'water';
  const center = (left + right) / 2 + Math.sin(row * 0.27) * 2;
  const entryCenter = (district.entry[0] + east) / 2;
  const nearEntry = inRectangle(district.entry, column, row);
  if (Math.abs(column - (nearEntry ? entryCenter : center)) < 1.65 || Math.abs(row - (top + bottom) / 2) < 1.3) return 'path';
  return district.floor;
}

const coreTints: Readonly<Record<string, number>> = {
  'Lantern Hollow': 0x826b55,
  'Stillwater Lake': 0x577a88,
  'High Shelf': 0x577082,
  'Gloam Grove': 0x64526f,
  'The Needle Crossing': 0x436f76,
  'The Glowbeds': 0x4a806f,
  'The Relay Archive': 0x756775,
  'The Overgrowth': 0x507b61,
  'Rainroot Pool': 0x4a796d,
  'The Sunwell': 0x73734f,
  'Upper Conduit': 0x646263,
  'Restricted intake': 0x646263,
};

export function districtTint(column: number, row: number, areas: readonly Area[]) {
  const district = districtAt(column, row);
  if (district) return district.tint;
  const x = (column + 0.5) * 16;
  const y = (row + 0.5) * 16;
  const area = areas.filter(area => x >= area.x && x < area.x + area.width && y >= area.y && y < area.y + area.height).at(-1);
  return coreTints[area?.name ?? (column < 65 ? 'Lantern Hollow' : '')];
}

export const districtAreas: Area[] = districts.map(({ name, bounds: [x, y, right, bottom], entry }) => {
  const top = Math.min(y, entry[1]);
  return { name, x: x * 16, y: top * 16, width: (right - x + 1) * 16, height: (bottom - top + 1) * 16 };
});

export const districtObjects: Interactable[] = districts.map(({ discovery: [x, y, name, text] }, index) => ({
  id: `district-discovery-${index}`, kind: 'inspect', x, y, name,
  discovery: { id: `district-discovery-${index}`, title: name, text, category: 'field' },
}));

export const geodeCrowns = [[3040, 798, 17, 31], [3145, 858, 24, 50],
  [3275, 937, 32, 63], [3337, 1014, 20, 45], [3139, 1020, 25, 52]] as const;

export const districtProps: Prop[] = districts.flatMap(district => {
  const [left, top, right, bottom] = district.bounds;
  const props: Prop[] = [];
  if (district.floor === 'stone' && district.name !== 'Stillwater Lake' && district.name !== 'The Singing Geodes') return props;
  for (let row = top + 4; row < bottom - 2; row += 6) {
    for (let col = left + 3; col < right - 2; col += 6) {
      const offset = (row * 3 + col * 7) % 3 - 1;
      const column = col + offset;
      if (districtAt(column, row) !== district || districtGround(column, row) !== district.floor) continue;
      const kind = district.floor === 'moss' ? 'fungus' : 'crystal';
      props.push({ x: column * 16 + 8, y: row * 16 + 8, kind, tint: offset === -1 ? 'purple' : 'cyan' });
    }
  }
  return props;
});
for (const [x, y] of geodeCrowns) {
  districtProps.push({ x, y, kind: 'crystal', tint: 'purple' });
}

export function districtRelief(x: number, y: number) {
  // Blended hills start beyond the earlier map so the old walks, bridges,
  // and scripted interaction coordinates still meet their original surfaces.
  const blend = (distance: number) => {
    const t = Math.max(0, Math.min(1, distance / 160));
    return t * t * (3 - 2 * t);
  };
  if (y > 760 && x < 1110) {
    return blend(y - 760) * (8 + 5 * Math.sin(x / 133) + 3 * Math.cos(y / 78));
  }
  if (y > 780 && x >= 1110 && x < 1744) {
    return blend(y - 780) * (12 + 8 * Math.sin(x / 117 + y / 129) + 4 * Math.cos(y / 65));
  }
  if (x > 2700 && y < 530) {
    return blend(x - 2700) * (9 + 7 * Math.cos(y / 64) + 5 * Math.sin(x / 83));
  }
  return 0;
}
