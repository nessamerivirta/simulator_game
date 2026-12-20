import type { Area, Building, Creature, Interactable, Prop } from './types';

export const sideAreas: Area[] = [
  { name: 'The Rain Pocket', x: 1387, y: 121, width: 111, height: 57 },
  { name: 'The Quiet Nursery', x: 1193, y: 595, width: 128, height: 74 },
  { name: 'The Cistern Steps', x: 1555, y: 534, width: 131, height: 102 },
];

export const sideWalls: Building[] = [
  { x: 1409, y: 156, width: 62, height: 9, roof: 'ancient', elevation: 19 },
  { x: 1472, y: 127, width: 12, height: 35, roof: 'ancient', elevation: 26 },
  { x: 1205, y: 595, width: 47, height: 12, roof: 'ancient', elevation: 22 },
  { x: 1282, y: 605, width: 37, height: 12, roof: 'ancient', elevation: 25 },
  { x: 1553, y: 556, width: 12, height: 63, roof: 'ancient', elevation: 24 },
  { x: 1622, y: 547, width: 56, height: 13, roof: 'ancient', elevation: 32 },
];

export const sideProps: Prop[] = [
  { kind: 'fungus', x: 1421, y: 121 }, { kind: 'crystal', x: 1430, y: 109 },
  { kind: 'fungus', x: 1221, y: 625 }, { kind: 'fungus', x: 1259, y: 650 },
  { kind: 'crystal', x: 1301, y: 631, tint: 'purple' },
  { kind: 'lantern', x: 1580, y: 546 }, { kind: 'ruin', x: 1668, y: 615 },
];

export const sideObjects: Interactable[] = [
  {
    id: 'rain-chime', name: 'Rain chime', kind: 'collect', x: 1430, y: 137,
    item: 'Rain chime', description: 'A pierced bronze disc tuned to the drip from a seam in the rock.',
    discovery: {
      id: 'rain-chime', title: 'Rain chime',
      text: 'Tiny notches mark how high the water rose each year. Someone hung the chime here to listen for a flood in their sleep.',
      category: 'field',
    },
  },
  {
    id: 'ghost-fern', name: 'Glass-veined fern', kind: 'inspect', x: 1242, y: 628, form: 'plant',
    discovery: {
      id: 'ghost-fern', title: 'Glass-veined fern',
      text: 'Its translucent veins brighten after each drop of water, carrying the light out to the leaf tips.',
      category: 'field',
    },
  },
  {
    id: 'seed-husk', name: 'Lantern seed husk', kind: 'collect', x: 1283, y: 630,
    item: 'Lantern seed husk', description: 'A fallen husk with a faint violet sheen. The living plant is safely rooted beside it.',
    discovery: {
      id: 'seed-husk', title: 'Lantern seed husk',
      text: 'The dry husk still glows where its seeds once touched the stone.',
      category: 'field',
    },
  },
  {
    id: 'cistern-seal', name: 'Cistern keeper’s seal', kind: 'collect', x: 1638, y: 584,
    item: 'Cistern keeper’s seal', description: 'A clay disc pressed with the image of two hands sharing a cup.',
    discovery: {
      id: 'cistern-seal', title: 'Cistern keeper’s seal',
      text: 'The reverse reads, “Leave enough for the walker behind you.” The worn steps suggest generations did.',
      category: 'field',
    },
  },
];

export const wildlife: Creature[] = [
  { id: 'lake-glider', species: 'glider', x: 1334, y: 205 },
  { id: 'grove-glider', species: 'glider', x: 1237, y: 618 },
  { id: 'cistern-crawler', species: 'crawler', x: 1652, y: 603 },
  { id: 'gully-crawler', species: 'crawler', x: 1470, y: 654 },
  { id: 'silt-crawler', species: 'crawler', x: 1667, y: 276 },
  { id: 'grove-edge-crawler', species: 'crawler', x: 1409, y: 550 },
  { id: 'rainroot-crawler', species: 'crawler', x: 2264, y: 320 },
  { id: 'sporefall-glider', species: 'glider', x: 1224, y: 959 },
  { id: 'glass-hollow-lantern-slug', species: 'lantern-slug', x: 2897, y: 225 },
  { id: 'geode-glider', species: 'glider', x: 3121, y: 876 },
  { id: 'geode-lantern-slug', species: 'lantern-slug', x: 3169, y: 935 },
  { id: 'rainroot-lantern-slug', species: 'lantern-slug', x: 2195, y: 318 },
  { id: 'grove-lantern-slug', species: 'lantern-slug', x: 1193, y: 540 },
];
