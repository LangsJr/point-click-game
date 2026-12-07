// The game's state: where Mara is, what she carries, what Bram remembers,
// and which screen is showing. Every flag is set by the puzzle chain in
// puzzle.js, and dialogue.js reads the flags to pick Bram's next line —
// that is how the NPC remembers what the player did.

/** The story steps, in order. `step` is the index of the next thing to do. */
export const STEPS = ['talk', 'find-logbook', 'give-logbook', 'open-cellar', 'take-oil', 'light-lamp', 'done'];

/** The two inventory objects, in the order they are found. */
export const ITEMS = {
  logbook: { id: 'logbook', name: 'Logbook', blurb: 'Bram’s logbook — the oil setting is written inside.' },
  key: { id: 'key', name: 'Cellar Key', blurb: 'A heavy brass key, warm from Bram’s pocket.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'A full oil can, still heavy.' },
};

/** A fresh state: Mara at the door, Bram by the fire, the lamp dark. */
export function createState() {
  return {
    // Mara's position and walk target (null when standing still).
    mara: { x: 120, y: 0, facing: 1, walking: false, targetX: null, walkPhase: 0 },
    // Story flags: each set once, never unset — Bram's memory.
    flags: {
      talked: false,
      logbookFound: false,
      logbookGiven: false,
      cellarOpen: false,
      oilTaken: false,
      lampLit: false,
    },
    /** The story step the player is on (an index into STEPS). */
    step: 0,
    /** Inventory, in slot order (at most the two slots the strip shows). */
    inventory: [],
    /** The id of the selected inventory item, or null. */
    selected: null,
    /** The open dialogue line ({ speaker, text }) or null. */
    dialogue: null,
    /** The hint line showing, with the seconds left on it. */
    hint: null,
    hintLeft: 0,
    /** The win screen, once the lamp is lit. */
    won: false,
    /** Seconds since the game started (live play only; shots fix it at 0). */
    time: 0,
    /** Whether the title screen is showing (any click or key starts). */
    title: true,
  };
}

/** Put an item in the inventory (the strip holds two; the key leaves when the oil arrives). */
export function giveItem(state, id) {
  if (!state.inventory.some((item) => item.id === id)) state.inventory.push(ITEMS[id]);
  if (state.inventory.length > 2) state.inventory.shift();
}

/** Take an item out of the inventory (the key is spent on the cellar door). */
export function takeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item.id !== id);
  if (state.selected === id) state.selected = null;
}

/** Does the inventory hold this item? */
export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

/** Advance the story step to the named one, if it is further along. */
export function setStep(state, name) {
  const index = STEPS.indexOf(name);
  if (index > state.step) state.step = index;
}
