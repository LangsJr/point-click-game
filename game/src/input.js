// Input: the mouse and the keyboard, translated into scene coordinates.
// Clicking a hotspot walks Mara there and then uses it; clicking an
// inventory slot selects that item; clicking the floor just walks. The
// cursor answers at once: a pointer over anything usable, and a label that
// says what a click will do.

import { FIELD, INVENTORY, HOTSPOTS } from './config.js';
import { hotspotAt, hoverLabel, oilCanAt } from './puzzle.js';

/** Which inventory slot (0 or 1) holds the point, or null. */
export function inventorySlotAt(state, x, y) {
  for (let slot = 0; slot < 2; slot += 1) {
    const sx = INVENTORY.x + slot * (INVENTORY.slot + INVENTORY.gap);
    if (x >= sx && x <= sx + INVENTORY.slot && y >= INVENTORY.y && y <= INVENTORY.y + INVENTORY.slot) {
      return state.inventory[slot] ? slot : null;
    }
  }
  return null;
}

/** The hover label for a point in the scene (hotspot, oil can, slot, or null). */
export function labelAt(state, x, y) {
  const hot = hotspotAt(x, y);
  if (hot) return hoverLabel(state, hot);
  if (oilCanAt(state, x, y)) return 'Oil can';
  const slot = inventorySlotAt(state, x, y);
  if (slot !== null) return `Use ${state.inventory[slot].name}`;
  return null;
}

/** Is the point over anything clickable? */
export function clickableAt(state, x, y) {
  return labelAt(state, x, y) !== null;
}

/**
 * Wire the canvas up. `handlers` is { click(x, y), key(name), move(x, y) }
 * in logical scene coordinates. Returns a function that reports the current
 * hover label for the renderer.
 */
export function createInput(canvas, state, handlers) {
  let hover = null;
  let mouse = { x: 0, y: 0 };

  function toScene(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = toScene(event);
    mouse = point;
    hover = labelAt(state, point.x, point.y);
    canvas.style.cursor = hover ? 'pointer' : 'default';
    handlers.move(point.x, point.y);
  });
  canvas.addEventListener('mouseleave', () => {
    hover = null;
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('click', (event) => {
    const point = toScene(event);
    handlers.click(point.x, point.y);
  });
  window.addEventListener('keydown', (event) => {
    handlers.key(event.key);
  });

  return {
    hover: () => hover,
    mouse: () => mouse,
  };
}

/** The hotspot list, for the playtest and the shots to click by id. */
export function hotspotById(id) {
  return HOTSPOTS.find((hot) => hot.id === id) ?? null;
}
