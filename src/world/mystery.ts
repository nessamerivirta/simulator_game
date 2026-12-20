import type { Discovery, Interactable, Topic } from './types';

export const beaconClue: Discovery = {
  id: 'beacon-watch', title: 'The beacon misses a beat',
  text: 'Every third flash is late and blue. The old plates use a flame mark for the beacon.',
};

export const maraTopics: Topic[] = [
  {
    label: 'What happened to the beacon?',
    dialogue: ['The beacon is the light above the arch. It used to flash at the same pace, day after day.', 'Now every third flash is late and turns cold blue. Iven was counting the flashes before he disappeared. The old lantern plates use a Flame symbol for the beacon.'],
    discovery: beaconClue,
  },
  {
    label: 'Who is Iven?',
    dialogue: ['Iven’s our surveyor. He maps the caves. He once brought home wet string to show how high the water had risen.', 'His coat is still hanging by the door. If you see him, tell him I’m keeping his lamp lit.'],
    discovery: { id: 'mara-iven', title: 'Iven’s empty peg', text: 'Mara says Iven was counting the beacon’s late pulses before he disappeared.' },
  },
  {
    label: 'Tell me about the leaf.',
    dialogue: ['The leaf was warm when I picked it up. Nothing from this cave feels like that.'],
  },
  {
    label: 'What grows past the southern path?',
    dialogue: ['Leave the living plants alone. You can pick up seed shells that have fallen. Watch the clear lines in the ferns light up when water reaches them.'],
    discovery: { id: 'nursery-rumor', title: 'The quiet nursery',
      text: 'Mara suggested looking past the southern grove for fallen seed shells and ferns with clear lines in their leaves.', category: 'field' },
  },
];

export const orenClue: Discovery = {
  id: 'oren-iven', title: 'Iven went north',
  text: 'Oren saw Iven head for Stillwater Lake after he saw the water move with every beacon flash.',
};

export const orenTopics: Topic[] = [
  {
    label: 'Did Iven cross the bridge?',
    dialogue: ['Yes. He went to Stillwater Lake. The water rippled each time the beacon flashed, even though the air was still.', 'Take the upper path north to the lake, or go south to the grove. Both routes are open.'],
    discovery: orenClue,
  },
  {
    label: 'How do I reach the Overgrowth?',
    dialogue: ['Take the southeast trail past the old Glowbeds to the archive. Iven used the north service door there.', 'If the door is stuck, follow its chain. The chain leads to a hand crank beside the door. That crank is the winch.'],
  },
  {
    label: 'Why does the river run uphill?',
    dialogue: ['Careful. Someone might hear you and ask the river to follow the rules.'],
  },
  {
    label: 'What is moving around the cistern?',
    dialogue: ['Shellbacks. They guard their puddles, then lose interest if you back off. Give them room, or press Q to push them back with a ward pulse. The gliders won’t bother you.'],
  },
];

export const hollowObjects: Interactable[] = [
  { id: 'beacon-record', name: 'Lamplighter’s tally', x: 625, y: 403, kind: 'inspect', discovery: beaconClue },
];
