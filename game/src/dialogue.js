// Dialogue: which line Bram says, and when the box opens and closes. Bram
// remembers — his line is picked from the story flags, so he never repeats
// a step the player already finished, and he names what Mara already did.

import { BRAM_LINES, MARA_THINKS } from './config.js';

/** The line Bram says right now, from what the player has already done. */
export function bramLine(state) {
  const f = state.flags;
  if (f.lampLit) return BRAM_LINES.lit;
  if (f.oilTaken) return BRAM_LINES.oil;
  if (f.cellarOpen) return BRAM_LINES.oil;
  if (f.logbookGiven) return BRAM_LINES.key;
  if (f.logbookFound) return BRAM_LINES.waiting;
  if (f.talked) return BRAM_LINES.waiting;
  return BRAM_LINES.first;
}

/** Open the dialogue box with a line. */
export function say(state, line) {
  state.dialogue = line;
}

/** Close the dialogue box. */
export function closeDialogue(state) {
  state.dialogue = null;
}

/** Is a dialogue line showing? */
export function dialogueOpen(state) {
  return state.dialogue !== null;
}

/** Bram's current line, opened as dialogue. */
export function talkToBram(state) {
  say(state, bramLine(state));
}

/** Mara's thought when she examines something before its time. */
export function maraThinks(state, key) {
  say(state, MARA_THINKS[key]);
}
