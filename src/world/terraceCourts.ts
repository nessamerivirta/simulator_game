import type { Interactable, Resident } from './types';

export const terraceCourts = {
  bell: { x: 875, y: 883 },
  water: { x: 917, y: 982 },
  reeds: { x: 753, y: 1173 },
  sail: { x: 191, y: 822 },
  story: { x: 625, y: 784 },
  beds: { x: 355, y: 1190 },
} as const;

export const terraceCourtObjects: Interactable[] = [
  { id: 'bell-court', ...terraceCourts.bell, name: 'Shift bell', kind: 'inspect', tone: 196,
    discovery: { id: 'bell-court', title: 'Bell Court', category: 'field',
      text: 'One ring calls people to the ovens. Two rings tell the night workers it is time to come home.' } },
  { id: 'riverside-garden', ...terraceCourts.water, name: 'Garden water steps', kind: 'inspect',
    discovery: { id: 'riverside-garden', title: 'Water Steps', category: 'field',
      text: 'Water from the upper pool runs into beds of green mushrooms. The lower pool stays full so the slugs can drink.' } },
  { id: 'reed-pavilion', ...terraceCourts.reeds, name: 'Reed shelter', kind: 'inspect',
    discovery: { id: 'reed-pavilion', title: 'Reed Shelter', category: 'field',
      text: 'The frame is made of reeds cut by the lake. People sit here after work to listen to the water under the stone.' } },
  { id: 'sail-rack', ...terraceCourts.sail, name: 'Cloth drying rack', kind: 'inspect',
    discovery: { id: 'sail-rack', title: 'Drying Yard', category: 'field',
      text: 'Warm air comes up through the floor. The cloth can dry here even on cold days.' } },
  { id: 'story-wall', ...terraceCourts.story, name: 'Story wall', kind: 'inspect',
    discovery: { id: 'story-wall', title: 'Story Wall', category: 'field',
      text: 'Children drew a bridge, a lamp, and a leaf in the stone. No two pictures show the sky the same way.' } },
  { id: 'stone-beds', ...terraceCourts.beds, name: 'Shared mushroom beds', kind: 'inspect',
    discovery: { id: 'stone-beds', title: 'Common Beds', category: 'field',
      text: 'Families bring old bowls here. Any bowl with a blue rim is for people to take home.' } },
];

export const terraceCourtResidents: Resident[] = [
  { id: 'toma', name: 'Toma · Bell keeper', x: 855, y: 913, coat: '#777066',
    appearance: { hair: '#654839', skin: '#9e755a', style: 'cropped', build: [1.01, 1.05] },
    dialogue: ['You can ring the bell if you want to hear it. The sound carries all the way to the last house.',
      'Before we had clocks, people here knew the time by the bell and the light above the plaza.'] },
  { id: 'lenn', name: 'Lenn', x: 887, y: 966, coat: '#607971', dialogue: [],
    chore: { kind: 'tend', heading: 0.6 },
    appearance: { hair: '#523a30', skin: '#b88062', style: 'bun', build: [0.93, 0.93] } },
  { id: 'ro', name: 'Ro', x: 742, y: 1152, coat: '#77717b', dialogue: [],
    chore: { kind: 'sort', heading: 1.1 },
    appearance: { hair: '#776047', skin: '#99745e', style: 'hood', build: [1.05, 0.85] } },
];
