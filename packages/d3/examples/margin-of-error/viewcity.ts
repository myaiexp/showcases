// The city: 10,000 dots on a canvas, the sampled ones flash 400 ms
import * as d3 from 'd3';
import { FLASH_MS, PALETTE } from './data.ts';
import type { Rect } from './layout.ts';
import { citySide } from './poll.ts';

export interface CityView {
  /** Positions and sizes the canvas (which clears it) and redraws the city. */
  place(r: Rect): void;
  setCity(city: Uint8Array): void;
  /** Lights the sampled voters from `now` (a performance.now() time); keeps only this one sample. */
  flash(sample: Int32Array, now: number): void;
  /** Draws a frame of the flash; cheap when nothing is lit. */
  paint(now: number): void;
}

function context(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const c = canvas.getContext('2d');
  if (!c) throw new Error('no 2d canvas context');
  return c;
}

export function createCityView(parent: HTMLElement): CityView {
  const canvas = document.createElement('canvas');
  canvas.className = 'moe-city';
  parent.append(canvas);
  const ctx = context(canvas);
  const base = document.createElement('canvas');
  const bctx = context(base);

  let city: Uint8Array = new Uint8Array(0);
  let side = 1;
  let jitter = new Float32Array(0);
  let box = { w: 0, h: 0 };
  let cell = 1;
  let sample: Int32Array | null = null;
  let t0 = 0;
  let lit = false;

  const at = (i: number, k: 0 | 1): number => {
    const idx = k === 0 ? i % side : Math.floor(i / side);
    return (idx + 0.5 + (jitter[2 * i + k] ?? 0)) * cell;
  };

  function drawBase(): void {
    bctx.clearRect(0, 0, box.w, box.h);
    const d = Math.max(cell * 0.74, 0.9);
    for (const want of [0, 1]) {
      bctx.fillStyle = want ? PALETTE.yes : PALETTE.no;
      for (let i = 0; i < city.length; i++) if (city[i] === want) bctx.fillRect(at(i, 0) - d / 2, at(i, 1) - d / 2, d, d);
    }
  }

  function blit(): void {
    ctx.clearRect(0, 0, box.w, box.h);
    ctx.drawImage(base, 0, 0, box.w, box.h);
  }

  return {
    place(r) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      box = { w: r.w, h: r.h };
      cell = r.w / side;
      for (const [c, x] of [[canvas, ctx], [base, bctx]] as const) {
        c.width = Math.round(r.w * dpr);
        c.height = Math.round(r.h * dpr);
        x.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      canvas.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;
      drawBase();
      blit();
      lit = false;
    },
    setCity(next) {
      city = next;
      side = citySide(next.length);
      if (jitter.length !== 2 * next.length) {
        const rand = d3.randomLcg(77);
        jitter = Float32Array.from({ length: 2 * next.length }, () => (rand() - 0.5) * 0.6);
      }
      cell = box.w / side;
      if (box.w) {
        drawBase();
        blit();
      }
    },
    flash(s, now) {
      sample = s;
      t0 = now;
    },
    paint(now) {
      const a = sample ? 1 - (now - t0) / FLASH_MS : 0;
      if (!sample || a <= 0) {
        if (lit) {
          blit();
          lit = false;
          sample = null;
        }
        return;
      }
      blit();
      lit = true;
      const d = Math.max(cell * 1.9, 2.4);
      ctx.globalAlpha = Math.min(1, a * 1.2);
      for (const want of [0, 1]) {
        ctx.fillStyle = want ? PALETTE.yesLit : PALETTE.noLit;
        for (const i of sample) if (city[i] === want) ctx.fillRect(at(i, 0) - d / 2, at(i, 1) - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    },
  };
}
