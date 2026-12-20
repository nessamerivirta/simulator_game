import type { Area, Building, Discovery, Gate, Ground, Interactable, Prop, Resident } from './types';

export const worldColumns = 172;

export function finaleGround(column: number, row: number): Ground {
  // The archive has an upper branch. Its original east shutter remains the conduit entrance.
  if (column >= 116 && column <= 119 && row >= 16 && row <= 25) return row >= 22 ? 'path' : 'moss';
  if (column >= 123 && column <= 139 && row >= 26 && row <= 32) return row >= 28 && row <= 30 ? 'path' : 'stone';
  if (column >= 127 && column <= 133 && row >= 33 && row <= 39) return column >= 129 && column <= 131 ? 'path' : 'stone';
  if (column < 120 || row < 7 || row > 24) return 'wall';
  const cavern = (column - 139) ** 2 / 454 + (row - 15.5) ** 2 / 77;
  if (cavern > 1 || (column >= 123 && row >= 24)) return 'wall';
  if ((column - 137) ** 2 / 33 + (row - 15) ** 2 / 7 < 1) return 'water';
  if ((row >= 9 && row <= 10) || row === 21 || (column >= 146 && column <= 148)) return 'path';
  return 'moss';
}

export function finaleHeight(x: number, y: number) {
  const column = Math.floor(x / 16);
  const row = Math.floor(y / 16);
  if (row >= 26 || column < 120) return 0;
  if (finaleGround(column, row) === 'water') return -5;
  const edge = Math.min(1, Math.max(0, (x - 1920) / 110));
  return edge * (6 + Math.sin(x / 67) * 2.8 + Math.sin(y / 55) * 4.5);
}

export const reunion: Discovery = {
  id: 'iven-found', title: 'Iven is alive',
  text: 'Iven found an ancient artificial habitat built to keep people alive underground. Its beacon called home for centuries. When the surface collector woke in daylight, every third pulse carried its reply.',
};

export const daylight: Discovery = {
  id: 'surface-reached', title: 'Daylight',
  text: 'Iven and I rode the lift to open air. A living tree grows above the same vent that fed the roots of the Overgrowth. The world outside survived, and the way back to Lantern Hollow is open.',
};

export const finaleAreas: Area[] = [
  { name: 'The Overgrowth', x: 1856, y: 112, width: 739, height: 304 },
  { name: 'Rainroot Pool', x: 2108, y: 187, width: 230, height: 129 },
  { name: 'The Sunwell', x: 2358, y: 145, width: 184, height: 161 },
  { name: 'Upper Conduit', x: 1960, y: 415, width: 267, height: 113 },
  { name: 'Restricted intake', x: 2032, y: 528, width: 112, height: 112 },
];

export const finaleGates: Gate[] = [
  { id: 'lift-shutter', x: 2162, y: 415, width: 17, height: 114, roof: 'ancient', elevation: 70 },
];

export const finaleWalls: Building[] = [
  { x: 2249, y: 158, width: 48, height: 9, roof: 'ancient', elevation: 17 },
  { x: 2312, y: 311, width: 56, height: 10, roof: 'ancient', elevation: 25 },
  { x: 2399, y: 172, width: 13, height: 26, roof: 'ancient', elevation: 58 },
  { x: 2399, y: 259, width: 13, height: 30, roof: 'ancient', elevation: 64 },
  { x: 1962, y: 414, width: 15, height: 77, roof: 'ancient', elevation: 91 },
  { x: 1999, y: 459, width: 16, height: 70, roof: 'ancient', elevation: 91 },
  { x: 2034, y: 492, width: 42, height: 13, roof: 'ancient', elevation: 22 },
  { x: 2035, y: 557, width: 20, height: 51, roof: 'ancient', elevation: 36 },
  { x: 2118, y: 557, width: 24, height: 64, roof: 'ancient', elevation: 42 },
  { x: 2070, y: 421, width: 39, height: 12, roof: 'ancient', elevation: 37 },
];

export const finaleResidents: Resident[] = [{
  id: 'iven', name: 'Iven · Surveyor', coat: '#717082', appearance: { hair: '#55362a', skin: '#bd8b68', style: 'cropped', build: [0.83, 1.08] }, x: 2042, y: 468,
  discovery: reunion,
  dialogue: [
    'You heard it too. I’m alive because these roots pulled water through a cracked pipe. I was wrong to think this was just a cave.',
    'It’s a habitat. Our ancestors built it when the surface became unlivable. The beacon has been calling home all this time.',
    'Sunlight woke a machine on the surface called the collector. It started sending an old signal before I pressed send. Every third flash comes late because the beacon pauses to listen, then flashes blue when it hears the reply.',
    'The green leaf came down the collector’s vent. Its roots are still alive above us. Give the lift power from the collector. Get the cable connected and we can ride up together.',
  ],
  topics: [
    { label: 'Was someone answering?', dialogue: ['The collector had an old return signal. Sunlight woke it up. It told us the way was open, long before I knew how to ask.'] },
    { label: 'Will you come up?', dialogue: ['Yes. I want to see what the leaf was reaching for. The lift can bring us both back.'] },
  ],
}];

export const finaleObjects: Interactable[] = [
  { id: 'iven-overgrowth', name: 'Iven’s trail mark', kind: 'inspect', x: 1920, y: 280,
    discovery: { id: 'iven-overgrowth', title: 'Fresh survey chalk',
      text: '“Still following the green. The paper is getting wet. I crossed before the stair filled. If you follow, look for the fork in the water channel. The old yellow arrows point back to the stair.”' } },
  { id: 'seed-relief', name: 'Buried relief', kind: 'inspect', x: 2043, y: 175,
    discovery: { id: 'root-seed', title: 'The buried seed', text: 'The oldest relief shows a Seed tucked beneath a layer of unbroken stone.' } },
  { id: 'rain-relief', name: 'Rainroot channel', kind: 'inspect', x: 2202, y: 307,
    discovery: { id: 'root-rain', title: 'Rain in the roots', text: 'A Rain mark crowns the channel. The water makes its way uphill through bundles of roots.' } },
  { id: 'sunwell-leaf', name: 'Green shoot', kind: 'inspect', form: 'plant', x: 2413, y: 201,
    discovery: { id: 'root-leaf', title: 'A leaf that turns upward',
      text: 'The Leaf carving faces a crack that carries warm air. A green shoot identical to Mara’s leaf strains toward it.' } },
  { id: 'root-console', name: 'Water channel gate', kind: 'mechanism', form: 'valve', x: 2426, y: 252,
    gate: 'upper-conduit', hint: 'One channel feeds the flooded conduit stair. The other drops into an empty basin.',
    action: { label: 'Turn the gate toward the empty basin',
      other: { label: 'Turn the gate toward the stair', response: 'Water runs toward the stair. The steps stay underwater.' } },
    success: { id: 'conduit-open', title: 'The conduit stair is clear',
      text: 'Water rushes into the basin. The stair is draining. Head back to the east end of the Relay Archive to reach Iven.' } },
  { id: 'stair-channel', name: 'Channel to the stair', kind: 'inspect', x: 2398, y: 222,
    discovery: { id: 'stair-channel', title: 'Water above the stair', text: 'This wet channel drops into a pipe marked with the same stair symbol as the archive. Water is still flowing down it.' } },
  { id: 'catch-basin', name: 'Catch basin', kind: 'inspect', x: 2453, y: 271,
    discovery: { id: 'catch-basin', title: 'Room for the water', text: 'The low basin beside the gate is dry. It could take the water that is filling the stair.' } },
  { id: 'moss-ribbon', name: 'Silverleaf ribbon', kind: 'inspect', form: 'plant', x: 2275, y: 135,
    discovery: { id: 'moss-ribbon', title: 'Silverleaf ribbons', category: 'field',
      text: 'The pale ribbons fold when touched by falling water and unfurl again in the mist.' } },
  { id: 'lichen-lens', name: 'Lichen lens', kind: 'collect', x: 2310, y: 350, item: 'Lichen lens',
    description: 'A small rock lens, worn smooth where a stream gathered light beneath it.',
    discovery: { id: 'lichen-lens', title: 'Lichen lens', category: 'field',
      text: 'Lichen grew in rings around a transparent pebble. Their color shifts when seen through the lens.' } },
  { id: 'intake-warning', name: 'Restricted access plate', kind: 'inspect', x: 2055, y: 548,
    discovery: { id: 'intake-warning', title: 'The forbidden route',
      text: '“Surface access restricted. Do not follow the yellow line without an escort.” Someone from the Hollow later scratched a warning below it: “The sky is sealed for a reason.”' } },
  { id: 'surface-plate', name: 'Faded weather chart', kind: 'inspect', x: 2091, y: 620,
    discovery: { id: 'surface-plate', title: 'Weather above',
      text: 'A faded chart shows clouds, sun and rain over a mountain range. Someone has marked several years of outdoor readings. The last line has been left blank.' } },
  { id: 'service-diagram', name: 'Service diagram', kind: 'inspect', x: 2061, y: 477,
    discovery: { id: 'service-diagram', title: 'How the habitat worked',
      text: 'The lit cable brings power down from the surface. The dark cable leads to the lift. The blue pipe carries signals, not power.' } },
  { id: 'lift-console', name: 'Lift power switch', kind: 'mechanism', form: 'switch', x: 2127, y: 457,
    gate: 'lift-shutter', afterDiscovery: 'iven-found',
    hint: 'A lit cable comes down from the surface. A dark cable runs to the lift. Iven can show you where they meet.',
    action: { label: 'Connect the lit cable to the lift',
      other: { label: 'Connect the lift to the blue line', response: 'The blue line carries a signal, but no power reaches the lift.' } },
    success: { id: 'lift-ready', title: 'The lift has power',
      text: 'You connect the cables and close the switch. Lights come on along the platform and the safety shutter opens. Iven is ready to board.' } },
  { id: 'surface-lift', name: 'Surface lift', kind: 'lift', x: 2210, y: 474, gate: 'lift-shutter' },
];

export const finaleProps: Prop[] = [
  ...[[1959, 268], [2012, 200], [2076, 148], [2116, 321], [2240, 332], [2272, 149],
    [2332, 282], [2359, 174], [2445, 226], [2481, 287]].map(([x, y], i): Prop =>
    ({ kind: 'fungus', x, y, tint: i % 3 === 0 ? 'purple' : 'cyan' })),
  ...[[1970, 241], [2089, 290], [2163, 180], [2244, 176], [2314, 309],
    [2371, 285], [2458, 193]].map(([x, y], i): Prop =>
    ({ kind: 'crystal', x, y, tint: i % 3 === 0 ? 'purple' : 'cyan' })),
  { kind: 'ruin', x: 2234, y: 284 }, { kind: 'ruin', x: 2340, y: 211 },
  { kind: 'lantern', x: 2004, y: 464 }, { kind: 'lantern', x: 2145, y: 486 },
];
