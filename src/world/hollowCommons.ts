import type { Interactable, Resident } from './types';

export const clothMarketShift = -380;
export const washGardenShift = -97;

export const hollowCommons: Interactable[] = [
  { id: 'hollow-swap-board', name: 'Trade board', x: 660 + clothMarketShift, y: 856, kind: 'inspect',
    discovery: { id: 'hollow-swap-board', title: 'The Cloth Market', category: 'field',
      text: 'Two loaves for a warm scarf. A blue ribbon for a bowl. People write down what they need and what they can share.' } },
  { id: 'hollow-wash-basin', name: 'Wash pool', x: 343 + washGardenShift, y: 1114, kind: 'inspect',
    discovery: { id: 'hollow-wash-basin', title: 'The Wash Garden', category: 'field',
      text: 'Water turns the wheel, then flows into the wash pool. The warm stones hold heat from the village ovens.' } },
];

export const hollowCommonsResidents: Resident[] = [
  { id: 'nia', name: 'Nia · Market keeper', x: 654 + clothMarketShift, y: 877, coat: '#77545d',
    appearance: { hair: '#382d2e', skin: '#9b624d', style: 'bun', build: [0.96, 1] },
    chore: { kind: 'sort', heading: -0.5 },
    dialogue: ['Look at the cloth under the lamps. The colors change as it moves.', 'We trade here before the beacon flashes at the end of the day. There is always bread left for the late shift.'] },
  { id: 'eri', name: 'Eri · Wash worker', x: 360 + washGardenShift, y: 1095, coat: '#5e766c',
    appearance: { hair: '#8f7658', skin: '#ab806a', style: 'braid', build: [0.92, 0.99] },
    chore: { kind: 'tend', heading: 1.52 },
    dialogue: ['Bring cold hands here and warm them on the stones.', 'The small pools are for washing. The big pool helps the plants grow. Leave the little lights in the water alone.'] },
];
