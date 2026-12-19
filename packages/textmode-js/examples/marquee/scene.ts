// The sign box on the base layer: night wall, dark red panel, gold trim, dividers and bulb sockets
import type { Textmodifier } from 'textmode.js';
import type { SignLayout } from './layout.ts';

export const GOLD: [number, number, number] = [226, 176, 72];
const GOLD_DIM: [number, number, number] = [150, 108, 46];

/** The panel's cell colour on a row: deep red, a little lighter toward the middle, plus a glow. */
export function panelColor(L: SignLayout, y: number, glow: number): [number, number, number] {
  const mid = (L.y0 + L.y1) / 2;
  const d = Math.abs(y - mid) / Math.max(1, (L.y1 - L.y0) / 2);
  const k = 1 - d * d * 0.55;
  return [Math.round(54 * k + 90 * glow), Math.round(9 * k + 22 * glow), Math.round(17 * k + 14 * glow)];
}

/** Draws one glyph in one cell, given in cell indices. */
function put(t: Textmodifier, L: SignLayout, x: number, y: number, ch: string, fg: [number, number, number], bg: [number, number, number]): void {
  t.push();
  t.translate(gx(L, x), gy(L, y));
  t.char(ch);
  t.charColor(fg[0], fg[1], fg[2]);
  t.cellColor(bg[0], bg[1], bg[2]);
  t.point();
  t.pop();
}

/** Grid coordinates of a cell index (the grid's centre is (0, 0)). */
export const gx = (L: SignLayout, i: number): number => i - Math.floor(L.cols / 2);
export const gy = (L: SignLayout, j: number): number => j - Math.floor(L.rows / 2);

/** A one-row bar of cells from index `i0` to `i1` on row `j`, in the cell colour already set. */
function bar(t: Textmodifier, L: SignLayout, i0: number, i1: number, j: number): void {
  t.push();
  t.translate(gx(L, (i0 + i1) / 2), gy(L, j));
  t.rect(i1 - i0 + 1, 1);
  t.pop();
}

/** Night wall behind the sign (a warm wash under it that follows the bulbs' glow) and the panel. */
export function drawBackdrop(t: Textmodifier, L: SignLayout, glow: number): void {
  t.background(7, 6, 14);
  t.char(' ');
  for (let y = 0; y < L.rows; y++) {
    const dy = Math.abs(y - (L.y0 + L.y1) / 2) / Math.max(1, L.rows / 2);
    const w = Math.max(0, 1 - dy) * (10 + 20 * glow);
    t.cellColor(Math.round(8 + w), Math.round(7 + w * 0.5), Math.round(15 + w * 0.2));
    bar(t, L, 0, L.cols - 1, y);
  }
  for (let y = L.y0; y <= L.y1; y++) {
    const c = panelColor(L, y, glow);
    t.cellColor(c[0], c[1], c[2]);
    bar(t, L, L.x0, L.x1, y);
  }
}

/** The solid gold outer trim, the thin inner trim and the dividers under the head line and over the foot line. */
export function drawTrim(t: Textmodifier, L: SignLayout, glow: number): void {
  const edge = (x: number, y: number, ch: string, c: [number, number, number]): void => put(t, L, x, y, ch, c, panelColor(L, y, glow));
  // The default font's box-drawing glyphs are its own artwork (traps.md), so the heavy trim is cell colour.
  t.char(' ');
  t.cellColor(212, 160, 58);
  bar(t, L, L.x0, L.x1, L.y0);
  bar(t, L, L.x0, L.x1, L.y1);
  for (let y = L.y0 + 1; y < L.y1; y++) {
    bar(t, L, L.x0, L.x0, y);
    bar(t, L, L.x1, L.x1, y);
  }
  if (L.innerTrim) {
    const a = L.x0 + 4;
    const b = L.x1 - 4;
    const c = L.y0 + 4;
    const d = L.y1 - 4;
    for (let x = a; x <= b; x++) {
      const corner = x === a || x === b;
      edge(x, c, corner ? '+' : '-', GOLD_DIM);
      edge(x, d, corner ? '+' : '-', GOLD_DIM);
    }
    for (let y = c + 1; y < d; y++) {
      edge(a, y, '|', GOLD_DIM);
      edge(b, y, '|', GOLD_DIM);
    }
  }
  const mid = Math.floor((L.cx0 + L.cx1) / 2);
  for (const y of [L.headRow + 1, L.footRow - 1]) {
    for (let x = L.cx0; x <= L.cx1; x++) edge(x, y, x === mid ? '♦' : Math.abs(x - mid) === 2 ? ' ' : '-', GOLD_DIM);
  }
}

/** An unlit bulb socket in a cell. */
export function drawSocket(t: Textmodifier, L: SignLayout, x: number, y: number, dead: boolean, glow: number): void {
  put(t, L, x, y, 'o', dead ? [30, 14, 18] : [118, 74, 52], panelColor(L, y, glow));
}
