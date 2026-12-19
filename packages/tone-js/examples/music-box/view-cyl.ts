// Music Box: the moving cylinder (pins, machined lines, glints) and the comb's flexing teeth
import { P } from './data.ts';
import { baseY, colX, PLUCK_A, pinAngle, STEP_A, toothW, type Layout } from './layout.ts';
import { mix, star } from './paint.ts';
import { STEPS, TINES, type Pins } from './pins.ts';

/** Light comes from the upper left: pins facing it shine. */
const LIGHT_A = -0.6;
const FLASH = 0.32;

/** How each tooth is vibrating: the amplitude it was struck with and when. */
export interface Vibes {
  amp: Float32Array;
  t0: Float32Array;
  /** When each pin last sounded, indexed step * TINES + tine. */
  hits: Float32Array;
}

export const makeVibes = (): Vibes => ({ amp: new Float32Array(TINES), t0: new Float32Array(TINES).fill(-9), hits: new Float32Array(STEPS * TINES).fill(-9) });

export function drawCylinder(c: CanvasRenderingContext2D, L: Layout, pins: Pins, stepPos: number, clock: number, v: Vibes): void {
  const { body, R, cy } = L;
  c.save();
  c.beginPath();
  c.rect(body.x, body.y, body.w, body.h);
  c.clip();
  // fine lathe lines wrapped around the drum; they slide as it turns
  const phase = PLUCK_A + stepPos * STEP_A;
  c.lineWidth = 1;
  for (const [dy, col] of [[0, 'rgba(50,28,4,0.2)'], [1.2, 'rgba(255,238,180,0.12)']] as const) {
    c.strokeStyle = col;
    c.beginPath();
    for (let k = 0; k < 72; k++) {
      let a = phase + (k * 2 * Math.PI) / 72;
      a = ((a + Math.PI) % (2 * Math.PI)) - Math.PI;
      if (Math.cos(a) < 0.1) continue;
      const y = Math.round(cy + R * Math.sin(a)) + dy + 0.5;
      c.moveTo(body.x, y);
      c.lineTo(body.x + body.w, y);
    }
    c.stroke();
  }
  // a slow sheen drifting along the drum keeps it alive even at rest
  const sx = body.x + ((clock * 0.06) % 1.4 - 0.2) * body.w;
  const g = c.createLinearGradient(sx - body.w * 0.14, 0, sx + body.w * 0.14, 0);
  g.addColorStop(0, 'rgba(255,240,190,0)');
  g.addColorStop(0.5, 'rgba(255,240,190,0.1)');
  g.addColorStop(1, 'rgba(255,240,190,0)');
  c.fillStyle = g;
  c.fillRect(body.x, body.y, body.w, body.h);

  const pr = Math.max(2, Math.min(6, L.pitch * 0.17));
  for (let s = 0; s < STEPS; s++) {
    const a = pinAngle(s, stepPos);
    const ca = Math.cos(a);
    if (ca < 0.03) continue;
    const sa = Math.sin(a);
    for (let t = 0; t < TINES; t++) {
      if (!pins.has(s, t)) continue;
      pin(c, colX(L, t), cy + R * sa, cy + (R + R * 0.12) * sa, pr, a, ca, clock - v.hits[s * TINES + t]!);
    }
  }
  c.restore();
}

function pin(c: CanvasRenderingContext2D, x: number, y0: number, y1: number, r: number, a: number, ca: number, age: number): void {
  const lit = 0.5 + 0.5 * Math.cos(a - LIGHT_A);
  const fade = Math.min(1, ca * 3);
  c.globalAlpha = fade;
  // the pin's shadow on the drum, then its stem, then its rounded head
  c.fillStyle = 'rgba(20,8,0,0.35)';
  c.beginPath();
  c.ellipse(x + r * 0.5, y0 + r * 0.7, r * 1.1, r * 0.8, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = mix(P.brassDark, P.brass, lit);
  c.lineWidth = r * 1.7;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y0);
  c.lineTo(x, y1);
  c.stroke();
  const hg = c.createRadialGradient(x - r * 0.35, y1 - r * 0.4, r * 0.1, x, y1, r * 1.1);
  hg.addColorStop(0, mix(P.brassLit, P.brassHi, lit));
  hg.addColorStop(0.55, mix(P.brassMid, P.brassLit, lit));
  hg.addColorStop(1, P.brassDark);
  c.fillStyle = hg;
  c.beginPath();
  c.arc(x, y1, r, 0, Math.PI * 2);
  c.fill();
  // a glint as the pin rolls through the mirror angle, a flare when it sounds
  const spec = Math.max(0, 1 - Math.abs(a - LIGHT_A) / 0.45) ** 2;
  c.fillStyle = P.brassHi;
  if (spec > 0.05) {
    c.globalAlpha = fade * spec * 0.9;
    star(c, x - r * 0.25, y1 - r * 0.3, r * 2.1);
  }
  if (age >= 0 && age < FLASH) {
    const k = 1 - age / FLASH;
    c.globalAlpha = fade * k;
    c.fillStyle = P.glow;
    star(c, x, y1, r * (3 + 4 * k));
    c.globalAlpha = fade * k * 0.45;
    c.beginPath();
    c.arc(x, y1, r * (1.6 + 2.2 * (1 - k)), 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
}

/** The fifteen steel teeth, each swaying from its base after it is struck, warmed by its own note's sound. */
export function drawTeeth(c: CanvasRenderingContext2D, L: Layout, v: Vibes, clock: number, heard: Float32Array): void {
  const SEG = 6;
  for (let i = 0; i < TINES; i++) {
    const x = colX(L, i);
    const yb = baseY(L, i) + 2;
    const yt = L.yPluck;
    const w = toothW(L, i);
    const age = clock - v.t0[i]!;
    const swing = age < 0 || age > 2.4 ? 0 : v.amp[i]! * L.pitch * 0.5 * Math.exp(-3.2 * age) * Math.cos(2 * Math.PI * (6 + 5 * (i / (TINES - 1))) * age);
    const edge = (u: number, side: number): [number, number] => [x + swing * u * u + (side * w * (1 - 0.3 * u)) / 2, yb + (yt - yb) * u];
    const poly = (dx: number, dy: number): void => {
      c.beginPath();
      for (let k = 0; k <= SEG; k++) {
        const [px, py] = edge(k / SEG, -1);
        k ? c.lineTo(px + dx, py + dy) : c.moveTo(px + dx, py + dy);
      }
      for (let k = SEG; k >= 0; k--) {
        const [px, py] = edge(k / SEG, 1);
        c.lineTo(px + dx, py + dy);
      }
      c.closePath();
    };
    c.fillStyle = 'rgba(8,2,0,0.4)';
    poly(w * 0.18, 2);
    c.fill();
    const [tx] = edge(1, 0);
    const g = c.createLinearGradient(tx - w / 2, 0, tx + w / 2, 0);
    g.addColorStop(0, '#f6f5ef');
    g.addColorStop(0.45, P.steel);
    g.addColorStop(1, P.steelDark);
    c.fillStyle = g;
    poly(0, 0);
    c.fill();
    // the note's own energy glows up the tooth, brightest at the tip
    const k = Math.min(1, heard[i]! * 1.2);
    if (k > 0.04) {
      const wg = c.createLinearGradient(0, yb, 0, yt);
      wg.addColorStop(0, 'rgba(255,214,140,0)');
      wg.addColorStop(1, `rgba(255,214,140,${0.75 * k})`);
      c.fillStyle = wg;
      poly(0, 0);
      c.fill();
    }
    // the tip's bright rounded end
    c.fillStyle = 'rgba(255,255,248,0.85)';
    const [ex, ey] = edge(1, 0);
    c.beginPath();
    c.ellipse(ex, ey, w * 0.33, Math.max(1.5, w * 0.12), 0, 0, Math.PI * 2);
    c.fill();
  }
}
