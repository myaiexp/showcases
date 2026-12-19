// Storm Jar canvas: a night meadow in a glass jar; rain, splashes, grass and bolts, lit by lightning
import type { Fit } from '../../shared/canvas.ts';
import { bands, type Ears } from '../../shared/ears.ts';
import { drawGlass, layout, outline, type Layout } from './jar.ts';
import { PALETTE as P } from './data.ts';
import { createScene, GROUND_FAR, type Scene } from './scene.ts';
import { windDepth } from './weather.ts';

export interface View {
  readonly scene: Scene;
  setIntensity(i: number): void;
  /** True when droplets arrive as events (live audio or a card's cues). */
  setExternal(on: boolean): void;
  drop(x: number): void;
  /** A strike at `x` across the jar, `y` down its sky (0..1). */
  strike(x: number, y: number): void;
  /** Maps a stage point to jar coordinates (u, v in 0..1, clamped into the sky). */
  skyAt(px: number, py: number): { x: number; y: number };
  reset(): void;
  draw(dt: number, ears: Ears): void;
  dispose(): void;
}

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const STARS = Array.from({ length: 34 }, (_, k) => ({ u: (Math.sin(k * 12.9898) * 43758.5453) % 1, v: 0.06 + 0.5 * ((Math.sin(k * 78.233) * 12345.678) % 1), ph: k * 1.7 }));
const BLADES = 84;
const FLIES = 9;

export function createView(fit: Fit): View {
  const scene = createScene();
  let L: Layout = layout(fit.w, fit.h);
  let path = outline(L);
  fit.onResize(() => {
    L = layout(fit.w, fit.h);
    path = outline(L);
  });
  let time = 0;
  let rumble = 0;

  const X = (u: number): number => L.x + u * L.w;
  const Y = (v: number): number => L.y + v * L.h;
  const gust = (t: number): number => 0.5 + 0.3 * Math.sin(t * 0.9) + 0.2 * Math.sin(t * 2.3 + 1);

  function backdrop(c: CanvasRenderingContext2D, flash: number): void {
    c.fillStyle = P.night;
    c.fillRect(0, 0, fit.w, fit.h);
    const cx = L.x + L.w / 2;
    const cy = L.y + L.h * 0.5;
    const g = c.createRadialGradient(cx, cy, L.w * 0.3, cx, cy, Math.max(fit.w, fit.h) * 0.7);
    g.addColorStop(0, `rgba(${P.boltGlow},${0.05 + 0.4 * flash})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, fit.w, fit.h);
    // The table under the jar, catching its light.
    const floor = L.y + L.h;
    const t = c.createLinearGradient(0, floor - 4, 0, fit.h);
    t.addColorStop(0, `rgb(${22 + 60 * flash},${30 + 70 * flash},${50 + 90 * flash})`);
    t.addColorStop(1, '#04060c');
    c.fillStyle = t;
    c.fillRect(0, floor - 2, fit.w, fit.h - floor + 2);
    const pool = c.createRadialGradient(cx, floor, 0, cx, floor, L.w * 0.75);
    pool.addColorStop(0, `rgba(${P.boltGlow},${0.12 + 0.5 * flash})`);
    pool.addColorStop(1, 'rgba(0,0,0,0)');
    c.save();
    c.translate(0, floor);
    c.scale(1, 0.16);
    c.translate(0, -floor);
    c.fillStyle = pool;
    c.fillRect(cx - L.w, floor - L.w, L.w * 2, L.w * 2);
    c.restore();
  }

  function sky(c: CanvasRenderingContext2D, i: number, flash: number): void {
    const g = c.createLinearGradient(0, Y(0.05), 0, Y(GROUND_FAR));
    const lit = (a: number): number => Math.round(a + 150 * flash);
    g.addColorStop(0, `rgb(${lit(mix(14, 8, i))},${lit(mix(26, 14, i))},${lit(mix(58, 34, i))})`);
    g.addColorStop(1, `rgb(${lit(mix(40, 26, i))},${lit(mix(58, 38, i))},${lit(mix(100, 66, i))})`);
    c.fillStyle = g;
    c.fillRect(L.x, L.y, L.w, L.h);
    for (const s of STARS) {
      const a = (1 - i) * (0.35 + 0.35 * Math.sin(time * 1.3 + s.ph)) * (1 - flash);
      if (a < 0.03) continue;
      c.fillStyle = `rgba(230,240,255,${a})`;
      c.fillRect(X(Math.abs(s.u)), Y(s.v), 1.4, 1.4);
    }
    // A moon the weather soon covers.
    const ma = Math.max(0, 1 - i * 1.25);
    if (ma > 0.02) {
      const mg = c.createRadialGradient(X(0.77), Y(0.2), 0, X(0.77), Y(0.2), L.w * 0.14);
      mg.addColorStop(0, `rgba(255,248,225,${0.9 * ma})`);
      mg.addColorStop(0.28, `rgba(255,244,215,${0.5 * ma})`);
      mg.addColorStop(1, 'rgba(255,244,215,0)');
      c.fillStyle = mg;
      c.fillRect(X(0.5), Y(0.02), L.w * 0.5, L.h * 0.4);
    }
    // Clouds drift, thicken and darken with intensity; lightning lights their undersides.
    const cover = 0.25 + 0.75 * i;
    for (let k = 0; k < 9; k++) {
      const u = (((k * 0.137 + time * 0.006 * (1 + (k % 3) * 0.4)) % 1.4) - 0.2);
      const r = L.w * (0.17 + 0.05 * (k % 3));
      const cy = Y(0.07 + 0.045 * (k % 4));
      const g2 = c.createRadialGradient(X(u), cy, 0, X(u), cy, r);
      const a = cover * (0.75 + 0.25 * Math.sin(k)) ;
      const col = Math.round(mix(52, 22, i) + 170 * flash);
      g2.addColorStop(0, `rgba(${col},${col + 8},${col + 28},${a})`);
      g2.addColorStop(1, `rgba(${col},${col + 8},${col + 28},0)`);
      c.fillStyle = g2;
      c.fillRect(X(u) - r, cy - r, r * 2, r * 2);
    }
  }

  function hills(c: CanvasRenderingContext2D, flash: number): void {
    const hill = (v0: number, amp: number, ph: number, color: string): void => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(L.x, Y(1));
      for (let k = 0; k <= 24; k++) {
        const u = k / 24;
        c.lineTo(X(u), Y(v0 - amp * (0.5 + 0.5 * Math.sin(u * 5 + ph) * Math.cos(u * 2.3 + ph))));
      }
      c.lineTo(L.x + L.w, Y(1));
      c.fill();
    };
    hill(0.74, 0.07, 0.4, flash > 0.05 ? `rgb(${20 + 70 * flash},${32 + 80 * flash},${54 + 100 * flash})` : P.hillFar);
    hill(0.82, 0.045, 2.1, flash > 0.05 ? `rgb(${14 + 50 * flash},${26 + 60 * flash},${44 + 80 * flash})` : P.hillNear);
  }

  function streaks(c: CanvasRenderingContext2D, lo: number, hi: number, wind: number): void {
    const active = Math.round(scene.streaks.length * Math.pow(scene.intensity, 0.8));
    c.lineCap = 'round';
    for (let k = 0; k < active; k++) {
      const s = scene.streaks[k]!;
      if (s.z < lo || s.z >= hi) continue;
      const len = L.h * 0.06 * s.z;
      const px = X(s.u);
      const py = Y(s.v);
      c.strokeStyle = `rgba(${P.rain},${0.12 + 0.3 * s.z})`;
      c.lineWidth = 0.6 + 0.9 * s.z;
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px - wind * len * 0.5, py - len);
      c.stroke();
    }
  }

  function grass(c: CanvasRenderingContext2D, i: number, flash: number, wind: number): void {
    const base = Y(0.93);
    c.lineCap = 'round';
    for (let k = 0; k < BLADES; k++) {
      const u = (k + 0.5) / BLADES;
      const hgt = L.h * (0.07 + 0.07 * ((Math.sin(k * 7.1) + 1) / 2));
      const wave = 0.65 + 0.35 * Math.sin(u * 7 - time * 1.6 + k * 0.3);
      const bend = wind * wave * L.w * 0.06 + Math.sin(time * 1.1 + k) * L.w * 0.004 + i * L.w * 0.01;
      const bx = X(u * 0.96 + 0.02);
      c.strokeStyle = flash > 0.05 ? `rgb(${50 + 120 * flash},${100 + 120 * flash},${90 + 120 * flash})` : k % 3 === 0 ? P.grassTip : P.grass;
      c.lineWidth = 1 + L.w * 0.003;
      c.beginPath();
      c.moveTo(bx, base);
      c.quadraticCurveTo(bx + bend * 0.2, base - hgt * 0.6, bx + bend, base - hgt);
      c.stroke();
    }
    c.fillStyle = '#0a1522';
    c.fillRect(L.x, base, L.w, L.h * 0.08);
  }

  function fireflies(c: CanvasRenderingContext2D, i: number): void {
    const a0 = Math.max(0, 1 - i * 1.6);
    if (a0 < 0.03) return;
    for (let k = 0; k < FLIES; k++) {
      const u = 0.1 + 0.8 * ((k * 0.37) % 1) + 0.04 * Math.sin(time * 0.6 + k * 2);
      const v = 0.78 + 0.1 * ((k * 0.53) % 1) + 0.025 * Math.cos(time * 0.8 + k);
      const a = a0 * Math.max(0, Math.sin(time * 1.4 + k * 1.9)) ** 2;
      if (a < 0.02) continue;
      const g = c.createRadialGradient(X(u), Y(v), 0, X(u), Y(v), L.w * 0.03);
      g.addColorStop(0, `rgba(${P.firefly},${a})`);
      g.addColorStop(1, `rgba(${P.firefly},0)`);
      c.fillStyle = g;
      c.fillRect(X(u) - L.w * 0.03, Y(v) - L.w * 0.03, L.w * 0.06, L.w * 0.06);
    }
  }

  function splashes(c: CanvasRenderingContext2D): void {
    for (const s of scene.splashes) {
      if (s.age >= s.life) continue;
      const t = s.age / s.life;
      const r = L.w * (0.008 + 0.04 * t);
      c.strokeStyle = `rgba(${P.rain},${0.55 * (1 - t)})`;
      c.lineWidth = 1;
      c.beginPath();
      c.ellipse(X(s.u), Y(s.v), r, r * 0.3, 0, 0, Math.PI * 2);
      c.stroke();
      // Two droplets thrown up and falling back.
      c.fillStyle = `rgba(${P.rain},${0.7 * (1 - t)})`;
      for (const d of [-1, 1]) {
        const lift = Math.sin(t * Math.PI) * L.h * 0.035;
        c.fillRect(X(s.u) + d * r * 0.7 * Math.min(1, t * 2), Y(s.v) - lift, 1.6, 1.6);
      }
    }
  }

  function bolts(c: CanvasRenderingContext2D): void {
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const trace = (pts: { x: number; y: number }[]): void => {
      c.beginPath();
      pts.forEach((p, k) => (k ? c.lineTo(X(p.x), Y(p.y / scene.aspect)) : c.moveTo(X(p.x), Y(p.y / scene.aspect))));
      c.stroke();
    };
    for (const b of scene.bolts) {
      if (!b) continue;
      const pulse = Math.min(1, b.power * (0.35 + Math.max(0, 1 - b.age * 2.2)));
      const w = L.w * (0.006 + 0.012 * b.near);
      for (const [mult, col, a] of [[5, P.boltGlow, 0.18], [2.4, P.boltGlow, 0.35], [1, P.bolt, 1]] as const) {
        c.strokeStyle = `rgba(${col},${a * pulse})`;
        c.lineWidth = w * mult;
        trace(b.bolt.trunk);
        c.lineWidth = w * mult * 0.55;
        for (const f of b.bolt.branches) trace(f);
      }
    }
  }

  const api: View = {
    scene,
    setIntensity: (i) => void (scene.intensity = i),
    setExternal: (on) => void (scene.external = on),
    drop: (x) => scene.drop(x),
    strike: (x, y) => scene.strike(x, y),
    skyAt: (px, py) => ({ x: Math.min(1, Math.max(0, (px - L.x) / L.w)), y: Math.min(0.7, Math.max(0.1, (py - L.y) / L.h)) }),
    reset: () => scene.reset(),
    draw(dt, ears) {
      time += dt;
      const c = fit.ctx;
      scene.aspect = L.h / L.w;
      const wind = gust(time) * windDepth(scene.intensity);
      scene.update(dt, wind);
      // Low bands rumble the jar a hair when thunder rolls.
      const low = bands(ears, 6, 40, 400);
      rumble = Math.max(rumble * 0.9, Math.max(0, (low[0]! + low[1]! + low[2]! ) / 3 - 0.55));
      const shake = Math.min(2.5, rumble * 7);
      c.clearRect(0, 0, fit.w, fit.h);
      backdrop(c, scene.flash);
      c.save();
      c.translate(Math.sin(time * 61) * shake, Math.cos(time * 53) * shake * 0.6);
      c.save();
      c.clip(path);
      sky(c, scene.intensity, scene.flash);
      streaks(c, 0, 0.55, wind);
      hills(c, scene.flash);
      fireflies(c, scene.intensity);
      grass(c, scene.intensity, scene.flash, wind);
      streaks(c, 0.55, 2, wind);
      splashes(c);
      bolts(c);
      c.fillStyle = `rgba(200,218,255,${scene.flash * 0.28})`;
      c.fillRect(L.x, L.y, L.w, L.h);
      c.restore();
      drawGlass(c, L, path, scene.flash);
      c.restore();
    },
    dispose() {},
  };
  return api;
}
