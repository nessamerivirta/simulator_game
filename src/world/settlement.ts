import { terraceCourtObjects, terraceCourtResidents } from './terraceCourts';
import { hollowCommons, hollowCommonsResidents } from './hollowCommons';
import { neighborHomes, neighbors } from './neighbors';
import { routeTiles } from './villageRoutes';
import { fieldSiteObjects } from './fieldSites';
import { districtBuildings, districtLifeObjects, districtLifeProps, districtResidents } from './districtLife';
import { districtAreas, districtGround, districtObjects, districtProps, districtRelief } from './districts';
import { expansionAreas, expansionObjects, expansionProps, extendedGround } from './expansion';
import { finaleAreas, finaleGates, finaleGround, finaleHeight, finaleObjects, finaleProps, finaleResidents, finaleWalls, worldColumns } from './finale';
import { sideAreas, sideObjects, sideProps, sideWalls, wildlife } from './sidePaths';
import { hollowObjects, maraTopics, orenClue, orenTopics } from './mystery';
import { hollowHeight } from './terraces';
import { reachAreas, reachBuildings, reachGates, reachGround, reachHeight, reachObjects, reachProps } from './glassreach';
import type { Ground, WorldMap } from './types';

function originalGround(column: number, row: number): Ground {
  const extension = extendedGround(column, row);
  if (extension) return extension;
  if (row >= 46 || column >= 172) return 'wall';
  if (column >= 123 || (column >= 116 && row < 26)) return finaleGround(column, row);
  if (column >= 70) return reachGround(column, row);
  if (column >= 65 && ((row >= 12 && row <= 17) || (row >= 30 && row <= 35))) return 'path';
  const rim = 3 + Math.round(1.7 * Math.cos(column * 0.39));
  const edge = 3 + Math.round(1.6 * Math.sin(row * 0.45));
  if (row < rim || row >= 46 - rim || column < edge || column >= 70 - edge) return 'wall';

  const bank = 45 + Math.round(2.4 * Math.sin(row * 0.17));
  if (column >= bank && column < bank + 5) {
    return row >= 22 && row <= 25 ? 'bridge' : 'water';
  }
  if ((row >= 22 && row <= 25) || (column >= 27 && column <= 30 && row >= 9 && row <= 36) ||
      (row >= 31 && row <= 33 && column >= 14 && column < 42) ||
      (row >= 14 && row <= 16 && column >= 16 && column < 43)) return 'path';
  return 'stone';
}

const villagePaths = routeTiles(16, worldColumns);

function groundAt(column: number, row: number): Ground {
  const previous = originalGround(column, row);
  const tile = previous === 'wall' ? districtGround(column, row) ?? previous : previous;
  if ((tile === 'stone' || tile === 'moss') && villagePaths.has(column + row * worldColumns)) return 'path';
  return tile;
}

export const settlement: WorldMap = {
  name: 'Lantern Hollow',
  columns: worldColumns,
  areas: [...reachAreas, ...sideAreas, ...finaleAreas, ...districtAreas, ...expansionAreas],
  creatures: wildlife,
  interactables: [...hollowObjects, ...hollowCommons, ...terraceCourtObjects, ...reachObjects, ...sideObjects, ...finaleObjects, ...expansionObjects, ...districtObjects, ...districtLifeObjects, ...fieldSiteObjects],
  gates: [...reachGates, ...finaleGates],
  rows: 86,
  tileSize: 16,
  groundAt,
  heightAt: (x, y) => districtRelief(x, y) + (x >= 1856 ? finaleHeight(x, y) : hollowHeight(x, y) + reachHeight(x, y)),
  heightFieldStartX: 1030,
  heightFieldStartY: 760,
  spawn: { x: 414, y: 391 },
  spawnHeading: 0.27,
  buildings: [
    ...reachBuildings,
    ...sideWalls,
    ...finaleWalls,
    ...districtBuildings,
    ...neighborHomes,
    { x: 270, y: 261, width: 104, height: 77, roof: 'copper' },
    { x: 518, y: 253, width: 119, height: 81, roof: 'slate' },
    { x: 279, y: 433, width: 113, height: 63, roof: 'violet' },
    { x: 544, y: 443, width: 85, height: 63, roof: 'copper' },
    { x: 321, y: 134, width: 111, height: 76, roof: 'slate' },
    { x: 559, y: 131, width: 99, height: 74, roof: 'violet' },
    { x: 125, y: 292, width: 97, height: 57, roof: 'violet' },
    { x: 820, y: 273, width: 103, height: 70, roof: 'copper' },
  ],
  props: [
    ...reachProps,
    ...sideProps,
    ...finaleProps,
    ...expansionProps,
    ...districtProps,
    ...districtLifeProps,
    { kind: 'lantern', x: 397, y: 347 }, { kind: 'lantern', x: 486, y: 346 },
    { kind: 'lantern', x: 399, y: 431 }, { kind: 'lantern', x: 496, y: 424 },
    { kind: 'lantern', x: 650, y: 354 }, { kind: 'lantern', x: 262, y: 367 },
    { kind: 'lantern', x: 662, y: 439 }, { kind: 'lantern', x: 784, y: 363 },
    { kind: 'lantern', x: 897, y: 406 }, { kind: 'lantern', x: 946, y: 351 },
    { kind: 'lantern', x: 414, y: 225 }, { kind: 'lantern', x: 492, y: 218 },
    { kind: 'lantern', x: 242, y: 509 }, { kind: 'lantern', x: 512, y: 530 },
    { kind: 'lantern', x: 180, y: 420 }, { kind: 'lantern', x: 111, y: 355 },
    { kind: 'crystal', x: 238, y: 295, tint: 'purple' }, { kind: 'crystal', x: 685, y: 321 },
    { kind: 'crystal', x: 670, y: 469 }, { kind: 'crystal', x: 247, y: 452 },
    { kind: 'crystal', x: 470, y: 494, tint: 'purple' }, { kind: 'crystal', x: 384, y: 571 },
    { kind: 'crystal', x: 831, y: 462, tint: 'purple' }, { kind: 'crystal', x: 952, y: 489 },
    { kind: 'crystal', x: 524, y: 181, tint: 'purple' }, { kind: 'crystal', x: 220, y: 194 },
    { kind: 'crystal', x: 164, y: 541, tint: 'purple' }, { kind: 'crystal', x: 958, y: 236 },
    { kind: 'fungus', x: 408, y: 281 }, { kind: 'fungus', x: 260, y: 407 },
    { kind: 'fungus', x: 520, y: 417 }, { kind: 'fungus', x: 647, y: 410 },
    { kind: 'fungus', x: 616, y: 536 }, { kind: 'fungus', x: 805, y: 420 },
    { kind: 'fungus', x: 359, y: 416 }, { kind: 'fungus', x: 479, y: 258 },
    { kind: 'crate', x: 365, y: 350 }, { kind: 'crate', x: 625, y: 343 },
    { kind: 'crate', x: 554, y: 429 }, { kind: 'crate', x: 843, y: 354 },
    { kind: 'ruin', x: 598, y: 391 }, { kind: 'ruin', x: 351, y: 388 },
    { kind: 'ruin', x: 444, y: 165 }, { kind: 'ruin', x: 920, y: 448 },
  ],
  ceilingCrystals: [
    { x: 1152, y: 247 }, { x: 1228, y: 519 }, { x: 1318, y: 555 },
    { x: 1365, y: 361 }, { x: 1508, y: 334 }, { x: 1589, y: 374 },
    { x: 496, y: 391 }, { x: 532, y: 428 }, { x: 560, y: 368 },
    { x: 631, y: 399 }, { x: 672, y: 462 }, { x: 729, y: 379 },
    { x: 829, y: 392 }, { x: 922, y: 385 }, { x: 359, y: 393 },
    { x: 240, y: 378 }, { x: 436, y: 226 }, { x: 483, y: 529 },
  ],
  residents: [
    ...finaleResidents,
    ...districtResidents,
    ...neighbors,
    ...hollowCommonsResidents,
    ...terraceCourtResidents,
    {
      id: 'neri', name: 'Neri · Lampmender', x: 385, y: 373, coat: '#787561',
      appearance: { hair: '#cfc0a1', skin: '#896354', style: 'hood', build: [1.11, 0.88] },
      dialogue: [
        'You’re in Lantern Hollow. We grow our light here. The fungi light the paths, and the beacon tells us when to wake, work and rest.',
        'None of us has seen the sky. The old rules say we must keep all paths to the surface closed. Most people stopped asking why.',
        'If you want to know what changed, ask Mara the lamplighter near the arch.',
      ],
    },
    { id: 'tavin', name: 'Tavin', chore: { kind: 'sort', heading: 0.85 }, x: 552, y: 403, coat: '#7c675b', dialogue: [],
      appearance: { hair: '#251f2b', skin: '#795342', style: 'cropped', build: [1.16, 0.96] } },
    { id: 'eska', name: 'Eska', chore: { kind: 'tend', heading: -0.5 }, x: 472, y: 326, coat: '#687973', dialogue: [],
      appearance: { hair: '#bc9064', skin: '#bd8b71', style: 'bun', build: [0.85, 1.12] } },
    { id: 'rune', name: 'Rune', chore: { kind: 'sweep', heading: 2.45 }, x: 683, y: 414, coat: '#766c78', dialogue: [],
      appearance: { hair: '#534134', skin: '#a57457', style: 'hood', build: [1, 1.02] } },
    {
      id: 'sela', name: 'Sela · Glowbed keeper', chore: { kind: 'tend', heading: 1.7 }, x: 1503, y: 391, coat: '#627958', appearance: { hair: '#703e2d', skin: '#9e664f', style: 'bun', build: [0.89, 0.94] },
      dialogue: [
        'Hold your lamp low. These caps curl up if the flame gets too close.',
        'We used to grow enough light here for every house in the Hollow. I still grow mushrooms for families who come to collect them.',
      ],
      topics: [{ label: 'Did Iven come through here?',
        discovery: { id: 'sela-archive', title: 'Iven took the southeast trail',
          text: 'Sela saw Iven leave the Glowbeds for the archive. The hand crank beside the north door opens the way into the Overgrowth.' },
        dialogue: [
          'He stopped to listen at the pipes. Then he took the southeast trail to the archive. The entrance is open.',
          'He meant to go north from the archive into the Overgrowth. If that door is stuck again, look for the winch on the west wall.',
        ],
      }],
    },
    {
      id: 'mara', name: 'Mara · Lamplighter', topics: maraTopics, x: 475, y: 375, coat: '#916650', appearance: { hair: '#2d2027', skin: '#d8a788', style: 'braid', build: [0.95, 1] },
      dialogue: [
        'A green leaf fell through the ceiling last night. A real one. I hid it before the watch arrived.',
        'It’s unlike anything that grows here. And now the beacon’s flashing out of rhythm. Iven went to find out why, and he hasn’t come back.',
        'If you want to look for him, follow the main path east to the river bridge. Ask Oren, the bridgekeeper, which way Iven went.',
      ],
    },
    {
      id: 'oren', name: 'Oren · Bridgekeeper', topics: orenTopics, discovery: orenClue, x: 786, y: 396, coat: '#64817a', appearance: { hair: '#a69d8a', skin: '#987460', style: 'beard', build: [1.2, 1.07] },
      dialogue: [
        'Hear that under the bridge? My father called it the river. My grandfather swore it was a machine.',
        'Some of that water runs uphill. Iven noticed something strange at Stillwater Lake, too. From the far side of the bridge, take the upper trail north to look for his notes.',
      ],
    },
  ],
};
