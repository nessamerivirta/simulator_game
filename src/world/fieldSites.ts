import type { Interactable } from './types';

export type SiteShape = 'loom' | 'kiln' | 'chimes' | 'boat' | 'fossil' | 'rain-harp' | 'spore-nest'
  | 'seed-press' | 'irrigation' | 'map-table' | 'sealed-jars' | 'root-cradle' | 'leaf-mosaic'
  | 'pump' | 'counterweight' | 'prisms' | 'bell' | 'rail-memorial';

interface Site {
  id: SiteShape;
  x: number;
  y: number;
  name: string;
  text: string;
  tone?: number;
}

export const fieldSites: readonly Site[] = [
  { id: 'loom', x: 254, y: 961, name: 'Glowthread loom', text: 'Someone used pale mushroom thread to line a coat. The loose thread still glows.' },
  { id: 'kiln', x: 795, y: 980, name: 'Glaze kiln', text: 'The pot makers mixed red clay with blue dust. Heat gives their pots a shiny blue coat, the color of the river.' },
  { id: 'chimes', x: 495, y: 1215, name: 'Hearth chimes', tone: 262, text: 'Each home gave one copper tube. The chimes ring when the first bread is ready.' },
  { id: 'boat', x: 1566, y: 106, name: 'Old survey skiff', text: 'One person can carry this small boat. Marks on the floor count the nights its owner watched the lake.' },
  { id: 'fossil', x: 1682, y: 231, name: 'Fossil shoal', text: 'Small fish shapes are trapped in a line of white stone. Their fins all point toward water that has been gone for ages.' },
  { id: 'rain-harp', x: 1164, y: 1066, name: 'Rain harp', tone: 330, text: 'Water runs down the tight strings. Each string makes a different note.' },
  { id: 'spore-nest', x: 1334, y: 1190, name: 'Lantern slug nursery', text: 'Tiny amber lights move inside the shells. The larger slugs covered them with wet mushroom dust.' },
  { id: 'seed-press', x: 1494, y: 995, name: 'Spore press', text: 'The growers press soft wood into small cups. Each cup holds a different mushroom.' },
  { id: 'irrigation', x: 1640, y: 1152, name: 'Water-sharing steps', text: 'Each bowl fills before water runs into the next one. The lowest bowl is low enough for a child to reach.' },
  { id: 'map-table', x: 1853, y: 657, name: 'Relief map table', text: 'The oldest routes are cut into the stone. Later workers drew new paths in wax. They could change the map when a path closed.' },
  { id: 'sealed-jars', x: 1890, y: 894, name: 'Sealed voice jars', text: 'Each label gives a name, a date, and the length of the saved voice. Iven drew a question mark beside the last one.' },
  { id: 'root-cradle', x: 2852, y: 140, name: 'Root cradle', text: 'Roots have grown around a small hollow. Small gliders take shelter inside it when the air gets cold.' },
  { id: 'leaf-mosaic', x: 3050, y: 232, name: 'Leaf mosaic', text: 'Pieces of colored glass form twelve leaves. The green one matches the leaf that brought you here.' },
  { id: 'pump', x: 2042, y: 883, name: 'Piston bypass', text: 'Workers used this hand pump to move water when the power went out. Someone wrapped the cold handle in worn cloth.' },
  { id: 'counterweight', x: 2111, y: 1142, name: 'Counterweight pit', text: 'Painted lines on the weights told workers how far down the lift had gone.' },
  { id: 'prisms', x: 3341, y: 864, name: 'Split-light window', text: 'A thin beam passes through the crystals. It leaves purple, gold, and green light on the floor.' },
  { id: 'bell', x: 3137, y: 1066, name: 'Listening bell', tone: 659, text: 'The bell’s surface is rough inside and polished outside. A soft tap sends the sound across the water instead of back toward you.' },
  { id: 'rail-memorial', x: 1433, y: 379, name: 'Bridge keeper’s knots', text: 'Each knot marks a repair on the crossing. The newest cord is still clean.' },
];

export const fieldSiteObjects: Interactable[] = fieldSites.map(({ id, x, y, name, text, tone }) => ({
  id: `site-${id}`, x, y, name, kind: 'inspect', tone,
  discovery: { id: `site-${id}`, title: name, text, category: 'field' },
}));
