// The puzzle chain: what each hotspot does, in story order. Nothing is
// solved by combining everything with everything — each step follows from
// what Bram said, and the wrong order gets a line from Mara instead of
// progress. The chain: talk to Bram → find the logbook on the bookshelf →
// show it to Bram → take the cellar key → open the cellar → take the oil →
// light the signal lamp.

import { HOTSPOTS, OIL_CAN, BRAM_LINES, MARA_THINKS } from './config.js';
import { giveItem, takeItem, hasItem, setStep } from './state.js';
import { say, talkToBram } from './dialogue.js';

/** The hotspot whose rectangle holds (x, y), or null. */
export function hotspotAt(x, y) {
  for (const hot of HOTSPOTS) {
    if (x >= hot.x && x <= hot.x + hot.w && y >= hot.y && y <= hot.y + hot.h) return hot;
  }
  return null;
}

/** Is (x, y) on the oil can lying by the cellar door? Only once it is out. */
export function oilCanAt(state, x, y) {
  if (!state.flags.cellarOpen || state.flags.oilTaken) return false;
  return x >= OIL_CAN.x && x <= OIL_CAN.x + OIL_CAN.w && y >= OIL_CAN.y && y <= OIL_CAN.y + OIL_CAN.h;
}

/** The x Mara stands at to use a hotspot. */
export function standXFor(hotspot) {
  return hotspot.standX;
}

/** The label the cursor shows over a hotspot (or "Use X on Y" with an item). */
export function hoverLabel(state, hotspot) {
  if (state.selected) {
    const item = state.inventory.find((entry) => entry.id === state.selected);
    if (item) return `Use ${item.name} on ${hotspot.label}`;
  }
  return hotspot.label;
}

/**
 * Mara has arrived at a hotspot: run its story action. A selected item is
 * tried first; otherwise the hotspot's own action runs. Returns nothing —
 * the action speaks through dialogue, inventory and flags.
 */
export function arriveHotspot(state, id) {
  const f = state.flags;
  if (id === 'bram') {
    if (state.selected === 'logbook') return giveLogbook(state);
    if (state.selected) return wrongItem(state);
    talkToBram(state);
    if (!f.talked) {
      f.talked = true;
      setStep(state, 'find-logbook');
    }
    return;
  }
  if (id === 'bookshelf') {
    if (state.selected) return wrongItem(state);
    if (!f.talked) return say(state, MARA_THINKS.bookshelfEarly);
    if (!f.logbookFound) return findLogbook(state);
    return say(state, { speaker: 'Mara', text: 'Nothing more here — the charts are all ten years out of date.' });
  }
  if (id === 'cellar') {
    if (f.cellarOpen) {
      return say(state, { speaker: 'Mara', text: 'The cellar stands open, smelling of salt and old rope.' });
    }
    if (state.selected === 'key' || hasItem(state, 'key')) return openCellar(state);
    return say(state, MARA_THINKS.cellarLocked);
  }
  if (id === 'lamp') {
    if (f.lampLit) return say(state, BRAM_LINES.lit);
    if (state.selected === 'oil' || hasItem(state, 'oil')) return lightLamp(state);
    if (!f.talked) return say(state, MARA_THINKS.lampEarly);
    return say(state, MARA_THINKS.lampNoOil);
  }
}

/** The oil can, picked up from the cellar floor. */
export function takeOilCan(state) {
  state.flags.oilTaken = true;
  giveItem(state, 'oil');
  setStep(state, 'light-lamp');
  say(state, MARA_THINKS.oilFound);
}

/** Found on the bookshelf: Bram's logbook. */
function findLogbook(state) {
  state.flags.logbookFound = true;
  giveItem(state, 'logbook');
  setStep(state, 'give-logbook');
  say(state, { speaker: 'Mara', text: 'Found it — Bram’s logbook, grey cover, his name on the spine.' });
}

/** Shown to Bram: he reads the setting and hands over the cellar key. */
function giveLogbook(state) {
  state.flags.logbookGiven = true;
  giveItem(state, 'key');
  state.selected = null;
  setStep(state, 'open-cellar');
  say(state, BRAM_LINES.logbook);
}

/** The cellar door, unlocked with the key — the key is spent, the oil is out. */
function openCellar(state) {
  state.flags.cellarOpen = true;
  takeItem(state, 'key');
  setStep(state, 'take-oil');
  say(state, { speaker: 'Mara', text: 'The lock turns. Down in the cellar, something glints — a full oil can.' });
}

/** The signal lamp, lit at last: the room warms, the boats come home. */
function lightLamp(state) {
  state.flags.lampLit = true;
  state.selected = null;
  setStep(state, 'done');
  state.won = true;
  state.dialogue = null;
}

/** A selected item that belongs nowhere here: Mara says so, and keeps it. */
function wrongItem(state) {
  const item = state.inventory.find((entry) => entry.id === state.selected);
  const name = item ? item.name : 'That';
  say(state, { speaker: 'Mara', text: `${name} doesn’t belong here.` });
}
