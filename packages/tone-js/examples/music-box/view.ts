// Music Box: composes the scene each frame; draws from state the caller hands it, never reads Tone
import { bands, type Ears } from '../../shared/fft.ts';
import type { Fit } from '../../shared/canvas.ts';
import { layoutFor, type Layout } from './layout.ts';
import { TINES, type Pins } from './pins.ts';
import { drawCrank } from './view-crank.ts';
import { drawCylinder, drawTeeth, makeVibes } from './view-cyl.ts';
import { drawSheet } from './view-sheet.ts';
import { paintStatic } from './view-static.ts';

export interface Frame {
  /** Seconds on the view's own clock. */
  clock: number;
  /** The drum's position in steps (32 per turn); a pin at step s is plucked when this equals s. */
  stepPos: number;
  /** The crank's cumulative turns. */
  turns: number;
  energy: number;
  /** 0 rolled, 1 unrolled flat. */
  unroll: number;
  /** Which bar the sheet shows when it is paged. */
  page: number;
  pins: Pins;
  /** Show the invitation to wind. */
  hint: boolean;
}

export interface View {
  readonly layout: Layout;
  /** A tine sounded: flexes its tooth and, for a real step (not -1), flashes its pin. */
  pluck(step: number, tine: number, velocity: number): void;
  draw(f: Frame, ears: Ears | null): void;
}

export function createView(fit: Fit): View {
  const vibes = makeVibes();
  const off = document.createElement('canvas');
  let L = layoutFor(fit.w, fit.h);
  let clock = 0;
  const heard = new Float32Array(TINES);

  const repaint = (): void => {
    L = layoutFor(fit.w, fit.h);
    off.width = Math.round(fit.w * fit.dpr);
    off.height = Math.round(fit.h * fit.dpr);
    const c = off.getContext('2d')!;
    c.setTransform(fit.dpr, 0, 0, fit.dpr, 0, 0);
    paintStatic(c, L);
  };
  repaint();
  fit.onResize(repaint);

  return {
    get layout() {
      return L;
    },
    pluck(step, tine, velocity) {
      vibes.amp[tine] = velocity;
      vibes.t0[tine] = clock;
      if (step >= 0) vibes.hits[step * TINES + tine] = clock;
    },
    draw(f, ears) {
      const c = fit.ctx;
      clock = f.clock;
      if (fit.w === 0 || fit.h === 0) return;
      if (ears) {
        bands(ears, TINES, 480, 4800, heard);
        for (let i = 0; i < TINES; i++) heard[i] = Math.max(0, heard[i]! - 0.25) / 0.75;
      } else heard.fill(0);
      c.clearRect(0, 0, fit.w, fit.h);
      c.drawImage(off, 0, 0, fit.w, fit.h);
      drawCylinder(c, L, f.pins, f.stepPos, f.clock, vibes);
      drawTeeth(c, L, vibes, f.clock, heard);
      if (f.unroll > 0.001) drawSheet(c, L, f.pins, f.stepPos, f.page, f.clock, vibes, f.unroll);
      drawCrank(c, L, f.turns, f.energy, f.clock, f.hint);
    },
  };
}
