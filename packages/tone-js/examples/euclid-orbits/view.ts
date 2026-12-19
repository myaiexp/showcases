// Euclid Orbits view: engraved rings turning against a fixed strike line, pooled hit bursts (never imports tone)
import type { Fit } from '../../shared/canvas.ts';
import { RINGS } from './data.ts';
import { coincidences, ringPattern, sameSpec, type Coincidence } from './euclid.ts';
import type { Model } from './state.ts';

export interface Scene {
  model: Model;
  /** Position in the bar, 0..1. */
  phase: number;
  /** The chord of the progression sounding. */
  bar: number;
  playing: boolean;
  /** Loudness of the mix, 0..1. */
  level: number;
}

export type Target = { kind: 'hub' } | { kind: 'ring'; ring: number };

const TAU = Math.PI * 2;
const TOP = -Math.PI / 2;
const INK = '232,228,216';
const POOL = 40;
const LIFE = 0.6;

interface Burst {
  ring: number;
  age: number;
}

/** Ring radii for a stage: one uniform scale, so the circles stay round at any aspect. */
export function geometry(w: number, h: number) {
  const R = Math.max(40, Math.min(w, h) / 2 - 14);
  return { cx: w / 2, cy: h / 2, R, hub: R * 0.17, radius: (i: number) => R * (1 - 0.16 * i), gap: R * 0.16 };
}

export function createView(fit: Fit) {
  const bursts: Burst[] = Array.from({ length: POOL }, () => ({ ring: -1, age: LIFE }));
  const glow = RINGS.map(() => 0);
  let strike = 0;
  let lastFlash = -1;
  let lastRing = -1;
  let coinKey = '';
  let coin: Coincidence[] = [];

  /** A ring struck: its glow, a pooled burst, and a shockwave when another ring struck at once. */
  function flash(ring: number, nowMs: number): void {
    glow[ring] = 1;
    strike = Math.min(1.6, strike + 0.55);
    const free = bursts.find((b) => b.age >= LIFE) ?? bursts.reduce((a, b) => (b.age > a.age ? b : a));
    free.ring = ring;
    free.age = 0;
    if (lastRing !== ring && nowMs - lastFlash < 40) {
      const wave = bursts.find((b) => b.age >= LIFE && b !== free);
      if (wave) {
        wave.ring = -1;
        wave.age = 0;
      }
    }
    lastFlash = nowMs;
    lastRing = ring;
  }

  function reset(): void {
    for (const b of bursts) b.age = LIFE;
    glow.fill(0);
    strike = 0;
  }

  function hitTest(x: number, y: number): Target | null {
    const g = geometry(fit.w, fit.h);
    const d = Math.hypot(x - g.cx, y - g.cy);
    if (d < g.hub * 1.15) return { kind: 'hub' };
    let best: Target | null = null;
    let bestD = g.gap * 0.55;
    RINGS.forEach((_, i) => {
      const e = Math.abs(d - g.radius(i));
      if (e < bestD) {
        bestD = e;
        best = { kind: 'ring', ring: i };
      }
    });
    return best;
  }

  const angleOf = (x: number, y: number): number => {
    const g = geometry(fit.w, fit.h);
    return Math.atan2(y - g.cy, x - g.cx);
  };

  function draw(dt: number, s: Scene, nowSec: number): void {
    const { ctx, w, h } = fit;
    ctx.clearRect(0, 0, w, h);
    if (w === 0 || h === 0) return;
    const g = geometry(w, h);
    const m = s.model;
    strike = Math.max(0, strike - dt * 5);
    for (let i = 0; i < glow.length; i++) glow[i] = Math.max(0, glow[i]! - dt * 4);
    const idle = s.playing ? 0 : 0.5 + 0.5 * Math.sin(nowSec * 2);

    // The mix breathes in a halo behind the hub.
    const halo = ctx.createRadialGradient(g.cx, g.cy, g.hub, g.cx, g.cy, g.R);
    halo.addColorStop(0, `rgba(255,170,110,${0.06 + s.level * 0.9})`);
    halo.addColorStop(1, 'rgba(255,170,110,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(g.cx, g.cy, g.R, 0, TAU);
    ctx.fill();

    const at = (frac: number): number => TOP + TAU * (frac - s.phase);
    const pt = (r: number, a: number): [number, number] => [g.cx + Math.cos(a) * r, g.cy + Math.sin(a) * r];

    // Coincidences: a radial between the rings that strike together, lit as it passes the strike line.
    const key = m.heard.map((r) => `${r.n}.${r.k}.${r.rot}`).join('|') + m.mute.join();
    if (key !== coinKey) {
      coinKey = key;
      coin = coincidences(m.heard, m.mute);
    }
    for (const c of coin) {
      const a = at(c.at);
      const near = Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(a - TOP), Math.cos(a - TOP))) / 0.5);
      const rs = c.rings.map((i) => g.radius(i));
      const [x0, y0] = pt(Math.min(...rs), a);
      const [x1, y1] = pt(Math.max(...rs), a);
      ctx.strokeStyle = `rgba(${INK},${0.1 + near * 0.75})`;
      ctx.lineWidth = 1 + near * 1.5;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }

    RINGS.forEach((def, i) => {
      const r = g.radius(i);
      const spec = m.heard[i]!;
      const sel = i === m.sel;
      const fade = m.mute[i] ? 0.3 : 1;
      // The engraved track: a bright line between two hairlines.
      ctx.strokeStyle = `rgba(${INK},${(sel ? 0.34 : 0.15) * fade})`;
      ctx.lineWidth = sel ? 1.6 : 1;
      ctx.beginPath();
      ctx.arc(g.cx, g.cy, r, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = `rgba(${INK},${0.06 * fade})`;
      ctx.lineWidth = 1;
      for (const o of [-5, 5]) {
        ctx.beginPath();
        ctx.arc(g.cx, g.cy, r + o, 0, TAU);
        ctx.stroke();
      }
      const pattern = ringPattern(spec);
      // Step ticks, longer where a pulse sits.
      ctx.strokeStyle = `rgba(${INK},${0.3 * fade})`;
      pattern.forEach((on, step) => {
        const a = at(step / spec.n);
        const [x0, y0] = pt(r - (on ? 6 : 3), a);
        const [x1, y1] = pt(r + (on ? 6 : 3), a);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      });
      // Pulses: lit as they approach and pass the strike line.
      pattern.forEach((on, step) => {
        if (!on) return;
        const a = at(step / spec.n);
        const d = Math.atan2(Math.sin(a - TOP), Math.cos(a - TOP));
        const lit = Math.exp(-Math.abs(d) * 9) * (s.playing ? 1 : 0.4);
        const [x, y] = pt(r, a);
        ctx.fillStyle = def.color;
        ctx.globalAlpha = (0.55 + lit * 0.45) * fade;
        ctx.beginPath();
        ctx.arc(x, y, 3.2 + lit * 2.4 + (sel ? 0.8 : 0), 0, TAU);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      // An edit waiting for the bar line: the new pulses as hollow marks on the same turn.
      const next = m.desired[i]!;
      if (!sameSpec(next, spec)) {
        ctx.strokeStyle = def.color;
        ctx.lineWidth = 1.4;
        ringPattern(next).forEach((on, step) => {
          if (!on) return;
          const [x, y] = pt(r, at(step / next.n));
          ctx.beginPath();
          ctx.arc(x, y, 6.2, 0, TAU);
          ctx.stroke();
        });
      }
      // The strike point's glow.
      if (glow[i]! > 0.02) {
        const [x, y] = pt(r, TOP);
        const gr = ctx.createRadialGradient(x, y, 0, x, y, 18);
        gr.addColorStop(0, `rgba(255,255,255,${glow[i]! * 0.7})`);
        gr.addColorStop(0.3, hexAlpha(def.color, glow[i]! * 0.6));
        gr.addColorStop(1, hexAlpha(def.color, 0));
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(x, y, 18, 0, TAU);
        ctx.fill();
      }
    });

    // The strike line, fixed at the top, and its marker.
    const sx = g.cx;
    ctx.strokeStyle = `rgba(${INK},${0.28 + Math.min(1, strike) * 0.65 + idle * 0.2})`;
    ctx.lineWidth = 1 + strike * 1.2;
    ctx.beginPath();
    ctx.moveTo(sx, g.cy - g.hub * 1.2);
    ctx.lineTo(sx, g.cy - g.R - 4);
    ctx.stroke();
    ctx.fillStyle = `rgba(${INK},${0.7 + Math.min(1, strike) * 0.3})`;
    ctx.beginPath();
    ctx.moveTo(sx - 5, g.cy - g.R - 11);
    ctx.lineTo(sx + 5, g.cy - g.R - 11);
    ctx.lineTo(sx, g.cy - g.R - 4);
    ctx.fill();

    // Pooled bursts: an expanding ring and spokes at the struck ring; a wide wave for a coincidence.
    for (const b of bursts) {
      if (b.age >= LIFE) continue;
      b.age += dt;
      const k = b.age / LIFE;
      const wave = b.ring < 0;
      const r = wave ? g.hub + k * (g.R - g.hub) : g.radius(b.ring);
      ctx.strokeStyle = wave ? `rgba(${INK},${(1 - k) * 0.5})` : hexAlpha(RINGS[b.ring]!.color, 1 - k);
      ctx.lineWidth = wave ? 1.5 : 1.6;
      ctx.beginPath();
      if (wave) ctx.arc(g.cx, g.cy, r, 0, TAU);
      else {
        ctx.arc(g.cx, g.cy - r, 5 + k * 20, 0, TAU);
        for (let j = 0; j < 6; j++) {
          const a = (j / 6) * TAU + 0.5;
          ctx.moveTo(g.cx + Math.cos(a) * (8 + k * 18), g.cy - r + Math.sin(a) * (8 + k * 18));
          ctx.lineTo(g.cx + Math.cos(a) * (12 + k * 26), g.cy - r + Math.sin(a) * (12 + k * 26));
        }
      }
      ctx.stroke();
    }

    drawHub(g, s, idle);
  }

  function drawHub(g: ReturnType<typeof geometry>, s: Scene, idle: number): void {
    const { ctx } = fit;
    ctx.fillStyle = 'rgba(14,16,22,0.94)';
    ctx.strokeStyle = `rgba(${INK},${0.35 + idle * 0.4})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(g.cx, g.cy, g.hub, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Four arcs for the four chords of the walk; the sounding one is lit.
    for (let b = 0; b < 4; b++) {
      const a0 = TOP + b * (TAU / 4) + 0.18;
      ctx.strokeStyle = `rgba(255,170,110,${s.playing && s.bar % 4 === b ? 0.95 : 0.2})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(g.cx, g.cy, g.hub - 4.5, a0, a0 + TAU / 4 - 0.36);
      ctx.stroke();
    }
    ctx.fillStyle = `rgba(${INK},0.9)`;
    const u = g.hub * 0.3;
    ctx.beginPath();
    if (s.playing) ctx.rect(g.cx - u * 0.7, g.cy - u * 0.7, u * 1.4, u * 1.4);
    else {
      ctx.moveTo(g.cx - u * 0.6, g.cy - u);
      ctx.lineTo(g.cx + u, g.cy);
      ctx.lineTo(g.cx - u * 0.6, g.cy + u);
    }
    ctx.fill();
  }

  return { draw, flash, reset, hitTest, angleOf };
}

/** `#rrggbb` as an rgba() string. */
function hexAlpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, a)})`;
}

export type View = ReturnType<typeof createView>;
