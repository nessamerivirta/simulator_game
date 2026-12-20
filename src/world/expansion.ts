import type { Area, Ground, Interactable, Prop } from './types';

interface Pocket {
  name: string;
  bounds: readonly [west: number, north: number, east: number, south: number];
  discovery: readonly [x: number, y: number, name: string, text: string];
  tint: 'cyan' | 'purple';
}

const pockets: Pocket[] = [
  { name: 'Lamplighters’ Terraces', bounds: [25, 38, 33, 49], tint: 'cyan',
    discovery: [453, 754, 'Lamp drying rack', 'The Hollow’s lamplighters leave their empty frames here so the warm stone can dry them overnight.'] },
  { name: 'Mirror Shore', bounds: [89, 1, 96, 7], tint: 'cyan',
    discovery: [1475, 65, 'Reflection marks', 'The lake’s reflection used to reach this ledge. Surveyors cut a notch here each year as its water dropped.'] },
  { name: 'Sporefall Dell', bounds: [72, 39, 81, 49], tint: 'purple',
    discovery: [1218, 756, 'Sporefall', 'The pale fronds release their spores in waves. A thin film on the stone glows after each fall.'] },
  { name: 'Growers’ Spring', bounds: [94, 40, 102, 48], tint: 'cyan',
    discovery: [1557, 741, 'Shared spring', 'Growers downstream left clean bowls here so the next family could carry water back to the Glowbeds.'] },
  { name: 'Archive Overflow', bounds: [112, 33, 119, 39], tint: 'purple',
    discovery: [1856, 601, 'Swollen shelves', 'These shelves once held copies of the village records. Only the clay weights that kept the pages flat remain.'] },
  { name: 'Rootglass Hollow', bounds: [155, 11, 168, 19], tint: 'cyan',
    discovery: [2639, 247, 'Roots in glass', 'A cracked panel lies under the roots. New growth has followed the lines in the glass and keeps their shape.'] },
  { name: 'Intake Reservoir', bounds: [127, 40, 133, 46], tint: 'purple',
    discovery: [2084, 718, 'Emergency reservoir', 'A painted gauge shows how much water the intake could store if the surface line ever failed. The needle is worn from use.'] },
];

function contains(bounds: Pocket['bounds'], column: number, row: number) {
  const [west, north, east, south] = bounds;
  return column >= west && column <= east && row >= north && row <= south;
}

export function extendedGround(column: number, row: number): Ground | undefined {
  for (const { bounds } of pockets) {
    if (!contains(bounds, column, row)) continue;
    const [west, north, east, south] = bounds;
    const middle = Math.floor((west + east) / 2);
    if ((column === west || column === east) && (row === north || row === south)) continue;
    return column === middle || row === Math.floor((north + south) / 2) ? 'path'
      : west === 127 || west === 112 ? 'stone' : 'moss';
  }
}

export const expansionAreas: Area[] = pockets.map(({ name, bounds: [west, north, east, south] }) => ({
  name, x: west * 16, y: north * 16, width: (east - west + 1) * 16, height: (south - north + 1) * 16,
}));

export const expansionObjects: Interactable[] = pockets.map(({ discovery: [x, y, name, text] }, index) => ({
  id: `outer-discovery-${index}`, kind: 'inspect', x, y, name,
  discovery: { id: `outer-discovery-${index}`, title: name, text, category: 'field' },
}));

export const expansionProps: Prop[] = pockets.flatMap(({ bounds: [west, north, east, south], tint }, index) => {
  const palette: Prop['kind'] = index === 0 || index === 4 || index === 6 ? 'lantern' : 'crystal';
  return [
    { x: west * 16 + 23, y: north * 16 + 26, kind: palette, tint },
    { x: east * 16 - 4, y: south * 16 - 11, kind: palette, tint },
    { x: west * 16 + 30, y: south * 16 - 18, kind: 'fungus', tint },
    { x: east * 16 - 17, y: north * 16 + 37, kind: 'fungus', tint },
  ];
});
