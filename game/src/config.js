// Lampkeeper's Last Light — every tuning number, colour and piece of text in
// one place. The scene is a fixed 1280x720 logical area; the renderer scales
// it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

// Fixed simulation step, in seconds: 60 updates a second whatever the
// display's rate. Walking is the only motion that advances the story.
export const STEP = 1 / 60;

/** Mara, the apprentice: how fast she walks, in logical pixels a second. */
export const WALK_SPEED = 300;

/** The floor line Mara walks on, and the x range she can stand in. */
export const FLOOR = { y: 600, minX: 90, maxX: 1190 };

export const PALETTE = {
  // Dusk room: cool blue-purple air, warm wood and fire.
  wall: '#3a3348',
  wallLow: '#2e2839',
  floor: '#5a3d28',
  floorDark: '#4a2f1e',
  floorLine: '#3d2716',
  rug: '#7a2e35',
  rugEdge: '#a04a3c',
  fireGlow: '#ff9a3c',
  fireCore: '#ffd27a',
  // Window: dusk sky over the sea, the lighthouse across the bay.
  skyTop: '#2c2350',
  skyMid: '#b85c7a',
  skyLow: '#ff9e5e',
  sea: '#232c4d',
  seaLight: '#ff9e5e',
  // Wood and brass.
  wood: '#6b4423',
  woodDark: '#4e3018',
  woodLight: '#8a5a30',
  brass: '#d9a441',
  brassDark: '#9c6f24',
  // People.
  maraCoat: '#2e7f7a',
  maraScarf: '#c93b3b',
  maraHair: '#2b1d16',
  maraSkin: '#e8b88a',
  bramCoat: '#3b5a8a',
  bramBeard: '#e8e4da',
  bramSkin: '#d9a077',
  // UI.
  panel: 'rgba(16, 14, 26, 0.92)',
  panelEdge: '#d9a441',
  text: '#f2ead8',
  muted: '#b8a98f',
  hotGlow: '#ffd27a',
  lampLight: '#ffcf6e',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/**
 * The four hotspots. Each has an id, a label, a rectangle in the scene (for
 * hover and clicks), and the x Mara stands at when she uses it. The lamp and
 * the cellar door are the puzzle's two "use an object here" targets.
 */
export const HOTSPOTS = [
  { id: 'bram', label: 'Old Bram, the keeper', x: 150, y: 380, w: 150, h: 230, standX: 400 },
  { id: 'bookshelf', label: 'Bookshelf of logbooks', x: 480, y: 250, w: 150, h: 300, standX: 555 },
  { id: 'cellar', label: 'Cellar door', x: 1010, y: 300, w: 130, h: 300, standX: 1000 },
  { id: 'lamp', label: 'Signal lamp', x: 830, y: 250, w: 110, h: 260, standX: 885 },
];

/** The oil can appears on the floor by the cellar door once it is unlocked. */
export const OIL_CAN = { x: 940, y: 560, w: 70, h: 50 };

/** The inventory strip: two slots, always visible at the bottom. */
export const INVENTORY = { x: 470, y: 648, slot: 68, gap: 14 };

/** Where the dialogue box sits, and how long a hint line stays up. */
export const DIALOGUE = { x: 140, y: 24, w: 1000, h: 110 };
export const HINT_SECONDS = 5;

/**
 * Everything Bram says, keyed by the story step he is on. Bram remembers:
 * once a step is done he never says its line again, and he names what Mara
 * already did. `speaker` is shown in the dialogue box.
 */
export const BRAM_LINES = {
  first: {
    speaker: 'Old Bram',
    text: 'The lamp’s dark, Mara, and my knee won’t take the stairs. My logbook’s gone missing — it holds the oil setting. Find it first.',
  },
  waiting: {
    speaker: 'Old Bram',
    text: 'The logbook, Mara. Grey cover, my name on the spine. It’s somewhere on that bookshelf, I’m sure of it.',
  },
  logbook: {
    speaker: 'Old Bram',
    text: 'That’s her! Three turns of the wick, then the oil. But the oil can’s dry — the cellar key’s yours. The full can’s down in the cellar.',
  },
  key: {
    speaker: 'Old Bram',
    text: 'The cellar door, Mara — the key should open it. Mind the step down, it’s steep.',
  },
  oil: {
    speaker: 'Old Bram',
    text: 'That’s the oil. The signal lamp, Mara — light it and the boats come home tonight.',
  },
  lit: {
    speaker: 'Old Bram',
    text: 'There she burns. You’re a keeper now, Mara.',
  },
};

/** What Mara says to herself when she examines things out of order. */
export const MARA_THINKS = {
  bookshelfEarly: {
    speaker: 'Mara',
    text: 'A shelf of old charts and logbooks. One of them must be Bram’s — better ask him what I’m looking for.',
  },
  cellarLocked: {
    speaker: 'Mara',
    text: 'Locked. The keyhole’s old brass — Bram must have the key.',
  },
  lampEarly: {
    speaker: 'Mara',
    text: 'The signal lamp, cold and dark. It needs oil before it will burn.',
  },
  lampNoOil: {
    speaker: 'Mara',
    text: 'The lamp needs oil. The cellar should have a full can.',
  },
  oilFound: {
    speaker: 'Mara',
    text: 'A full oil can, still heavy. This is what the lamp’s been waiting for.',
  },
};

/** The hint line for each story step (H key, or shown when the player idles). */
export const HINTS = [
  'Talk to Bram — he knows what’s wrong.',
  'Search the bookshelf for Bram’s logbook.',
  'Give the logbook to Bram.',
  'Use the cellar key on the cellar door.',
  'Take the oil can from the cellar.',
  'Use the oil can on the signal lamp.',
];

/** The ending line, shown on the win screen. */
export const ENDING =
  'The signal lamp burns gold across the bay. Out on the water, a boat turns for home. Bram smiles into the fire.';

/** The game's title, shown on the title screen and the win screen. */
export const TITLE = 'Lampkeeper’s Last Light';
export const SUBTITLE = 'a point and click story in one room, at dusk';
