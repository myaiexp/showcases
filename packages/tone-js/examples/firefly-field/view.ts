// The field's canvas: the meadow, each firefly glowing by depth and chirp, and a top-down compass
import type { Fit } from '../../shared/canvas.ts';
import type { Ears } from '../../shared/ears.ts';
import { FIREFLIES, FLY_COUNT } from './data.ts';
import { brightness, compassAt, focalFor, FAR, NEAR, project, toHead, type Screen } from './flight.ts';
import { Meadow } from './meadow.ts';
import { Motes } from './motes.ts';
import type { Pose } from './scene.ts';

export interface View {
  /** A chirp: the firefly flares. */
  flash(i: number): void;
  /** A call: a ring spreads from the firefly. */
  ring(i: number): void;
  /** Forgets flashes and rings (the card calls it when its loop restarts). */
  reset(): void;
  /** The firefly under (x, y) in canvas pixels: on the compass, or in the meadow; -1 for none. */
  pick(x: number, y: number): number;
  draw(dt: number, clock: number, yaw: number, pose: Pose, ears: Ears): void;
  dispose(): void;
}

interface Dot {
  x: number;
  y: number;
}

const TAU = Math.PI * 2;
/** Trail samples per firefly, one every TRAIL_STEP seconds: about a third of a second of light. */
const TRAIL = 9;
const TRAIL_STEP = 0.04;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

export function createView(fit: Fit, compact: boolean): View {
  const { ctx } = fit;
  const meadow = new Meadow();
  const motes = new Motes();
  // Each firefly's last positions in the world (x, y, z), newest first; a pooled ring, no allocation per frame.
  const trail = new Float32Array(FLY_COUNT * TRAIL * 3);
  const trailLen = new Uint8Array(FLY_COUNT);
  let trailClock = 0;
  let k = 1;
  const flashes = new Float32Array(FLY_COUNT);
  const rings = new Float32Array(FLY_COUNT);
  const shown: (Screen | null)[] = new Array<Screen | null>(FLY_COUNT).fill(null);
  const dots: Dot[] = Array.from({ length: FLY_COUNT }, () => ({ x: -99, y: -99 }));
  const order = Array.from({ length: FLY_COUNT }, (_, i) => i);
  let compassR = 34;

  const rgba = (i: number, a: number): string => {
    const [r, g, b] = FIREFLIES[i]!.rgb;
    return `rgba(${r}, ${g}, ${b}, ${clamp(a, 0, 1).toFixed(3)})`;
  };

  /** Pushes the current positions onto every trail, converted back to the world so a head turn does not smear them. */
  const pushTrail = (yaw: number, pose: Pose): void => {
    const sn = Math.sin(yaw);
    const cs = Math.cos(yaw);
    for (let i = 0; i < FLY_COUNT; i++) {
      const base = i * TRAIL * 3;
      trail.copyWithin(base + 3, base, base + (TRAIL - 1) * 3);
      const p = pose.heads[i]!;
      trail[base] = p.x * cs + p.f * sn;
      trail[base + 1] = p.y;
      trail[base + 2] = -p.x * sn + p.f * cs;
      trailLen[i] = Math.min(TRAIL, trailLen[i]! + 1);
    }
  };

  const drawTrail = (i: number, yaw: number, w: number, h: number, core: number, a: number): void => {
    const n = trailLen[i]!;
    let prev = shown[i]!;
    for (let j = 1; j < n; j++) {
      const o = (i * TRAIL + j) * 3;
      const p = project(toHead({ x: trail[o]!, y: trail[o + 1]!, z: trail[o + 2]! }, yaw), w, h);
      if (!p) break;
      const fade = (1 - j / n) ** 1.6;
      ctx.strokeStyle = rgba(i, a * 0.55 * fade);
      ctx.lineWidth = Math.max(1, core * 0.8 * fade);
      ctx.beginPath();
      ctx.moveTo(prev.sx, prev.sy);
      ctx.lineTo(p.sx, p.sy);
      ctx.stroke();
      prev = p;
    }
  };

  const drawFirefly = (i: number, s: Screen, clock: number, yaw: number, w: number, h: number): void => {
    const f = FIREFLIES[i]!;
    const bright = 0.4 + 0.6 * brightness(s.dist);
    const breath = 0.5 + 0.5 * Math.sin(clock * f.pulse * 1.6 + f.phase * 3);
    const flare = flashes[i]!;
    // Near ones are large; far ones keep a floor, so none is a stray pixel.
    const core = clamp(0.06 * s.scale, 2.6 * k, 15 * k);
    const a = clamp(bright * (0.6 + 0.4 * breath) + flare * 0.6, 0, 1);
    drawTrail(i, yaw, w, h, core, a);
    // A wide wash that lights the grass around it when it chirps.
    if (flare > 0.02) {
      const wash = Math.max(70 * k, core * 16) * (0.5 + 0.5 * flare);
      const g = ctx.createRadialGradient(s.sx, s.sy, 0, s.sx, s.sy, wash);
      g.addColorStop(0, rgba(i, 0.38 * flare));
      g.addColorStop(0.35, rgba(i, 0.14 * flare));
      g.addColorStop(1, rgba(i, 0));
      ctx.fillStyle = g;
      ctx.fillRect(s.sx - wash, s.sy - wash, wash * 2, wash * 2);
    }
    const reach = Math.max(14 * k, core * (4.5 + 2.5 * breath + 4 * flare));
    const g = ctx.createRadialGradient(s.sx, s.sy, 0, s.sx, s.sy, reach);
    g.addColorStop(0, rgba(i, a));
    g.addColorStop(0.2, rgba(i, a * 0.55));
    g.addColorStop(1, rgba(i, 0));
    ctx.fillStyle = g;
    ctx.fillRect(s.sx - reach, s.sy - reach, reach * 2, reach * 2);
    ctx.fillStyle = `rgba(255, 252, 232, ${clamp(a + 0.2, 0, 1).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.sx, s.sy, core * (0.6 + 0.3 * flare), 0, TAU);
    ctx.fill();
    const ring = rings[i]!;
    if (ring > 0.02) {
      ctx.strokeStyle = rgba(i, ring * 0.7 * bright + 0.1 * ring);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(s.sx, s.sy, core * (3 + (1 - ring) * 30), 0, TAU);
      ctx.stroke();
    }
  };

  const drawCompass = (w: number, h: number, pose: Pose): void => {
    compassR = compact ? 30 : clamp(w * 0.085, 34, 54);
    const cx = w - compassR - 12;
    const cy = compassR + 12;
    ctx.save();
    ctx.fillStyle = 'rgba(5, 12, 20, 0.62)';
    ctx.beginPath();
    ctx.arc(cx, cy, compassR + 3, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(190, 225, 215, 0.2)';
    ctx.lineWidth = 1;
    for (const k of [1, 0.55]) {
      ctx.beginPath();
      ctx.arc(cx, cy, compassR * k, 0, TAU);
      ctx.stroke();
    }
    // The wedge you can see ahead; everything outside it you can only hear.
    const half = Math.atan(w / 2 / focalFor(w, h));
    ctx.fillStyle = 'rgba(220, 240, 220, 0.1)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, compassR, -Math.PI / 2 - half, -Math.PI / 2 + half);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(235, 245, 235, 0.8)';
    ctx.beginPath();
    ctx.arc(cx, cy, 2, 0, TAU);
    ctx.fill();
    for (let i = 0; i < FLY_COUNT; i++) {
      const p = pose.heads[i]!;
      const c = compassAt(p);
      const x = cx + c.cx * (compassR - 4);
      const y = cy + c.cy * (compassR - 4);
      dots[i]!.x = x;
      dots[i]!.y = y;
      const r = 3 + 3 * flashes[i]!;
      if (p.f < NEAR) {
        // Behind the head: a ring, since only your ears place it.
        ctx.strokeStyle = rgba(i, 0.9);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.stroke();
      } else {
        ctx.fillStyle = rgba(i, 0.9);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  return {
    flash: (i) => void (flashes[i] = 1),
    ring: (i) => void (rings[i] = 1),
    reset() {
      flashes.fill(0);
      rings.fill(0);
      trailLen.fill(0);
    },
    pick(x, y) {
      let best = -1;
      let bestD = 18 * 18;
      for (let i = 0; i < FLY_COUNT; i++) {
        const d = (dots[i]!.x - x) ** 2 + (dots[i]!.y - y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      if (best >= 0) return best;
      bestD = Infinity;
      for (let i = 0; i < FLY_COUNT; i++) {
        const s = shown[i];
        if (!s) continue;
        const reach = Math.max(26, clamp(0.06 * s.scale, 2.6 * k, 15 * k) * 3.5);
        const d = (s.sx - x) ** 2 + (s.sy - y) ** 2;
        if (d < reach * reach && d < bestD) {
          bestD = d;
          best = i;
        }
      }
      return best;
    },
    draw(dt, clock, yaw, pose, ears) {
      const { w, h } = fit;
      if (w === 0 || h === 0) return;
      for (let i = 0; i < FLY_COUNT; i++) {
        flashes[i] = Math.max(0, flashes[i]! - dt * 2.4);
        rings[i] = Math.max(0, rings[i]! - dt * 0.85);
      }
      k = clamp(Math.min(w, h) / 320, 1, 1.7);
      meadow.draw(ctx, w, h, yaw, clock, ears.level());
      trailClock += dt;
      if (trailClock >= TRAIL_STEP) {
        trailClock = 0;
        pushTrail(yaw, pose);
      }
      for (let i = 0; i < FLY_COUNT; i++) {
        const head = pose.heads[i]!;
        shown[i] = head.f < FAR * 2 ? project(head, w, h) : null;
      }
      // Far to near, so a close firefly glows over the ones behind it.
      order.sort((a, b) => pose.heads[b]!.f - pose.heads[a]!.f);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      motes.draw(ctx, w, h, yaw, clock, k);
      for (const i of order) {
        const s = shown[i];
        if (s && s.sx > -80 && s.sx < w + 80) drawFirefly(i, s, clock, yaw, w, h);
      }
      ctx.globalCompositeOperation = 'source-over';
      drawCompass(w, h, pose);
    },
    dispose() {
      shown.fill(null);
    },
  };
}
