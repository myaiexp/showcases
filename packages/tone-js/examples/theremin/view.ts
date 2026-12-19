// The theremin's canvas: sky and curtains, a ribbon per finger, and a glowing fingertip each
import type { Fit } from '../../shared/canvas.ts';
import { bands, type Ears } from '../../shared/fft.ts';
import { hueAt } from './data.ts';
import { SPAN, type Guide } from './pitch.ts';
import { Trail } from './ribbons.ts';
import { Sky, type GuideSet } from './sky.ts';

const FINGERS = 4;
const BANDS = 48;

interface Tip {
  active: boolean;
  /** Target and shown position, 0..1 of the field. */
  x: number;
  y: number;
  sx: number;
  sy: number;
  semis: number;
  /** Smoothed loudness of the finger: rises on touch, falls on lift. */
  amp: number;
  trail: Trail;
}

export interface View {
  /** Puts finger `i` on the field at (x, y), sounding `semis` above the lowest note. */
  pin(i: number, x: number, y: number, semis: number): void;
  lift(i: number): void;
  setGuides(guides: Guide[], names: string[]): void;
  /** Forgets every trail and finger (the card calls it when its loop restarts). */
  reset(): void;
  draw(dt: number, ears: Ears): void;
  dispose(): void;
}

export function createView(fit: Fit): View {
  const { ctx } = fit;
  const sky = new Sky(ctx);
  sky.resize(fit.w, fit.h);
  fit.onResize(() => sky.resize(fit.w, fit.h));
  const tips: Tip[] = Array.from({ length: FINGERS }, () => ({
    active: false, x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, semis: 0, amp: 0, trail: new Trail(),
  }));
  const bandOut = new Float32Array(BANDS);
  let set: GuideSet = { guides: [], names: [] };
  let now = 0;

  const draw = (dt: number, ears: Ears): void => {
    now += dt;
    const { w, h } = fit;
    const lit: number[] = [];
    for (const t of tips) if (t.active) lit.push(t.semis);
    // The curtains read 100 Hz to 4 kHz, the range the voices play in.
    sky.draw(now, bands(ears, BANDS, 100, 4000, bandOut), set, lit);

    const wave = ears.waveform();
    let peak = 0.12;
    for (let i = 0; i < 256 && i < wave.length; i++) peak = Math.max(peak, Math.abs(wave[i]!));
    const level = Math.min(1, ears.level() * 5);
    const field = h;
    const swing = Math.min(w, h) * 0.11;
    const opts = { drift: w * 0.1, swing, norm: 1 / peak };

    ctx.globalCompositeOperation = 'lighter';
    for (const t of tips) {
      const k = 1 - Math.exp(-dt * 22);
      t.sx += (t.x - t.sx) * k;
      t.sy += (t.y - t.sy) * k;
      t.amp += ((t.active ? 1 : 0) - t.amp) * (1 - Math.exp(-dt * (t.active ? 9 : 3.5)));
      if (t.active || t.amp > 0.03) t.trail.push(dt, now, t.sx * w, t.sy * field, t.semis / SPAN, t.amp);
      t.trail.draw(ctx, now, wave, ears.sampleRate, opts);
    }
    for (const t of tips) if (t.amp > 0.02) tip(t, field, level);
    ctx.globalCompositeOperation = 'source-over';
  };

  const tip = (t: Tip, field: number, level: number): void => {
    const { w } = fit;
    const x = t.sx * w;
    const y = t.sy * field;
    const hue = hueAt(t.semis / SPAN);
    const r = (9 + 9 * level) * (0.4 + 0.6 * t.amp);
    ctx.globalAlpha = t.amp;
    ctx.fillStyle = `hsla(${hue}, 90%, 70%, 0.14)`;
    ctx.beginPath();
    ctx.arc(x, y, r * 3.2, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = `hsla(${hue}, 90%, 72%, 0.35)`;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.7, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = '#f4fffb';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.55, 0, 6.283);
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  return {
    pin(i, x, y, semis) {
      const t = tips[i]!;
      if (!t.active && t.amp < 0.05) {
        t.sx = x;
        t.sy = y;
      }
      t.active = true;
      t.x = x;
      t.y = y;
      t.semis = semis;
    },
    lift: (i) => void (tips[i]!.active = false),
    setGuides(guides, names) {
      set = { guides, names };
    },
    reset() {
      for (const t of tips) {
        t.active = false;
        t.amp = 0;
        t.trail.clear();
      }
    },
    draw,
    dispose() {
      for (const t of tips) t.trail.clear();
    },
  };
}
