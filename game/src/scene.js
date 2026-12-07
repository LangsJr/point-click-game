// The painter: every pixel of the cottage is drawn here in code — no images,
// no network. The room is a dusk lighthouse keeper's cottage: a fireplace
// with a low fire on the left, a window on the bay in the middle, a
// bookshelf, a cellar door and the signal lamp. Bram sits by the fire; Mara
// walks the floor. Hotspots glow softly so they read as usable at a glance.

import { FIELD, FLOOR, PALETTE, FONT, UI_FONT, HOTSPOTS, OIL_CAN, INVENTORY, DIALOGUE, TITLE, SUBTITLE, ENDING } from './config.js';
import { createRandom, range } from './random.js';

/** Fixed embers and fireflies, placed once from the seed. */
function makeSpecks(random) {
  const embers = [];
  for (let i = 0; i < 14; i += 1) {
    embers.push({ x: range(random, 95, 225), y: range(random, 500, 560), r: range(random, 1.5, 3.5), speed: range(random, 0.4, 1.1), phase: range(random, 0, 6.28) });
  }
  const flies = [];
  for (let i = 0; i < 9; i += 1) {
    flies.push({ x: range(random, 640, 860), y: range(random, 140, 330), r: range(random, 1, 2), phase: range(random, 0, 6.28) });
  }
  return { embers, flies };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** Create the renderer for a canvas. */
export function createRenderer(canvas, seed) {
  const ctx = canvas.getContext('2d');
  const specks = makeSpecks(createRandom(seed));
  const scale = { x: 1, y: 1 };

  function fit() {
    const w = canvas.clientWidth || FIELD.width;
    const h = canvas.clientHeight || FIELD.height;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    scale.x = canvas.width / FIELD.width;
    scale.y = canvas.height / FIELD.height;
  }
  fit();

  // ---- the room ----

  function drawRoom(state, time) {
    // Walls and floor.
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 510);
    wallGrad.addColorStop(0, PALETTE.wall);
    wallGrad.addColorStop(1, PALETTE.wallLow);
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, FIELD.width, 512);
    const floorGrad = ctx.createLinearGradient(0, 510, 0, FIELD.height);
    floorGrad.addColorStop(0, PALETTE.floor);
    floorGrad.addColorStop(1, PALETTE.floorDark);
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 510, FIELD.width, FIELD.height - 510);
    // Floor planks.
    ctx.strokeStyle = PALETTE.floorLine;
    ctx.lineWidth = 2;
    for (let y = 530; y < FIELD.height; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
    for (let x = 120; x < FIELD.width; x += 240) {
      ctx.beginPath();
      ctx.moveTo(x, 510);
      ctx.lineTo(x - 40, FIELD.height);
      ctx.stroke();
    }
    // Ceiling beams.
    ctx.fillStyle = '#241a12';
    ctx.fillRect(0, 0, FIELD.width, 26);
    ctx.fillRect(300, 26, 26, 40);
    ctx.fillRect(900, 26, 26, 40);
    // Rug.
    ctx.fillStyle = PALETTE.rugEdge;
    ctx.beginPath();
    ctx.ellipse(640, 618, 270, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.rug;
    ctx.beginPath();
    ctx.ellipse(640, 618, 240, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(640, 618, 200, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Framed chart on the wall.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(396, 96, 84, 66);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(402, 102, 72, 54);
    ctx.strokeStyle = '#7a6a4a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(410, 150);
    ctx.quadraticCurveTo(430, 110, 466, 118);
    ctx.moveTo(410, 130);
    ctx.quadraticCurveTo(440, 140, 460, 148);
    ctx.stroke();
    ctx.fillStyle = '#a04a3c';
    ctx.beginPath();
    ctx.arc(438, 122, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawWindow(state, time) {
    // Frame and dusk sky.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(616, 116, 268, 310);
    const sky = ctx.createLinearGradient(0, 126, 0, 416);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(626, 126, 248, 290);
    // Stars, high in the dusk.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const star of [[650, 150], [700, 140], [760, 160], [820, 145], [680, 180], [840, 190]]) {
      ctx.fillRect(star[0], star[1], 2, 2);
    }
    // Sea and its sunset path.
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(626, 320, 248, 96);
    const path = ctx.createLinearGradient(0, 320, 0, 416);
    path.addColorStop(0, 'rgba(255,158,94,0.55)');
    path.addColorStop(1, 'rgba(255,158,94,0)');
    ctx.fillStyle = path;
    ctx.beginPath();
    ctx.moveTo(720, 320);
    ctx.lineTo(760, 320);
    ctx.lineTo(800, 416);
    ctx.lineTo(680, 416);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,158,94,0.35)';
    ctx.lineWidth = 1;
    for (const y of [340, 362, 386]) {
      ctx.beginPath();
      ctx.moveTo(640, y);
      ctx.lineTo(860, y);
      ctx.stroke();
    }
    // The lighthouse across the bay, and a boat turning for home.
    ctx.fillStyle = '#1a1430';
    ctx.beginPath();
    ctx.moveTo(820, 320);
    ctx.lineTo(820, 210);
    ctx.lineTo(832, 196);
    ctx.lineTo(844, 210);
    ctx.lineTo(844, 320);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.lampLight;
    ctx.fillRect(826, 200, 12, 8);
    ctx.fillStyle = '#1a1430';
    ctx.beginPath();
    ctx.moveTo(660, 360);
    ctx.lineTo(700, 360);
    ctx.lineTo(690, 372);
    ctx.lineTo(668, 372);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.lampLight;
    ctx.fillRect(676, 348, 4, 4);
    // Fireflies drifting outside the glass.
    ctx.fillStyle = 'rgba(255,210,122,0.9)';
    for (const fly of specks.flies) {
      const bob = Math.sin(time * 0.7 + fly.phase) * 4;
      ctx.beginPath();
      ctx.arc(fly.x, fly.y + bob, fly.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Mullions.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(748, 126, 6, 290);
    ctx.fillRect(626, 268, 248, 6);
    // Sill.
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(610, 416, 280, 12);
  }

  function drawFireplace(state, time) {
    // Stone surround and dark mouth.
    ctx.fillStyle = '#6a6258';
    ctx.fillRect(58, 300, 210, 300);
    ctx.fillStyle = '#4a443c';
    ctx.fillRect(66, 308, 194, 292);
    ctx.fillStyle = '#17110c';
    roundRect(ctx, 96, 430, 134, 150, 40);
    ctx.fill();
    // The fire: layered flames that breathe, and rising embers.
    const flicker = 1 + Math.sin(time * 7) * 0.12 + Math.sin(time * 13.7) * 0.06;
    const glow = ctx.createRadialGradient(163, 520, 10, 163, 520, 170);
    glow.addColorStop(0, 'rgba(255,154,60,0.55)');
    glow.addColorStop(1, 'rgba(255,154,60,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 360, 340, 260);
    ctx.fillStyle = PALETTE.fireGlow;
    ctx.beginPath();
    ctx.moveTo(118, 560);
    ctx.quadraticCurveTo(130, 500 * flicker, 150, 520);
    ctx.quadraticCurveTo(163, 470 * flicker, 176, 520);
    ctx.quadraticCurveTo(196, 500 * flicker, 208, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.fireCore;
    ctx.beginPath();
    ctx.moveTo(140, 560);
    ctx.quadraticCurveTo(150, 520 * flicker, 163, 532);
    ctx.quadraticCurveTo(176, 520 * flicker, 186, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,210,122,0.9)';
    for (const ember of specks.embers) {
      const rise = ((time * 22 * ember.speed + ember.phase * 30) % 60);
      ctx.globalAlpha = 1 - rise / 60;
      ctx.beginPath();
      ctx.arc(ember.x, ember.y - rise, ember.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Mantel: a candle and a small portrait of a ship.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(52, 288, 222, 16);
    ctx.fillStyle = '#e8e4da';
    ctx.fillRect(96, 262, 10, 26);
    ctx.fillStyle = PALETTE.fireCore;
    ctx.beginPath();
    ctx.arc(101, 258, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(210, 256, 40, 32);
    ctx.fillStyle = '#c8d8e8';
    ctx.fillRect(214, 260, 32, 24);
    ctx.fillStyle = '#2b3a55';
    ctx.beginPath();
    ctx.moveTo(222, 282);
    ctx.lineTo(238, 282);
    ctx.lineTo(234, 268);
    ctx.lineTo(226, 268);
    ctx.closePath();
    ctx.fill();
  }

  function drawBookshelf(state, time) {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(476, 196, 156, 330);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(484, 204, 140, 314);
    const spineColours = ['#7a2e35', '#2e5a7a', '#5a7a2e', '#8a6a2e', '#6a3a7a', '#3a7a6a'];
    for (let shelf = 0; shelf < 3; shelf += 1) {
      const y = 216 + shelf * 104;
      for (let i = 0; i < 8; i += 1) {
        const bookW = 15;
        const x = 490 + i * 17;
        const h = 78 - ((i * 7 + shelf * 3) % 14);
        ctx.fillStyle = spineColours[(i + shelf) % spineColours.length];
        ctx.fillRect(x, y + 88 - h, bookW, h);
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fillRect(x + 3, y + 88 - h + 6, bookW - 6, 2);
      }
      // The grey logbook stands out on the middle shelf until it is found.
      if (shelf === 1 && !state.flags.logbookFound) {
        ctx.fillStyle = '#8a8578';
        ctx.fillRect(546, y + 22, 16, 66);
        ctx.fillStyle = '#d9a441';
        ctx.fillRect(548, y + 30, 12, 3);
        ctx.fillRect(548, y + 76, 12, 3);
      }
      ctx.fillStyle = PALETTE.wood;
      ctx.fillRect(484, y + 88, 140, 8);
    }
    // A leaning chart tube and a mug on top.
    ctx.fillStyle = '#c8b88a';
    ctx.save();
    ctx.translate(600, 186);
    ctx.rotate(0.5);
    ctx.fillRect(-6, -26, 12, 52);
    ctx.restore();
    ctx.fillStyle = '#3a5a8a';
    ctx.fillRect(500, 176, 18, 20);
  }

  function drawCellarDoor(state, time) {
    const x = 1010;
    const y = 284;
    if (state.flags.cellarOpen) {
      // Open: a dark stairwell going down.
      ctx.fillStyle = '#0e0a08';
      ctx.beginPath();
      ctx.moveTo(x, y + 60);
      ctx.quadraticCurveTo(x + 65, y - 20, x + 130, y + 60);
      ctx.lineTo(x + 130, y + 316);
      ctx.lineTo(x, y + 316);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#241a12';
      for (let i = 0; i < 4; i += 1) {
        ctx.fillRect(x + 14 + i * 6, y + 250 - i * 22, 102 - i * 12, 10);
      }
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(x - 8, y + 50, 10, 266);
      ctx.fillRect(x + 128, y + 50, 10, 266);
      return;
    }
    // Closed: arched planks, iron bands, a brass keyhole.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.moveTo(x, y + 60);
    ctx.quadraticCurveTo(x + 65, y - 20, x + 130, y + 60);
    ctx.lineTo(x + 130, y + 316);
    ctx.lineTo(x, y + 316);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3d2716';
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * 32, y + 8);
      ctx.lineTo(x + i * 32, y + 316);
      ctx.stroke();
    }
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(x + 4, y + 130, 122, 10);
    ctx.fillRect(x + 4, y + 240, 122, 10);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 65, y + 190, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(x + 65, y + 188, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 63, y + 190, 4, 10);
  }

  function drawSignalLamp(state, time) {
    const x = 888;
    const y = 300;
    // Brass stand.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x - 4, y + 130, 8, 170);
    ctx.beginPath();
    ctx.ellipse(x, y + 304, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x - 14, y + 118, 28, 8);
    // The lantern: glass, cap, and — once lit — the light itself.
    if (state.flags.lampLit) {
      const glow = ctx.createRadialGradient(x, y + 60, 8, x, y + 60, 260);
      glow.addColorStop(0, 'rgba(255,207,110,0.75)');
      glow.addColorStop(1, 'rgba(255,207,110,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 260, y - 200, 520, 520);
      ctx.fillStyle = 'rgba(255,220,130,0.5)';
      ctx.beginPath();
      ctx.moveTo(x, y + 60);
      ctx.lineTo(x + 190, y - 60);
      ctx.lineTo(x + 190, y + 180);
      ctx.closePath();
      ctx.fill();
    }
    const glass = ctx.createLinearGradient(x - 26, y, x + 26, y);
    glass.addColorStop(0, state.flags.lampLit ? '#ffe9a8' : '#5a6a7a');
    glass.addColorStop(0.5, state.flags.lampLit ? '#fff3c8' : '#7a8a9a');
    glass.addColorStop(1, state.flags.lampLit ? '#ffe9a8' : '#5a6a7a');
    ctx.fillStyle = glass;
    roundRect(ctx, x - 26, y, 52, 116, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 116);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(x - 30, y);
    ctx.lineTo(x + 30, y);
    ctx.lineTo(x + 16, y - 22);
    ctx.lineTo(x - 16, y - 22);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y - 26, 5, 0, Math.PI * 2);
    ctx.fill();
    if (state.flags.lampLit) {
      ctx.fillStyle = '#fff8dc';
      ctx.beginPath();
      ctx.arc(x, y + 58, 12 + Math.sin(time * 9) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHotspotGlow(state, time) {
    for (const hot of HOTSPOTS) {
      const pulse = 0.45 + Math.sin(time * 2 + hot.x) * 0.18;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = PALETTE.hotGlow;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, hot.x - 6, hot.y - 6, hot.w + 12, hot.h + 12, 14);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = pulse + 0.25;
      ctx.fillStyle = PALETTE.hotGlow;
      ctx.beginPath();
      ctx.arc(hot.x + hot.w / 2, hot.y - 14, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawOilCan(state) {
    if (!state.flags.cellarOpen || state.flags.oilTaken) return;
    const { x, y } = OIL_CAN;
    const glint = 0.6 + Math.sin(state.time * 2) * 0.2;
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, x, y + 8, 52, 34, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x + 44, y + 2, 22, 8);
    ctx.beginPath();
    ctx.moveTo(x + 60, y + 4);
    ctx.lineTo(x + 70, y + 12);
    ctx.lineTo(x + 60, y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 26, y + 6, 10, Math.PI, 0);
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha = glint;
    ctx.fillStyle = '#fff3c8';
    ctx.fillRect(x + 8, y + 14, 6, 20);
    ctx.restore();
  }

  // ---- the people ----

  function drawBram(state, time) {
    const x = 300;
    const y = 600;
    // Armchair.
    ctx.fillStyle = '#5a2e28';
    roundRect(ctx, x - 62, y - 130, 124, 130, 16);
    ctx.fill();
    ctx.fillStyle = '#4a241f';
    roundRect(ctx, x - 62, y - 130, 124, 30, 12);
    ctx.fill();
    // Body: blue coat, arms resting.
    ctx.fillStyle = PALETTE.bramCoat;
    ctx.beginPath();
    ctx.moveTo(x - 40, y);
    ctx.quadraticCurveTo(x - 46, y - 92, x - 18, y - 96);
    ctx.lineTo(x + 18, y - 96);
    ctx.quadraticCurveTo(x + 46, y - 92, x + 40, y);
    ctx.closePath();
    ctx.fill();
    // Head: skin, white beard, flat cap.
    ctx.fillStyle = PALETTE.bramSkin;
    ctx.beginPath();
    ctx.arc(x, y - 118, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.bramBeard;
    ctx.beginPath();
    ctx.moveTo(x - 22, y - 112);
    ctx.quadraticCurveTo(x - 24, y - 78, x, y - 72);
    ctx.quadraticCurveTo(x + 24, y - 78, x + 22, y - 112);
    ctx.quadraticCurveTo(x, y - 100, x - 22, y - 112);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3b3a44';
    ctx.beginPath();
    ctx.arc(x, y - 128, 25, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 26, y - 132, 52, 6);
    // Eyes and a warm look toward Mara.
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(x - 9, y - 120, 2, 0, Math.PI * 2);
    ctx.arc(x + 9, y - 120, 2, 0, Math.PI * 2);
    ctx.fill();
    // Cane leaning on the chair.
    ctx.strokeStyle = PALETTE.woodLight;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 58, y - 8);
    ctx.lineTo(x + 74, y - 120);
    ctx.stroke();
  }

  function drawMara(state, time) {
    const m = state.mara;
    const bob = m.walking ? Math.abs(Math.sin(m.walkPhase)) * 3 : 0;
    const x = m.x;
    const y = FLOOR.y - bob;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(m.facing, 1);
    // Legs, swinging as she walks.
    const swing = m.walking ? Math.sin(m.walkPhase) * 10 : 0;
    ctx.fillStyle = '#2b2b33';
    ctx.fillRect(-12 + swing, -44, 9, 44);
    ctx.fillRect(3 - swing, -44, 9, 44);
    // Coat.
    ctx.fillStyle = PALETTE.maraCoat;
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.quadraticCurveTo(-24, -78, -12, -84);
    ctx.lineTo(12, -84);
    ctx.quadraticCurveTo(24, -78, 20, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-2, -80, 4, 78);
    // Arm, reaching a little forward when she walks.
    ctx.fillStyle = PALETTE.maraCoat;
    ctx.beginPath();
    ctx.arc(16 + (m.walking ? 4 : 0), -58, 7, 0, Math.PI * 2);
    ctx.fill();
    // Head: hair in a bun, skin, and the red scarf.
    ctx.fillStyle = PALETTE.maraSkin;
    ctx.beginPath();
    ctx.arc(0, -102, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.maraHair;
    ctx.beginPath();
    ctx.arc(0, -108, 17, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-4, -122, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.maraScarf;
    ctx.fillRect(-16, -90, 32, 9);
    ctx.beginPath();
    ctx.moveTo(10, -84);
    ctx.lineTo(26, -70 + (m.walking ? Math.sin(m.walkPhase) * 3 : 0));
    ctx.lineTo(18, -66);
    ctx.closePath();
    ctx.fill();
    // Eye, looking where she faces.
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(7, -104, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---- interface ----

  function drawInventory(state) {
    ctx.fillStyle = '#14101e';
    ctx.fillRect(0, 644, FIELD.width, 76);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(0, 644, FIELD.width, 2);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 13px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('INVENTORY', 24, 682);
    ctx.font = `12px ${UI_FONT}`;
    ctx.fillStyle = '#7a6f5d';
    ctx.textAlign = 'right';
    ctx.fillText('Click an item, then a hotspot  •  1 / 2 select  •  H hint', 1256, 682);
    ctx.textAlign = 'left';
    for (let slot = 0; slot < 2; slot += 1) {
      const x = INVENTORY.x + slot * (INVENTORY.slot + INVENTORY.gap);
      const y = INVENTORY.y;
      const item = state.inventory[slot];
      const selected = item && state.selected === item.id;
      ctx.fillStyle = selected ? '#2a2118' : '#1d1826';
      roundRect(ctx, x, y, INVENTORY.slot, INVENTORY.slot, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.hotGlow : '#4a4030';
      ctx.lineWidth = selected ? 3 : 1.5;
      ctx.stroke();
      if (!item) {
        ctx.strokeStyle = '#4a4030';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x + 20, y + 34);
        ctx.lineTo(x + 48, y + 34);
        ctx.stroke();
        ctx.setLineDash([]);
        continue;
      }
      drawItemIcon(item.id, x + 10, y + 8, 48);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `600 11px ${UI_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(item.name, x + INVENTORY.slot / 2, y + INVENTORY.slot - 8);
      ctx.textAlign = 'left';
    }
  }

  /** The small drawn icon for an inventory item. */
  function drawItemIcon(id, x, y, size) {
    const s = size / 48;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (id === 'logbook') {
      ctx.fillStyle = '#8a8578';
      roundRect(ctx, 6, 4, 36, 40, 3);
      ctx.fill();
      ctx.fillStyle = '#6a6558';
      ctx.fillRect(10, 4, 4, 40);
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(20, 12, 16, 3);
      ctx.fillRect(20, 34, 16, 3);
      ctx.fillStyle = '#e8e4da';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('B', 26, 30);
    } else if (id === 'key') {
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(14, 16, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(20, 22);
      ctx.lineTo(40, 40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(34, 34);
      ctx.lineTo(40, 30);
      ctx.moveTo(38, 38);
      ctx.lineTo(44, 34);
      ctx.stroke();
    } else if (id === 'oil') {
      ctx.fillStyle = PALETTE.brass;
      roundRect(ctx, 6, 14, 32, 24, 4);
      ctx.fill();
      ctx.fillStyle = PALETTE.brassDark;
      ctx.fillRect(34, 8, 10, 6);
      ctx.beginPath();
      ctx.moveTo(42, 10);
      ctx.lineTo(48, 16);
      ctx.lineTo(42, 18);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(22, 12, 7, Math.PI, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDialogue(state) {
    if (!state.dialogue) return;
    const { x, y, w, h } = DIALOGUE;
    ctx.fillStyle = 'rgba(16, 14, 26, 0.92)';
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.font = `700 14px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(state.dialogue.speaker.toUpperCase(), x + 20, y + 26);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `19px ${FONT}`;
    const lines = wrapText(ctx, state.dialogue.text, w - 40);
    lines.forEach((line, i) => ctx.fillText(line, x + 20, y + 56 + i * 26));
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${UI_FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▼', x + w - 16, y + h - 12);
    ctx.textAlign = 'left';
  }

  function drawHint(state) {
    if (!state.hint || state.hintLeft <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.hintLeft);
    ctx.fillStyle = 'rgba(16, 14, 26, 0.85)';
    ctx.font = `italic 16px ${FONT}`;
    const w = ctx.measureText(state.hint).width + 36;
    roundRect(ctx, (FIELD.width - w) / 2, 624, w, 26, 13);
    ctx.fill();
    ctx.fillStyle = PALETTE.lampLight;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.hint, FIELD.width / 2, 638);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(10, 8, 18, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `64px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(TITLE, FIELD.width / 2, 300);
    ctx.fillStyle = PALETTE.brass;
    ctx.font = `italic 22px ${FONT}`;
    ctx.fillText(SUBTITLE, FIELD.width / 2, 344);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `17px ${UI_FONT}`;
    ctx.fillText('The lamp is dark. Bram can’t climb. Find the logbook, fetch the oil, light the lamp.', FIELD.width / 2, 400);
    ctx.fillStyle = PALETTE.lampLight;
    ctx.font = `600 20px ${UI_FONT}`;
    ctx.fillText('Click to begin', FIELD.width / 2, 470);
    ctx.textAlign = 'left';
  }

  function drawWin(state) {
    ctx.fillStyle = 'rgba(20, 12, 4, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = 'rgba(16, 14, 26, 0.95)';
    roundRect(ctx, 240, 210, 800, 260, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.lampLight;
    ctx.font = `44px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('The lamp is lit.', FIELD.width / 2, 280);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `21px ${FONT}`;
    const lines = wrapText(ctx, ENDING, 720);
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 330 + i * 30));
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `16px ${UI_FONT}`;
    ctx.fillText('— The End —   Press R to play again', FIELD.width / 2, 440);
    ctx.textAlign = 'left';
  }

  function drawHoverLabel(view) {
    if (!view.hover || !view.mouse) return;
    ctx.font = `600 14px ${UI_FONT}`;
    const label = view.hover;
    const w = ctx.measureText(label).width + 20;
    const x = Math.min(Math.max(view.mouse.x + 14, 8), FIELD.width - w - 8);
    const y = Math.max(view.mouse.y - 30, 8);
    ctx.fillStyle = 'rgba(16, 14, 26, 0.92)';
    roundRect(ctx, x, y, w, 26, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 10, y + 14);
  }

  /** Paint one frame. `view` is { screen, time, mouse, hover }. */
  function draw(state, view) {
    ctx.setTransform(scale.x, 0, 0, scale.y, 0, 0);
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawRoom(state, view.time);
    drawWindow(state, view.time);
    drawFireplace(state, view.time);
    drawBookshelf(state, view.time);
    drawCellarDoor(state, view.time);
    drawSignalLamp(state, view.time);
    drawHotspotGlow(state, view.time);
    drawOilCan(state);
    drawBram(state, view.time);
    drawMara(state, view.time);
    drawInventory(state);
    drawHint(state);
    drawDialogue(state);
    if (view.screen === 'title') drawTitle(state);
    if (view.screen === 'win') drawWin(state);
    drawHoverLabel(view);
  }

  return { draw, fit, drawItemIcon };
}
