import type { Area, Building, Discovery, Gate, Ground, Interactable, Prop, Resident, ResonancePuzzle } from './types';

export const worldColumns = 163;

export function finaleGround(column: number, row: number): Ground {
  // The archive has an upper branch. Its original east shutter remains the conduit entrance.
  if (column >= 116 && column <= 119 && row >= 16 && row <= 25) return row >= 22 ? 'path' : 'moss';
  if (column >= 123 && column <= 139 && row >= 26 && row <= 32) return row >= 28 && row <= 30 ? 'path' : 'stone';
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
  text: 'The lift reached open air. A living tree grows above the same vent that fed the roots of the Overgrowth. The world outside survived, and the way back to Lantern Hollow is open.',
};

const rootSeal: ResonancePuzzle = {
  id: 'root-seal', gate: 'upper-conduit', symbols: ['Seed', 'Rain', 'Leaf', 'Stone'],
  rings: [
    { label: 'Below the soil', solution: 'Seed' },
    { label: 'Through the soil', solution: 'Rain' },
    { label: 'Into the light', solution: 'Leaf' },
  ],
  instruction: 'Set one symbol for each stage of the plant’s growth, then test the valve. Look for carvings below the soil, beside the water channel, and near the warm crack.',
  failure: 'The channels dampen and fall silent. The carvings hold their places.',
  success: {
    id: 'conduit-open', title: 'The roots let go',
    text: 'Water passes from the seed chamber to the roots. A stone valve turns. The Upper Conduit shutter back in the Relay Archive releases.',
  },
};

const liftRelay: ResonancePuzzle = {
  id: 'lift-relay', gate: 'lift-shutter', symbols: ['Collector', 'Receiver', 'Lift'],
  rings: [
    { label: 'Power comes from', solution: 'Collector' },
    { label: 'Power goes to', solution: 'Lift' },
  ],
  instruction: 'Choose where the power comes from and where it goes. The service diagram beside Iven shows which line brings power down and which one feeds the platform.',
  failure: 'The platform remains dark. The receiver carries a message. The lift needs power from the surface collector.',
  prerequisite: 'iven-found',
  lockedHint: 'The panel is live, but its markings are unfamiliar. Someone is waiting beside the service rail.',
  success: {
    id: 'lift-ready', title: 'A way upward',
    text: 'The collector feeds the platform. Counterweights stir above, and the lift shutter slides aside.',
  },
};

export const finaleAreas: Area[] = [
  { name: 'The Overgrowth', x: 1856, y: 112, width: 739, height: 304 },
  { name: 'Rainroot Pool', x: 2108, y: 187, width: 230, height: 129 },
  { name: 'The Sunwell', x: 2358, y: 145, width: 184, height: 161 },
  { name: 'Upper Conduit', x: 1960, y: 415, width: 267, height: 113 },
];

export const finaleGates: Gate[] = [
  { id: 'lift-shutter', x: 2162, y: 415, width: 17, height: 114, roof: 'ancient', elevation: 70 },
];

export const finaleWalls: Building[] = [
  { x: 2249, y: 158, width: 48, height: 9, roof: 'ancient', elevation: 17 },
  { x: 2312, y: 311, width: 56, height: 10, roof: 'ancient', elevation: 25 },
  { x: 2399, y: 172, width: 13, height: 26, roof: 'ancient', elevation: 58 },
  { x: 2399, y: 259, width: 13, height: 30, roof: 'ancient', elevation: 64 },
  { x: 2034, y: 492, width: 64, height: 13, roof: 'ancient', elevation: 22 },
  { x: 2070, y: 421, width: 39, height: 12, roof: 'ancient', elevation: 37 },
];

export const finaleResidents: Resident[] = [{
  id: 'iven', name: 'Iven · Surveyor', coat: '#74717f', x: 2042, y: 468,
  discovery: reunion,
  dialogue: [
    'You heard it too. I’m alive because these roots pulled water through a cracked pipe. I was wrong to think this was just a cave.',
    'It’s a habitat. Our ancestors built it when the surface became unlivable. The beacon has been calling home all this time.',
    'Sunlight woke a machine on the surface called the collector. It started sending an old signal before I pressed send. Every third flash comes late because the beacon pauses to listen, then flashes blue when it hears the reply.',
    'The green leaf came down the collector’s vent. Its roots are still alive above us. Give the lift power from the collector. I’ll hold the return switch here.',
  ],
  topics: [
    { label: 'Was someone answering?', dialogue: ['The collector had an old return signal. Sunlight woke it up. It told us the way was open, long before I knew how to ask.'] },
    { label: 'Will you come up?', dialogue: ['Next ride. Someone should keep the door open for the first person who comes back with a story about the sky.'] },
  ],
}];

export const finaleObjects: Interactable[] = [
  { id: 'iven-overgrowth', name: 'Iven’s trail mark', kind: 'inspect', x: 1920, y: 280,
    discovery: { id: 'iven-overgrowth', title: 'Fresh survey chalk',
      text: '“Still following the green. The paper is getting wet. If I can open the conduit from the far side, I’ll wait by the rail.”' } },
  { id: 'seed-relief', name: 'Buried relief', kind: 'inspect', x: 2043, y: 175,
    discovery: { id: 'root-seed', title: 'The buried seed', text: 'The oldest relief shows a Seed tucked beneath a layer of unbroken stone.' } },
  { id: 'rain-relief', name: 'Rainroot channel', kind: 'inspect', x: 2202, y: 307,
    discovery: { id: 'root-rain', title: 'Rain in the roots', text: 'A Rain mark crowns the channel. The water makes its way uphill through bundles of roots.' } },
  { id: 'sunwell-leaf', name: 'Green shoot', kind: 'inspect', form: 'plant', x: 2413, y: 201,
    discovery: { id: 'root-leaf', title: 'A leaf that turns upward',
      text: 'The Leaf carving faces a crack that carries warm air. A green shoot identical to Mara’s leaf strains toward it.' } },
  { id: 'root-console', name: 'Root valve', kind: 'puzzle', x: 2426, y: 252, puzzle: rootSeal },
  { id: 'moss-ribbon', name: 'Silverleaf ribbon', kind: 'inspect', form: 'plant', x: 2275, y: 135,
    discovery: { id: 'moss-ribbon', title: 'Silverleaf ribbons', category: 'field',
      text: 'The pale ribbons fold when touched by falling water and unfurl again in the mist.' } },
  { id: 'lichen-lens', name: 'Lichen lens', kind: 'collect', x: 2310, y: 350, item: 'Lichen lens',
    description: 'A small rock lens, worn smooth where a stream gathered light beneath it.',
    discovery: { id: 'lichen-lens', title: 'Lichen lens', category: 'field',
      text: 'Lichen grew in rings around a transparent pebble. Their color shifts when seen through the lens.' } },
  { id: 'service-diagram', name: 'Service diagram', kind: 'inspect', x: 2061, y: 477,
    discovery: { id: 'service-diagram', title: 'How the habitat worked',
      text: 'The surface Collector feeds water, daylight signals, and power downward. The Receiver relays signals to the villages. A separate power line leads to the Lift.' } },
  { id: 'lift-console', name: 'Lift controls', kind: 'puzzle', x: 2127, y: 457, puzzle: liftRelay },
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
