// Boot and the one loop: input is read every frame, Mara walks in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves
// between three screens: title, play and win.
//
// ?seed=N fixes the embers and fireflies. ?shot=start|play|talk|win (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot. window.__game exposes the
// state, the hotspot rectangles and the inventory slots for playtesting.

import { FIELD, STEP, WALK_SPEED, FLOOR, HINTS, HINT_SECONDS, HOTSPOTS, OIL_CAN, INVENTORY } from './config.js';
import { createRandom } from './random.js';
import { createState } from './state.js';
import { createRenderer } from './scene.js';
import { closeDialogue, dialogueOpen } from './dialogue.js';
import { hotspotAt, oilCanAt, standXFor, arriveHotspot, takeOilCan } from './puzzle.js';
import { createInput, inventorySlotAt } from './input.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState();
const renderer = createRenderer(canvas, seed);
const random = createRandom(seed);

/** The screen showing: 'title', 'play' or 'win'. */
let screen = 'title';

function showHint(text) {
  state.hint = text;
  state.hintLeft = HINT_SECONDS;
}

/** Start walking Mara toward x (her facing follows the direction). */
function walkTo(x) {
  const target = Math.min(FLOOR.maxX, Math.max(FLOOR.minX, x));
  state.mara.targetX = target;
  state.mara.walking = true;
  state.mara.facing = target >= state.mara.x ? 1 : -1;
}

/** What happens when Mara arrives at the hotspot she was sent to. */
let pendingHotspot = null;

/** A click in the scene: dialogue first, then inventory, then the room. */
function onClick(x, y) {
  if (state.title) {
    state.title = false;
    screen = 'play';
    status.textContent = 'Mara is in the cottage. Talk to Bram.';
    return;
  }
  if (state.won) return;
  if (dialogueOpen(state)) {
    closeDialogue(state);
    return;
  }
  const slot = inventorySlotAt(state, x, y);
  if (slot !== null) {
    const item = state.inventory[slot];
    state.selected = state.selected === item.id ? null : item.id;
    status.textContent = state.selected ? `${item.name} selected — click a hotspot to use it.` : 'Nothing selected.';
    return;
  }
  const hot = hotspotAt(x, y);
  if (hot) {
    pendingHotspot = hot.id;
    walkTo(standXFor(hot));
    return;
  }
  if (oilCanAt(state, x, y)) {
    pendingHotspot = 'oilcan';
    walkTo(975);
    return;
  }
  // Empty floor: just walk there.
  pendingHotspot = null;
  walkTo(x);
}

/** A key press: 1/2 select inventory, Esc closes dialogue, H hints, R restarts. */
function onKey(key) {
  if (state.title) {
    state.title = false;
    screen = 'play';
    return;
  }
  if (key === 'Escape' && dialogueOpen(state)) {
    closeDialogue(state);
    return;
  }
  if (key === 'r' || key === 'R') {
    if (state.won) {
      const fresh = createState();
      Object.assign(state, fresh);
      state.title = false;
      screen = 'play';
      pendingHotspot = null;
    }
    return;
  }
  if (key === 'h' || key === 'H') {
    showHint(HINTS[state.step] ?? HINTS[0]);
    return;
  }
  if (key === '1' || key === '2') {
    const slot = Number(key) - 1;
    const item = state.inventory[slot];
    if (item) state.selected = state.selected === item.id ? null : item.id;
  }
}

/** One fixed step: walk Mara, then run the hotspot action on arrival. */
function step() {
  state.time += STEP;
  if (state.hintLeft > 0) state.hintLeft -= STEP;
  const mara = state.mara;
  if (mara.walking && mara.targetX !== null) {
    const distance = mara.targetX - mara.x;
    const move = WALK_SPEED * STEP;
    if (Math.abs(distance) <= move) {
      mara.x = mara.targetX;
      mara.walking = false;
      mara.targetX = null;
      if (pendingHotspot) {
        const id = pendingHotspot;
        pendingHotspot = null;
        if (id === 'oilcan') takeOilCan(state);
        else arriveHotspot(state, id);
      }
    } else {
      mara.x += Math.sign(distance) * move;
      mara.walkPhase += STEP * 9;
    }
  }
}

const input = createInput(canvas, state, {
  click: onClick,
  key: onKey,
  move: () => {},
});

/** What the playtest reads: state, hotspot and slot rectangles, screen. */
window.__game = {
  state,
  screen: () => (state.won ? 'win' : screen),
  /** Hotspot rectangles (and the oil can, when it is out) for clicking. */
  hotspots: () => {
    const list = HOTSPOTS.map((hot) => ({
      id: hot.id,
      cx: hot.x + hot.w / 2,
      cy: hot.y + hot.h / 2,
    }));
    if (state.flags.cellarOpen && !state.flags.oilTaken) {
      list.push({ id: 'oilcan', cx: OIL_CAN.x + OIL_CAN.w / 2, cy: OIL_CAN.y + OIL_CAN.h / 2 });
    }
    return list;
  },
  /** Inventory slot centres for clicking. */
  slots: () =>
    state.inventory.map((item, slot) => ({
      id: item.id,
      cx: INVENTORY.x + slot * (INVENTORY.slot + INVENTORY.gap) + INVENTORY.slot / 2,
      cy: INVENTORY.y + INVENTORY.slot / 2,
    })),
};

function runShot(name) {
  const staged = stageShot(name, state);
  screen = staged.screen;
  state.title = false;
  let painted = 0;
  function paint() {
    renderer.draw(state, { screen, time: 0, mouse: { x: 0, y: 0 }, hover: null });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runLoop() {
  let last = performance.now();
  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    let steps = Math.floor(elapsed / STEP);
    while (steps > 0) {
      step();
      steps -= 1;
    }
    if (state.won) screen = 'win';
    renderer.draw(state, {
      screen,
      time: state.time,
      mouse: input.mouse(),
      hover: input.hover(),
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Keep the embers' generator alive so the import stays used in live play.
void random;

if (shot) runShot(shot);
else runLoop();
