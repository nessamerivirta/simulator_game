import type { Building, Interactable, Prop, Resident } from './types';

export const districtBuildings: Building[] = [
  { x: 388, y: 792, width: 76, height: 53, roof: 'copper' },
  { x: 532, y: 797, width: 77, height: 50, roof: 'slate' },
  { x: 307, y: 892, width: 80, height: 58, roof: 'violet' },
  { x: 596, y: 901, width: 88, height: 57, roof: 'copper' },
  { x: 384, y: 1002, width: 86, height: 57, roof: 'slate' },
  { x: 550, y: 1018, width: 87, height: 59, roof: 'copper' },
  { x: 428, y: 1110, width: 83, height: 59, roof: 'violet' },
  { x: 570, y: 1136, width: 84, height: 54, roof: 'slate' },
  { x: 1490, y: 864, width: 54, height: 38, roof: 'slate' },
  { x: 1647, y: 964, width: 54, height: 42, roof: 'violet' },
];

export const districtResidents: Resident[] = [
  { id: 'merrit', name: 'Merrit · Baker', x: 518, y: 1031, coat: '#896757',
    appearance: { hair: '#9e6646', skin: '#9c745b', style: 'bun', build: [1.12, 0.88] },
    chore: { kind: 'sort', heading: 1.15 },
    dialogue: [
      'The ovens stay warm after the lamps go out. That’s when we bake.',
      'See the stamps on the bread? One belongs to each house. Even in the dark, you can feel which loaf is yours.',
    ],
    topics: [{ label: 'What’s farther down the terrace?', dialogue: [
      'The old oven. Follow the copper gutters past the last homes. There’s still heat in its stones.',
    ] }],
  },
  { id: 'tess', name: 'Tess', x: 415, y: 869, coat: '#716783', dialogue: [],
    appearance: { hair: '#503828', skin: '#bc987a', style: 'cropped', build: [0.92, 0.9] },
    chore: { kind: 'sweep', heading: 0.07 } },
  { id: 'solvi', name: 'Solvi · Seed keeper', x: 1579, y: 942, coat: '#5e7665',
    appearance: { hair: '#b1886c', skin: '#8a6552', style: 'braid', build: [0.92, 1.04] },
    chore: { kind: 'tend', heading: 1.35 },
    dialogue: [
      'Each family grows a different kind of glowing mushroom. We trade trays so one sick bed cannot wipe out a whole kind.',
      'Anyone can take mushrooms from the open bowls farther south. Go and have a look.',
    ] },
  { id: 'aro', name: 'Aro · Shore watcher', x: 1667, y: 110, coat: '#697d81',
    appearance: { hair: '#a29e8d', skin: '#a57c66', style: 'beard', build: [1.13, 1.0] },
    dialogue: [
      'The stones shine from beneath the water. Look at their reflections to see which ones are sinking.',
      'There’s a little landing farther east. The tide pole there still has my grandfather’s marks on it.',
    ] },
];

export const districtLifeProps: Prop[] = [
  { x: 484, y: 810, kind: 'lantern' }, { x: 498, y: 938, kind: 'lantern' },
  { x: 518, y: 990, kind: 'lantern' }, { x: 542, y: 1152, kind: 'lantern' },
  { x: 392, y: 863, kind: 'crate' }, { x: 599, y: 986, kind: 'crate' },
  { x: 1549, y: 908, kind: 'lantern' }, { x: 1707, y: 1036, kind: 'fungus' },
  { x: 1669, y: 134, kind: 'lantern' }, { x: 1726, y: 142, kind: 'crystal', tint: 'cyan' },
  { x: 1857, y: 711, kind: 'lantern' }, { x: 1905, y: 860, kind: 'lantern' },
  { x: 2088, y: 785, kind: 'lantern' }, { x: 2069, y: 1021, kind: 'lantern' },
  { x: 1211, y: 1011, kind: 'fungus', tint: 'purple' }, { x: 1313, y: 1090, kind: 'fungus', tint: 'purple' },
  { x: 2806, y: 238, kind: 'fungus' }, { x: 2911, y: 328, kind: 'fungus' },
];

/** Stones and structures players can examine without changing the story route. */
export const districtLifeObjects: Interactable[] = [
  { id: 'terrace-bread-stamp', name: 'Bread stamp', x: 517, y: 1058, kind: 'collect',
    item: 'Bread stamp', description: 'An old clay stamp with a fireplace and three dots. Merrit says that family shared its oven with the whole street.',
    discovery: { id: 'terrace-bread-stamp', title: 'Bread stamp', category: 'field',
      text: 'Families on the terrace pressed their own marks into each loaf before it went into the shared oven.' } },
  { id: 'shore-tide-pole', name: 'Tide pole', x: 1730, y: 154, kind: 'inspect',
    discovery: { id: 'shore-tide-pole', title: 'Tide pole', category: 'field', text: 'Someone added a fresh silver mark below the old ones. The water has slowly dropped since the time of our grandparents.' } },
  { id: 'grove-spore-bottle', name: 'Spore trap', x: 1228, y: 969, kind: 'inspect',
    discovery: { id: 'grove-spore-bottle', title: 'Spore trap', category: 'field', text: 'This glass trap catches glowing spores without touching the mushroom. The oldest bottle is still lit.' } },
  { id: 'growers-tray', name: 'Seed exchange tray', x: 1597, y: 972, kind: 'inspect',
    discovery: { id: 'growers-tray', title: 'Seed exchange', category: 'field', text: 'Three families have left labelled spores in the same tray. Wet moss keeps the young mushrooms alive.' } },
  { id: 'archive-water-lines', name: 'Waterline register', x: 1885, y: 773, kind: 'inspect',
    discovery: { id: 'archive-water-lines', title: 'Waterline register', category: 'field', text: 'When the floor flooded, the keepers carried the records uphill by lantern light. The cuts show where they tied the bundles of records.' } },
  { id: 'root-woven-frame', name: 'Woven root frame', x: 2825, y: 243, kind: 'inspect',
    discovery: { id: 'root-woven-frame', title: 'Woven root frame', category: 'field', text: 'The cave workers built a wooden frame as big as a house. Over the years the roots grew around it and carried it off the ground.' } },
  { id: 'conduit-vibration-gauge', name: 'Pressure gauge', x: 2082, y: 929, kind: 'inspect',
    discovery: { id: 'conduit-vibration-gauge', title: 'Pressure gauge', category: 'field', text: 'Workers drew a small sun beside the safe number on the meter. The needle still shakes.' } },
  { id: 'geode-tone', name: 'Hollow crystal', x: 3137, y: 902, kind: 'inspect', tone: 523,
    discovery: { id: 'geode-tone', title: 'Hollow crystal', category: 'field', text: 'A gentle tap sounds like a glass bell. Another crystal across the pool answers the note.' } },
];
