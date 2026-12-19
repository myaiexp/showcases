// The layout maths: where the floors, heads, charts and panel go for a given size (pure)
import type { Mode } from './queue.ts';
import type { Rect } from './view-floor.ts';

export interface Frame {
  wide: boolean;
  short: boolean;
  floors: Record<Mode, Rect>;
  heads: Record<Mode, Rect>;
  charts: Record<Mode, Rect> | null;
  panel: Rect | null;
  title: Rect | null;
  caption: Rect | null;
}

const clamp = (lo: number, x: number, hi: number): number => Math.max(lo, Math.min(hi, x));
const rect = (x: number, y: number, w: number, h: number): Rect => ({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });

/** Two shop columns side by side, each: head, floor and (full view) charts. */
function columns(x: number, y: number, w: number, gap: number, head: number, floor: number, chart: number) {
  const cw = (w - gap) / 2;
  const at = (k: number): number => x + k * (cw + gap);
  const make = (k: number) => ({
    head: rect(at(k), y, cw, head),
    floor: rect(at(k), y + head + 4, cw, floor),
    chart: rect(at(k), y + head + 4 + floor + 10, cw, chart),
  });
  return [make(0), make(1)] as const;
}

export function computeFrame(W: number, H: number, card: boolean): Frame {
  if (card) {
    const wide = W >= 440;
    const pad = wide ? 14 : 10;
    const caption = wide ? 26 : 32;
    if (wide) {
      const top = 28;
      const floor = H - pad * 2 - top - 30 - caption - 6;
      const [a, b] = columns(pad, pad + top, W - pad * 2, 12, 26, floor, 0);
      return {
        wide, short: false, floors: { snake: a.floor, lines: b.floor }, heads: { snake: a.head, lines: b.head },
        charts: null, panel: null, title: rect(pad, pad, W - pad * 2, 24), caption: rect(pad, H - pad - caption + 4, W - pad * 2, caption),
      };
    }
    const head = 22;
    const floor = Math.floor((H - pad * 2 - caption - 2 * (head + 4) - 12) / 2);
    const w = W - pad * 2;
    const snake = { head: rect(pad, pad, w, head), floor: rect(pad, pad + head + 4, w, floor) };
    const y2 = pad + head + 4 + floor + 8;
    const lines = { head: rect(pad, y2, w, head), floor: rect(pad, y2 + head + 4, w, floor) };
    return {
      wide, short: true, floors: { snake: snake.floor, lines: lines.floor }, heads: { snake: snake.head, lines: lines.head },
      charts: null, panel: null, title: null, caption: rect(pad, H - pad - caption + 4, w, caption),
    };
  }
  if (W >= 720) {
    const pad = 14;
    const panelW = clamp(250, Math.round(W * 0.27), 320);
    const free = H - pad * 2;
    const head = 40;
    // The floor takes what the charts can spare (never more than 340, so the queue fills it); both fit the box.
    const avail = free - head - 18;
    const floor = clamp(90, avail - 190, 340);
    const chart = Math.max(40, avail - floor);
    const [a, b] = columns(pad, pad, W - panelW - pad * 3, 14, head, floor, chart);
    return {
      wide: true, short: H < 520, floors: { snake: a.floor, lines: b.floor }, heads: { snake: a.head, lines: b.head },
      charts: { snake: a.chart, lines: b.chart }, panel: rect(W - panelW - pad, pad, panelW, free), title: null, caption: null,
    };
  }
  // Stacked: floors one above the other, a chart row, then the panel (which scrolls if it must).
  const pad = 10;
  const head = 28;
  const chart = H < 520 ? 100 : 140;
  const topH = Math.round(H * 0.7);
  const floor = Math.max(78, Math.floor((topH - pad - 2 * (head + 4) - chart - 18) / 2));
  const w = W - pad * 2;
  const snakeY = pad;
  const linesY = snakeY + head + 4 + floor + 6;
  const chartY = linesY + head + 4 + floor + 8;
  const cw = (w - 10) / 2;
  const bottom = chartY + chart + 6;
  return {
    wide: false, short: H < 520,
    floors: { snake: rect(pad, snakeY + head + 4, w, floor), lines: rect(pad, linesY + head + 4, w, floor) },
    heads: { snake: rect(pad, snakeY, w, head), lines: rect(pad, linesY, w, head) },
    charts: { snake: rect(pad, chartY, cw, chart), lines: rect(pad + cw + 10, chartY, cw, chart) },
    panel: rect(0, bottom, W, Math.max(0, H - bottom)), title: null, caption: null,
  };
}
