// Life Score view: the grid as glowing cells that bloom and fade, the playhead lighting what sounds
import type { Fit } from '../../shared/canvas.ts';
import { rowHue } from './data.ts';
import { cellAt, COLS, createBoard, ROWS, type Board } from './life.ts';
import type { Frame } from './play.ts';

export interface Geometry {
  x0: number;
  y0: number;
  cell: number;
}

const PAD = 8;
const MAX_CELL = 64;
/** Milliseconds a hand edit shields its cell from an older frame still on its way. */
const SHIELD_MS = 350;

export function createView(fit: Fit) {
  const n = COLS * ROWS;
  let shown: Board = createBoard();
  /** Bloom level per cell, easing toward alive/dead. */
  const bloom = new Float32Array(n);
  /** Set to 1 (or more) when a cell is born, decays over about a second. */
  const birth = new Float32Array(n);
  /** Set to 1 when the playhead sounds a live cell. */
  const flash = new Float32Array(n);
  const colGlow = new Float32Array(COLS);
  const shield = new Map<number, { v: number; until: number }>();
  let playCol = -1;
  let lastFrameMs = -1e9;
  let lastSpark: Frame['spark'] = null;
  let sparkMs = -1e9;
  let wrap = true;
  const geo: Geometry = { x0: 0, y0: 0, cell: 20 };

  const layout = (): void => {
    const cell = Math.min(MAX_CELL, (fit.w - 2 * PAD) / COLS, (fit.h - 2 * PAD) / ROWS);
    geo.cell = Math.max(4, cell);
    geo.x0 = (fit.w - geo.cell * COLS) / 2;
    geo.y0 = (fit.h - geo.cell * ROWS) / 2;
  };
  layout();
  fit.onResize(layout);

  const api = {
    geometry: geo,
    /** The cell index under a CSS-pixel point, or -1 outside the grid. */
    cellAt(px: number, py: number): number {
      const c = Math.floor((px - geo.x0) / geo.cell);
      const r = Math.floor((py - geo.y0) / geo.cell);
      return c < 0 || c >= COLS || r < 0 || r >= ROWS ? -1 : cellAt(r, c);
    },
    setWrap(w: boolean): void {
      wrap = w;
    },
    /** A column was heard: take its board, flash what sounds, bloom the births. */
    step(f: Frame, nowMs: number): void {
      lastFrameMs = nowMs;
      shown = f.board.slice();
      for (const [i, s] of shield) {
        if (s.until < nowMs) shield.delete(i);
        else shown[i] = s.v;
      }
      if (f.col === 0 || playCol < 0) {
        for (let i = 0; i < n; i++) if (f.born[i] === 1) birth[i] = 1;
      }
      if (f.spark && f.spark !== lastSpark) {
        lastSpark = f.spark;
        sparkMs = nowMs;
        for (let i = 0; i < n; i++) if (f.born[i] === 1) birth[i] = 1.8;
      }
      playCol = f.col;
      colGlow[f.col] = 1;
      for (let r = 0; r < ROWS; r++) if (shown[cellAt(r, f.col)] === 1) flash[cellAt(r, f.col)] = 1;
    },
    /** A hand edit, drawn at once. */
    edit(i: number, v: number, nowMs: number): void {
      shown[i] = v;
      shield.set(i, { v, until: nowMs + SHIELD_MS });
      if (v === 1) flash[i] = 1;
    },
    /** Replaces the whole picture (a stamp, random, clear, a card loop). */
    reset(board: Board): void {
      shown = board.slice();
      shield.clear();
      bloom.fill(0);
      birth.fill(0);
      flash.fill(0);
      colGlow.fill(0);
      playCol = -1;
      lastFrameMs = -1e9;
    },
    /** A generation or stamp made by hand: show it, blooming the new cells, keeping the rest of the picture. */
    load(board: Board, born: Board): void {
      shown = board.slice();
      shield.clear();
      for (let i = 0; i < n; i++) if (born[i] === 1) birth[i] = 1;
    },
    /** Stopped: forget the playhead. */
    stopped(): void {
      playCol = -1;
      lastFrameMs = -1e9;
    },
    /** A spark was seeded by hand-stepping: its cells bloom brighter. */
    setSpark(nowMs: number): void {
      sparkMs = nowMs;
      for (let i = 0; i < n; i++) if (birth[i]! > 0.5) birth[i] = 1.8;
    },
    /** Milliseconds since the last spark, for the UI's quiet note. */
    sinceSpark: (nowMs: number): number => nowMs - sparkMs,
    draw(nowMs: number, dt: number, level: number): void {
      const { ctx, w, h } = fit;
      const t = nowMs / 1000;
      const k = Math.min(1, dt * 14);
      const fade = Math.exp(-dt * 4.2);
      const { x0, y0, cell } = geo;
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
      bg.addColorStop(0, `hsl(250 40% ${11 + level * 18}%)`);
      bg.addColorStop(1, 'hsl(255 45% 5%)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Playhead: the heard column, or a faint cosmetic sweep while nothing plays.
      const heard = nowMs - lastFrameMs < 600;
      for (let c = 0; c < COLS; c++) colGlow[c] = colGlow[c]! * fade;
      const idleCol = heard ? -1 : Math.floor(t * 2.5) % COLS;
      for (let c = 0; c < COLS; c++) {
        const g = c === idleCol ? 0.18 : colGlow[c]!;
        if (g < 0.01) continue;
        ctx.fillStyle = `rgba(190, 200, 255, ${g * 0.16})`;
        ctx.fillRect(x0 + c * cell, y0 - 3, cell, cell * ROWS + 6);
      }
      // Edge of the board: a closed board gets a hard frame, a wrapped one a soft dashed one.
      ctx.lineWidth = 1;
      ctx.strokeStyle = wrap ? 'rgba(150, 140, 255, 0.28)' : 'rgba(255, 190, 120, 0.55)';
      ctx.setLineDash(wrap ? [3, 5] : []);
      ctx.strokeRect(x0 - 3.5, y0 - 3.5, cell * COLS + 7, cell * ROWS + 7);
      ctx.setLineDash([]);

      const size = cell * 0.86;
      for (let r = 0; r < ROWS; r++) {
        const hue = rowHue(r);
        for (let c = 0; c < COLS; c++) {
          const i = cellAt(r, c);
          const alive = shown[i] === 1;
          bloom[i] = bloom[i]! + ((alive ? 1 : 0) - bloom[i]!) * (alive ? k : k * 0.45);
          birth[i] = birth[i]! * Math.exp(-dt * 1.6);
          flash[i] = flash[i]! * Math.exp(-dt * 5);
          const cx = x0 + (c + 0.5) * cell;
          const cy = y0 + (r + 0.5) * cell;
          const b = bloom[i]!;
          if (b < 0.02) {
            // A dead cell is a faint dot that twinkles slowly.
            const tw = 0.5 + 0.5 * Math.sin(t * 0.9 + i * 1.7);
            ctx.fillStyle = `hsla(${hue}, 40%, 70%, ${0.07 + tw * 0.06})`;
            ctx.beginPath();
            ctx.arc(cx, cy, Math.max(1, cell * 0.05), 0, Math.PI * 2);
            ctx.fill();
            continue;
          }
          const f = flash[i]!;
          const bt = Math.min(1.8, birth[i]!);
          const s = size * (0.35 + 0.65 * b) * (1 + f * 0.16 + bt * 0.1);
          const breathe = 0.04 * Math.sin(t * 1.3 + i);
          const light = 46 + f * 26 + bt * 12 + breathe * 40;
          if (f > 0.05 || bt > 0.05) {
            ctx.fillStyle = `hsla(${hue}, 95%, 65%, ${Math.min(0.5, (f * 0.45 + bt * 0.3) * b)})`;
            ctx.beginPath();
            ctx.arc(cx, cy, cell * (0.55 + f * 0.35 + bt * 0.2), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = `hsla(${hue + bt * 18}, ${72 + f * 20}%, ${light}%, ${0.25 + 0.75 * b})`;
          ctx.beginPath();
          ctx.roundRect(cx - s / 2, cy - s / 2, s, s, s * 0.3);
          ctx.fill();
        }
      }
    },
  };
  return api;
}

export type View = ReturnType<typeof createView>;
