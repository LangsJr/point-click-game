// The screenshot scenes behind ?shot=start|play|talk|win. Each one sets the
// story flags to the exact point a player would be at, so the frame is what
// a real game looks like at that moment — and the same seed always gives
// the same frame (time is fixed at 0, no clock reads).

import { HINTS } from './config.js';
import { giveItem } from './state.js';
import { say } from './dialogue.js';

/**
 * Stage the named scene on a fresh state and return the screen to draw:
 * 'title', 'play' or 'win'. Any other name stages the cover (start).
 */
export function stageShot(name, state) {
  if (name === 'win') {
    state.flags.talked = true;
    state.flags.logbookFound = true;
    state.flags.logbookGiven = true;
    state.flags.cellarOpen = true;
    state.flags.oilTaken = true;
    state.flags.lampLit = true;
    state.step = 6;
    state.won = true;
    giveItem(state, 'logbook');
    giveItem(state, 'oil');
    state.mara.x = 885;
    state.mara.facing = 1;
    return { screen: 'win' };
  }
  if (name === 'play') {
    // Mid-walk to the cellar door, the key selected: walking and using.
    state.flags.talked = true;
    state.flags.logbookFound = true;
    state.flags.logbookGiven = true;
    state.step = 3;
    giveItem(state, 'logbook');
    giveItem(state, 'key');
    state.selected = 'key';
    state.mara.x = 760;
    state.mara.facing = 1;
    state.mara.walking = true;
    state.mara.walkPhase = 1.2;
    state.hint = HINTS[3];
    state.hintLeft = 5;
    return { screen: 'play' };
  }
  if (name === 'talk') {
    // The first conversation: Bram's opening line, logbook already found.
    state.flags.talked = true;
    state.flags.logbookFound = true;
    state.step = 2;
    giveItem(state, 'logbook');
    state.mara.x = 400;
    state.mara.facing = -1;
    say(state, {
      speaker: 'Old Bram',
      text: 'The logbook, Mara. Grey cover, my name on the spine. It’s somewhere on that bookshelf, I’m sure of it.',
    });
    return { screen: 'play' };
  }
  // start (the cover): the richest moment — dialogue open, two objects in
  // the strip, every hotspot glowing, the lamp still dark.
  state.flags.talked = true;
  state.flags.logbookFound = true;
  state.flags.logbookGiven = true;
  state.step = 3;
  giveItem(state, 'logbook');
  giveItem(state, 'key');
  state.mara.x = 400;
  state.mara.facing = -1;
  say(state, {
    speaker: 'Old Bram',
    text: 'That’s her! Three turns of the wick, then the oil. But the oil can’s dry — the cellar key’s yours. The full can’s down in the cellar.',
  });
  return { screen: 'play' };
}
