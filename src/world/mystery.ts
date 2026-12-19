import type { Discovery, Interactable, Topic } from './types';

export const beaconClue: Discovery = {
  id: 'beacon-watch', title: 'The beacon misses a beat',
  text: 'Every third pulse turns cold and arrives late. The oldest lantern plates mark the lookout light with a Flame.',
};

export const maraTopics: Topic[] = [
  {
    label: 'What happened to the beacon?',
    dialogue: ['The beacon is the light above the arch. It used to flash at the same pace, day after day.', 'Now every third flash is late and turns cold blue. Iven was counting the flashes before he disappeared. The old lantern plates use a Flame symbol for the beacon.'],
    discovery: beaconClue,
  },
  {
    label: 'Who is Iven?',
    dialogue: ['Iven’s our surveyor. He maps the caves. He comes home with a pocketful of wet string and calls it evidence.', 'His coat is still on the peg. If you see him, tell him I’m keeping his lamp lit.'],
    discovery: { id: 'mara-iven', title: 'Iven’s empty peg', text: 'Mara says Iven was counting the beacon’s late pulses before he disappeared.' },
  },
  {
    label: 'Tell me about the leaf.',
    dialogue: ['It was warm when I picked it up. I still think about that more than the green.'],
  },
  {
    label: 'What grows past the southern path?',
    dialogue: ['Leave the rooted lantern seeds alone. Their husks fall of their own accord. The glass-veined ferns light up when they drink, one vein at a time.'],
    discovery: { id: 'nursery-rumor', title: 'The quiet nursery',
      text: 'Mara suggested looking past the southern grove for fallen seed husks and glass-veined ferns.', category: 'field' },
  },
];

export const orenClue: Discovery = {
  id: 'oren-iven', title: 'Iven went north',
  text: 'Oren saw Iven head for Stillwater Lake after noticing that its ripples answered the beacon.',
};

export const orenTopics: Topic[] = [
  {
    label: 'Did Iven cross the bridge?',
    dialogue: ['Yes. He went to Stillwater Lake. The water rippled each time the beacon flashed, even though the air was still.', 'Follow the high shelf north for the lake, or take the south path into the grove. I’m keeping the bridge open either way.'],
    discovery: orenClue,
  },
  {
    label: 'How do I reach the Overgrowth?',
    dialogue: ['Take the southeast trail past the old Glowbeds to the archive. Iven used the north service door there.', 'If the door is stuck, follow its chain. The winch is inside the archive, tucked beside the door.'],
  },
  {
    label: 'Why does the river run uphill?',
    dialogue: ['Careful. Ask that loud enough and some fool will appoint a committee to tell it to stop.'],
  },
  {
    label: 'What is moving around the cistern?',
    dialogue: ['Shellbacks. They guard their puddles, then lose interest if you back off. Give them room, or press Q to push them back with a ward pulse. The gliders won’t bother you.'],
  },
];

export const hollowObjects: Interactable[] = [
  { id: 'beacon-record', name: 'Lamplighter’s tally', x: 625, y: 403, kind: 'inspect', discovery: beaconClue },
];
