import type { Expedition } from '../exploration/Expedition';

export function storyHint({ openGates, journal }: Expedition): string {
  if (journal.has('surface-reached')) return 'You reached the surface. You can revisit any underground area or ride the lift again.';
  if (openGates.has('lift-shutter')) return 'Follow the Upper Conduit past the open shutter. Look at the lift platform and press E to board.';
  if (journal.has('iven-found')) return 'Read the service diagram beside Iven, then use the lift controls farther down the Upper Conduit.';
  if (openGates.has('upper-conduit')) return 'Return to the Relay Archive and go through the shutter at its east end. Look for Iven by the rail.';
  if (openGates.has('archive-mouth')) {
    return journal.has('archive-recording')
      ? 'Take the north tunnel from the archive into the Overgrowth. Follow either shore around Rainroot Pool to the Sunwell and examine the root valve.'
      : 'The Relay Archive is open. Follow the southeast trail out of the Listening Vault and look for Iven’s recording inside.';
  }
  if (journal.has('iven-field-notes') || journal.has('lake-cup') || journal.has('grove-frond')) {
    return 'Look for the three-ring relay in the Listening Vault, east of Needle Crossing. Use the symbols from the lake, grove, and village beacon to make sense of its inscription.';
  }
  if (journal.has('oren-iven')) return 'Take the high trail north to Stillwater Lake. Look for Iven’s notebook and the carved water gauge.';
  if (journal.has('beacon-watch') || journal.has('mara-iven')) return 'Follow the main path east to the river bridge and ask Oren where Iven went.';
  return 'Look for Mara, the lamplighter near the starting plaza. Face her and press E to talk.';
}
