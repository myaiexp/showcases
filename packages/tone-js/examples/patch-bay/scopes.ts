// The per-module scopes: a triggered waveform for audio, a rolling trace for LFO and envelope
import { MODULES, type ModuleId } from './modules.ts';

const HISTORY = 72;

interface Scope {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  color: string;
  slow: boolean;
  trace: Float32Array;
  head: number;
  w: number;
  h: number;
}

export interface Scopes {
  /** Redraws one scope from `data` (null draws the quiet idle line); returns the peak level 0..1. */
  draw(id: ModuleId, data: Float32Array | null, t: number): number;
  /** Re-reads every canvas's CSS size; call after the layout changes. */
  resize(dpr: number): void;
  clear(): void;
}

export function createScopes(canvases: ReadonlyMap<ModuleId, HTMLCanvasElement>): Scopes {
  const all = new Map<ModuleId, Scope>();
  for (const m of MODULES) {
    const canvas = canvases.get(m.id)!;
    all.set(m.id, { canvas, ctx: canvas.getContext('2d')!, color: m.color, slow: m.slow, trace: new Float32Array(HISTORY), head: 0, w: 0, h: 0 });
  }

  /** The first rising zero crossing in the first half, so a steady tone holds still. */
  const trigger = (d: Float32Array): number => {
    const end = d.length >> 1;
    for (let i = 1; i < end; i++) if (d[i - 1]! < 0 && d[i]! >= 0) return i;
    return 0;
  };

  return {
    resize(dpr) {
      for (const s of all.values()) {
        const w = s.canvas.clientWidth;
        const h = s.canvas.clientHeight;
        if (w === 0 || h === 0) continue;
        s.w = w;
        s.h = h;
        s.canvas.width = Math.round(w * dpr);
        s.canvas.height = Math.round(h * dpr);
        s.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    },
    clear() {
      for (const s of all.values()) s.trace.fill(0);
    },
    draw(id, data, t) {
      const s = all.get(id)!;
      if (s.w === 0) return 0;
      const { ctx, w, h } = s;
      const mid = h / 2;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(w, mid);
      ctx.stroke();

      let peak = 0;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 1.6;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 4;
      ctx.beginPath();
      if (s.slow) {
        if (data) {
          s.trace[s.head] = data[data.length - 1]!;
          s.head = (s.head + 1) % HISTORY;
        }
        for (let i = 0; i < HISTORY; i++) {
          const v = s.trace[(s.head + i) % HISTORY]!;
          peak = Math.max(peak, Math.abs(v));
          const x = (i / (HISTORY - 1)) * w;
          const y = mid - v * (mid - 3);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      } else {
        const n = data ? Math.min(data.length >> 1, 256) : 0;
        const from = data ? trigger(data) : 0;
        const cols = Math.min(w, 120);
        for (let i = 0; i <= cols; i++) {
          const x = (i / cols) * w;
          let v = 0;
          if (data) {
            v = data[from + Math.min(n - 1, Math.floor((i / cols) * n))] ?? 0;
            peak = Math.max(peak, Math.abs(v));
          } else {
            v = Math.sin(t * 1.4 + i * 0.35 + id.length) * 0.03;
          }
          const y = mid - Math.max(-1, Math.min(1, v * 1.8)) * (mid - 3);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      return Math.min(1, peak);
    },
  };
}
