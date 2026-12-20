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
  { id: 'loom', x: 254, y: 961, name: 'Glowthread loom', text: 'Someone wove pale fungus fiber into a coat lining. The loose thread still gives off a little light.' },
  { id: 'kiln', x: 795, y: 980, name: 'Glaze kiln', text: 'The potters mixed warm red clay with blue dust. Fired together, they make a glaze the color of the river.' },
  { id: 'chimes', x: 495, y: 1215, name: 'Hearth chimes', tone: 262, text: 'Each copper tube came from a different household. Together they ring when the bakehouse finishes its first batch.' },
  { id: 'boat', x: 1566, y: 106, name: 'Old survey skiff', text: 'The skiff is light enough for one person to carry. Its floor has tally marks from nights spent watching the shoreline.' },
  { id: 'fossil', x: 1682, y: 231, name: 'Fossil shoal', text: 'Small fish shapes run through a vein of white stone. Their fins all point toward water that has been gone for ages.' },
  { id: 'rain-harp', x: 1164, y: 1066, name: 'Rain harp', tone: 330, text: 'Drops slip along the taut strands to the root below. You hear a separate pitch for each strand.' },
  { id: 'spore-nest', x: 1334, y: 1190, name: 'Lantern slug nursery', text: 'Tiny amber lights move inside the shells. The larger slugs have packed damp spores around them.' },
  { id: 'seed-press', x: 1499, y: 1015, name: 'Spore press', text: 'The growers press wood pulp into quiet little pockets that hold one fungus culture each.' },
  { id: 'irrigation', x: 1640, y: 1152, name: 'Water-sharing steps', text: 'Each basin fills before the next receives a drop. The lowest bowl is low enough for a child to reach.' },
  { id: 'map-table', x: 1853, y: 657, name: 'Relief map table', text: 'The oldest routes are cut into the stone. Later keepers added the newer corridors in wax so they could change them.' },
  { id: 'sealed-jars', x: 1890, y: 894, name: 'Sealed voice jars', text: 'Each label names a speaker, the date, and how long their voice was held. Iven drew a question mark beside the last one.' },
  { id: 'root-cradle', x: 2852, y: 140, name: 'Root cradle', text: 'Several strands have grown around an open space. Small gliders take shelter inside it when the air gets cold.' },
  { id: 'leaf-mosaic', x: 3050, y: 232, name: 'Leaf mosaic', text: 'Pieces of mineral glass mark twelve leaf shapes. The green one matches the leaf that brought you here.' },
  { id: 'pump', x: 2042, y: 883, name: 'Piston bypass', text: 'A manual pump let the crew keep water moving when power failed. Someone wrapped the cold handle in worn cloth.' },
  { id: 'counterweight', x: 2111, y: 1142, name: 'Counterweight pit', text: 'The workers painted bars on the weights so crews above could read how far the lift had fallen.' },
  { id: 'prisms', x: 3341, y: 864, name: 'Split-light window', text: 'A single pale seam shines through the crystal shutters. Its light separates into lilac, amber, and green on the floor.' },
  { id: 'bell', x: 3137, y: 1066, name: 'Listening bell', tone: 659, text: 'The bell’s surface is rough inside and polished outside. A soft tap sends the sound across the water instead of back toward you.' },
  { id: 'rail-memorial', x: 1433, y: 379, name: 'Bridge keeper’s knots', text: 'Each knot marks a repair on the crossing. The newest cord is still clean.' },
];

export const fieldSiteObjects: Interactable[] = fieldSites.map(({ id, x, y, name, text, tone }) => ({
  id: `site-${id}`, x, y, name, kind: 'inspect', tone,
  discovery: { id: `site-${id}`, title: name, text, category: 'field' },
}));
