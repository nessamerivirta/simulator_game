import type { Expedition } from '../exploration/Expedition';

export function storyHint({ openGates, journal }: Expedition): string {
  if (journal.has('surface-reached')) return 'You reached the surface. You can visit it again or keep exploring below.';
  if (openGates.has('lift-shutter')) return 'The lift has power. Go past the open shutter and press E at the platform to board with Iven.';
  if (journal.has('iven-found')) return 'Follow the dark cable to the lift switch. Connect it to the line bringing power down from the surface.';
  if (openGates.has('upper-conduit')) return 'Return to the east end of the Relay Archive and go through the opened barrier. Follow the yellow floor stripe around the bends.';
  if (openGates.has('overgrowth-door')) return 'Follow either shore of Rainroot Pool into the Overgrowth. Look for the fork in the water channel near the Sunwell.';
  if (journal.has('archive-recording') || openGates.has('winch-cleared')) return 'The north service door is jammed. Follow its chain west to the winch, clear the stone, and turn the handle.';
  if (journal.has('sela-archive') || journal.has('iven-field-notes') || journal.has('lake-cup') || journal.has('grove-frond') || openGates.has('archive-mouth')) return 'Follow the southeast trail past the Glowbeds to the Relay Archive. Look for Iven’s recording and the north service door.';
  if (journal.has('oren-iven')) return 'Take the high trail north to Stillwater Lake. Look for Iven’s notebook.';
  if (journal.has('beacon-watch') || journal.has('mara-iven')) return 'Follow the main path east to the river bridge and ask Oren where Iven went.';
  return 'Talk to Neri by the plaza to hear about life below, or find Mara the lamplighter. Face someone and press E to talk.';
}
