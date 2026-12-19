// Layout maths: boxes for each part from the mount size

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Mode = 'wide' | 'stacked' | 'cardWide' | 'cardNarrow';

export interface Layout {
  mode: Mode;
  /** Content size: at least the mount size, taller when a phone needs to scroll. */
  width: number;
  height: number;
  head: Box;
  says: Box;
  method: Box;
  plan: Box;
  /** Section title row above the bar (full view only). */
  barTitle: Box;
  bar: Box;
  chamber: Box;
  diverge: Box | null;
  tiles: Box;
}

const box = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h });

/** Wide: headline and sentence left, controls right, the vote across, chamber left, bars right. */
function wide(w: number, h: number): Layout {
  const pad = 24;
  const free = w - 3 * pad;
  const colR = Math.max(300, Math.round(free * 0.42));
  const colL = free - colR;
  const xR = 2 * pad + colL;
  const saysH = colL < 480 ? 128 : 100;
  const barY = pad + 44 + saysH + 8;
  const bodyY = barY + 92;
  const height = Math.max(h, bodyY + 340 + pad);
  const bodyH = height - bodyY - pad;
  const tileH = 84;
  return {
    mode: 'wide',
    width: w,
    height,
    head: box(pad, pad, colL, 34),
    says: box(pad, pad + 44, colL, saysH),
    method: box(xR, pad, colR, 36),
    plan: box(xR, pad + 46, colR, 36),
    barTitle: box(pad, barY, w - 2 * pad, 36),
    bar: box(pad, barY + 38, w - 2 * pad, 34),
    chamber: box(pad, bodyY, colL, bodyH - tileH - 12),
    diverge: box(xR, bodyY, colR, bodyH),
    tiles: box(pad, bodyY + bodyH - tileH, colL, tileH),
  };
}

/** Stacked (phones): everything in one column, scrolling when the box is too short. */
function stacked(w: number, h: number): Layout {
  const pad = w < 420 ? 12 : 18;
  const inner = w - 2 * pad;
  let y = pad;
  const take = (hh: number, gap = 8): Box => {
    const b = box(pad, y, inner, hh);
    y += hh + gap;
    return b;
  };
  const head = take(26, 6);
  const method = take(36, 4);
  const plan = take(36, 8);
  const barTitle = take(36, 0);
  const bar = take(30, 10);
  const chamber = take(Math.round(inner * 0.5) + 14, 6);
  const says = take(inner < 330 ? 136 : 120, 10);
  const diverge = take(24 + 7 * 16, 10);
  const tiles = take(74, 0);
  return { mode: 'stacked', width: w, height: Math.max(h, y + pad), head, says, method, plan, barTitle, bar, chamber, diverge, tiles };
}

/** Cards: a title row, the vote, then the chamber with its district tiles (and the bars when wide). */
function card(w: number, h: number): Layout {
  const pad = 14;
  const head = box(pad, 10, w - 2 * pad, 22);
  const bar = box(pad, 40, w - 2 * pad, 26);
  const none = box(0, 0, 0, 0);
  const y1 = 78;
  const bodyH = h - y1 - 12;
  if (w >= 480) {
    const colL = Math.round((w - 3 * pad) * 0.6);
    const tileH = 30;
    return {
      mode: 'cardWide', width: w, height: h, head, says: none, method: none, plan: none, barTitle: none, bar,
      chamber: box(pad, y1, colL, bodyH - tileH - 6),
      diverge: box(2 * pad + colL, y1, w - 3 * pad - colL, bodyH),
      tiles: box(pad, y1 + bodyH - tileH, colL, tileH),
    };
  }
  const tileH = 44;
  return {
    mode: 'cardNarrow', width: w, height: h, head, says: none, method: none, plan: none, barTitle: none, bar,
    chamber: box(pad, y1, w - 2 * pad, bodyH - tileH - 6),
    diverge: null,
    tiles: box(pad, y1 + bodyH - tileH, w - 2 * pad, tileH),
  };
}

export function computeLayout(w: number, h: number, preview: boolean): Layout {
  if (preview) return card(w, h);
  return w >= 720 ? wide(w, h) : stacked(w, h);
}

/** Radius in px of a half disc of unit-radius dots (`dot` as a fraction of the radius) fitted into `b`. */
export function chamberRadius(b: Box, dot: number): number {
  return Math.max(10, Math.min(b.w / (2 * (1 + dot)), b.h / (1 + 2 * dot)));
}
