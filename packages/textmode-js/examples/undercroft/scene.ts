// The base layer: torch-lit dungeon cells around the hero, lit by the library's ambient and point lights
import type { Textmodifier } from 'textmode.js';
import { BRAZIER, DOOR, FLOOR, STAIR, WALL, idx, inside, tileAt } from './dungeon.ts';
import type { Game, GameEvent } from './game.ts';

type RGB = readonly [number, number, number];
interface Style {
  glyph: string;
  fg: RGB;
  bg: RGB;
}
/** A transient mark on a cell: a blow landing, a coin taken, a monster falling. */
export interface Flash {
  x: number;
  y: number;
  glyph: string;
  fg: RGB;
  bg: RGB;
  born: number;
  life: number;
}

const MAX_FLASHES = 16;
const MON: Record<string, { fg: RGB; bg: RGB }> = {
  r: { fg: [214, 170, 120], bg: [44, 30, 22] },
  g: { fg: [150, 240, 150], bg: [18, 46, 28] },
  s: { fg: [120, 214, 255], bg: [14, 38, 56] },
};
const hash = (x: number, y: number): number => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** The look of a seen tile: warm and bright while in sight, cold and faint once only remembered. */
function tileStyle(tile: number, x: number, y: number, lit: boolean): Style {
  const r = hash(x, y);
  switch (tile) {
    case WALL:
      return lit
        ? { glyph: r < 0.8 ? '#' : '%', fg: [176, 150, 130], bg: [58, 44, 40] }
        : { glyph: '#', fg: [86, 100, 150], bg: [20, 24, 40] };
    case DOOR:
      return lit ? { glyph: '+', fg: [232, 150, 70], bg: [60, 34, 18] } : { glyph: '+', fg: [110, 100, 130], bg: [18, 20, 34] };
    case STAIR:
      return lit ? { glyph: '>', fg: [255, 232, 140], bg: [64, 50, 20] } : { glyph: '>', fg: [130, 130, 150], bg: [18, 20, 34] };
    case BRAZIER:
      return { glyph: '☼', fg: [255, 160, 60], bg: [72, 28, 10] };
    default:
      return lit
        ? { glyph: r < 0.78 ? '.' : ',', fg: [150, 126, 104], bg: [38, 30, 28] }
        : { glyph: '.', fg: [72, 84, 128], bg: [12, 14, 26] };
  }
}

/** Turns the game's one-shot events into short-lived flashes (bounded: the oldest are dropped). */
export function addFlashes(flashes: Flash[], events: GameEvent[], now: number): void {
  for (const e of events) {
    if (e.type === 'hit') {
      flashes.push({ x: e.x, y: e.y, glyph: '*', fg: [255, 255, 255], bg: e.hurt ? [150, 20, 30] : [120, 100, 40], born: now, life: 220 });
    } else if (e.type === 'slay') {
      flashes.push({ x: e.x, y: e.y, glyph: 'x', fg: [255, 210, 160], bg: [90, 30, 20], born: now, life: 420 });
    } else if (e.type === 'gold') {
      flashes.push({ x: e.x, y: e.y - 1, glyph: '$', fg: [255, 220, 90], bg: [0, 0, 0], born: now, life: 480 });
    }
  }
  if (flashes.length > MAX_FLASHES) flashes.splice(0, flashes.length - MAX_FLASHES);
}

/**
 * Draws one frame of the world with the hero at the grid's centre. `dim` (0..1) is how much of the
 * torch is left: it gutters out when the hero dies.
 */
export function drawWorld(t: Textmodifier, g: Game, flashes: Flash[], now: number, dim: number): void {
  const { cols, rows } = t.grid!;
  const f = g.floor;
  t.background(4, 5, 9);
  // Lighting is frame-scoped per layer, so it is set here, in the base layer's own draw callback.
  // Everything is in view coordinates, the hero at (0, 0); lights hover above the plane so they shade flat cells.
  const flick = (0.78 + 0.22 * t.noise(t.secs * 2.4, 3.1) + 0.08 * (t.noise(t.secs * 9, 8.2) - 0.5)) * dim;
  t.ambientLight(40, 48, 88);
  t.lightFalloff(1, 0.05, 0.02);
  t.pointLight(255 * flick, 170 * flick, 92 * flick, 0, 0, 3);
  const near = f.braziers
    .filter((b) => g.vis[idx(f, b.x, b.y)])
    .map((b) => ({ b, d: (b.x - g.x) ** 2 + (b.y - g.y) ** 2 }))
    .sort((a, c) => a.d - c.d)
    .slice(0, 4);
  for (const { b } of near) {
    const s = 0.8 + 0.2 * t.noise(t.secs * 3 + b.x, b.y + 40);
    t.pointLight(255 * s, 120 * s, 40 * s, b.x - g.x, b.y - g.y, 3);
  }

  // The view follows the hero: the whole floor is translated so the hero's cell sits at the centre.
  const x0 = -((cols - 1) >> 1);
  const y0 = -(rows >> 1);
  const cell = (mx: number, my: number, glyph: string, fg: RGB, bg: RGB): void => {
    t.push();
    t.translate(mx, my);
    t.char(glyph);
    t.charColor(fg[0], fg[1], fg[2]);
    t.cellColor(bg[0], bg[1], bg[2]);
    t.point();
    t.pop();
  };
  t.push();
  t.translate(-g.x, -g.y);
  for (let y = g.y + y0; y < g.y + y0 + rows; y++) {
    for (let x = g.x + x0; x < g.x + x0 + cols; x++) {
      if (!inside(f, x, y)) continue;
      const i = idx(f, x, y);
      if (!g.seen[i]) continue;
      const lit = g.vis[i] === 1;
      const tile = tileAt(f, x, y);
      const s = tileStyle(tile, x, y, lit);
      if (tile === BRAZIER) s.fg = [255, 130 + 110 * t.noise(t.secs * 5 + x, y), 40];
      const gold = g.goldAt.get(i);
      if (gold !== undefined && tile === FLOOR) {
        const glint = 0.7 + 0.3 * Math.sin(t.secs * 4 + x * 1.7 + y);
        cell(x, y, '$', lit ? [255 * glint, 208 * glint, 64] : [120, 104, 50], s.bg);
        continue;
      }
      cell(x, y, s.glyph, s.fg, s.bg);
    }
  }
  for (const m of g.monsters) {
    if (!g.vis[idx(f, m.x, m.y)]) continue;
    const c = MON[m.kind]!;
    cell(m.x, m.y, m.kind, c.fg, m.alert > 0 ? [Math.min(255, c.bg[0] + 40), c.bg[1], c.bg[2]] : c.bg);
  }
  if (!g.dead || dim > 0.05) cell(g.x, g.y, '☺', [255, 246, 222], [58, 46, 36]);
  else cell(g.x, g.y, 'x', [160, 60, 60], [30, 12, 14]);
  for (let i = flashes.length - 1; i >= 0; i--) {
    const fl = flashes[i]!;
    const age = (now - fl.born) / fl.life;
    if (age >= 1) {
      flashes.splice(i, 1);
      continue;
    }
    if (g.vis[idx(f, fl.x, fl.y)] || (fl.x === g.x && fl.y === g.y)) cell(fl.x, fl.y, fl.glyph, fl.fg, fl.bg);
  }
  t.pop();
}
