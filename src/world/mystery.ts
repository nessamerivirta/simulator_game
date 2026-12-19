import type { Discovery, Interactable, ResonancePuzzle, Topic } from './types';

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

export const orenTopics: Topic[] = [
  {
    label: 'Did Iven cross the bridge?',
    dialogue: ['Yes. He went to Stillwater Lake. The water rippled each time the beacon flashed, even though the air was still.', 'Follow the high shelf north for the lake, or take the south path into the grove. I’m keeping the bridge open either way.'],
    discovery: { id: 'oren-iven', title: 'Iven went north', text: 'Oren saw Iven head for the still lake after noticing that its ripples answered the beacon.' },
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

export const relay: ResonancePuzzle = {
  id: 'vault-relay',
  gate: 'archive-mouth',
  symbols: ['Flame', 'Cup', 'Frond', 'Eye'],
  rings: [
    { label: 'Outer ring', solution: 'Cup', clue: {
      landmark: 'Stillwater Lake', discoveryId: 'lake-cup',
      directions: 'Take the high trail north and inspect the water gauge at the lake.',
      observation: 'Your journal records a Cup carved into the water gauge.',
    } },
    { label: 'Middle ring', solution: 'Frond', clue: {
      landmark: 'Gloam Grove', discoveryId: 'grove-frond',
      directions: 'Take the south trail and inspect the carved growing bed among the fungi.',
      observation: 'Your journal records a Frond carved into the growing bed.',
    } },
    { label: 'Inner ring', solution: 'Flame', clue: {
      landmark: 'Lantern Hollow beacon', discoveryId: 'beacon-watch',
      directions: 'Inspect the Lamplighter’s tally by the beacon arch, or ask Mara about the beacon.',
      observation: 'Your journal records a Flame on the old lantern plates.',
    } },
  ],
  instruction: 'Find the symbol at each of the three landmarks listed below. Back here, click a ring, then click the symbol you found at its landmark. Do that for all three rings. Click Send a pulse to test your choices and open the archive door.',
  failure: 'The archive door stayed shut. Compare each ring’s symbol with the marking at its landmark. Your selections are still set.',
  success: {
    id: 'archive-open', title: 'The buried relay',
    text: 'A cold pulse crosses the rings and runs east beneath the floor. The archive door on the southeast trail opens.',
  },
};

export const hollowObjects: Interactable[] = [
  { id: 'beacon-record', name: 'Lamplighter’s tally', x: 625, y: 403, kind: 'inspect', discovery: beaconClue },
];
