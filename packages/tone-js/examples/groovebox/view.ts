// Groovebox canvas: a backlit spectrum strip behind the grid and a glow on each row when it hits
import type { Fit } from '../../shared/canvas.ts';
import { TRACKS } from './data.ts';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface View {
  /** The strip's area and each track row's rectangle, in the canvas's CSS pixels. */
  geometry(area: Rect, rows: Rect[]): void;
  /** A track just hit. */
  flash(track: number): void;
  /** Clears the flashes (a card loop restarting). */
  reset(): void;
  /** `bands` are 0..1 values (null before any sound); `now` is seconds, `dt` the frame time. */
  draw(now: number, dt: number, bands: Float32Array | null): void;
}

const N = 32;

export function createView(fit: Fit): View {
  let area: Rect = { x: 0, y: 0, w: 0, h: 0 };
  let rows: Rect[] = [];
  const glow = new Float32Array(TRACKS.length);
  const shown = new Float32Array(N);

  return {
    geometry(a, r) {
      area = a;
      rows = r;
    },
    flash(track) {
      glow[track] = 1;
    },
    reset() {
      glow.fill(0);
    },
    draw(now, dt, bands) {
      const { ctx, w, h } = fit;
      ctx.clearRect(0, 0, w, h);
      if (area.w <= 0) return;

      // Idle breathing keeps the strip alive until there is sound to show.
      let peak = 0;
      if (bands) for (let i = 0; i < N; i++) peak = Math.max(peak, bands[i]!);
      const idle = peak < 0.04;

      const bw = area.w / N;
      for (let i = 0; i < N; i++) {
        const target = idle
          ? 0.1 + 0.07 * Math.sin(now * 0.9 + i * 0.55) + 0.05 * Math.sin(now * 1.7 - i * 0.3)
          : bands![i]!;
        // Quick to rise, slow to fall.
        shown[i] = target > shown[i]! ? shown[i]! + (target - shown[i]!) * Math.min(1, dt * 28) : shown[i]! + (target - shown[i]!) * Math.min(1, dt * 7);
      }
      const grad = ctx.createLinearGradient(0, area.y + area.h, 0, area.y);
      grad.addColorStop(0, 'rgba(154,134,255,0.34)');
      grad.addColorStop(1, 'rgba(70,211,196,0.05)');
      ctx.fillStyle = grad;
      for (let i = 0; i < N; i++) {
        const bh = Math.max(2, shown[i]! * area.h * 0.95);
        ctx.fillRect(area.x + i * bw + 1, area.y + area.h - bh, Math.max(1, bw - 2), bh);
      }

      // Row glows: a hit lights its row from the left, then fades.
      for (let t = 0; t < rows.length; t++) {
        const r = rows[t]!;
        const breath = idle ? 0.05 * (1 + Math.sin(now * 0.8 + t * 1.1)) : 0;
        const a = glow[t]! * 0.34 + breath;
        glow[t] = Math.max(0, glow[t]! - dt * 4.5);
        if (a <= 0.004) continue;
        const g = ctx.createLinearGradient(r.x, 0, r.x + r.w, 0);
        const c = TRACKS[t]!.color;
        g.addColorStop(0, c + hex(a));
        g.addColorStop(1, c + '00');
        ctx.fillStyle = g;
        ctx.fillRect(r.x, r.y, r.w, r.h);
      }
    },
  };
}

/** A 0..1 alpha as two hex digits. */
function hex(a: number): string {
  return Math.round(Math.max(0, Math.min(1, a)) * 255)
    .toString(16)
    .padStart(2, '0');
}
