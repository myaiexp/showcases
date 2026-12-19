// The night meadow backdrop: sky, stars, moon, hill layers and swaying grass, all placed by bearing
import { focalFor, horizonFor, wrap } from './flight.ts';

const STARS = 110;
const BLADES = 420;

interface Star {
  bearing: number;
  rise: number;
  size: number;
  phase: number;
}
interface Blade {
  bearing: number;
  /** 0 (far) .. 1 (at your feet). */
  depth: number;
  lean: number;
}

/** A small deterministic generator, so the meadow looks the same every visit. */
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const HILLS = [
  { base: 0.012, color: '#10243a', amp: [0.022, 0.012], freq: [2, 5], shift: [0.4, 2.1] },
  { base: -0.004, color: '#0b1b2c', amp: [0.026, 0.014], freq: [3, 7], shift: [1.7, 0.3] },
  { base: -0.024, color: '#07131f', amp: [0.02, 0.01], freq: [4, 9], shift: [3.3, 1.2] },
] as const;

const MOON_BEARING = 0.62;
const TAU = Math.PI * 2;

export class Meadow {
  private stars: Star[];
  private blades: Blade[];

  constructor() {
    const r = rng(7);
    this.stars = Array.from({ length: STARS }, () => ({ bearing: r() * TAU - Math.PI, rise: 0.06 + r() * 0.94, size: 0.5 + r() * 1.1, phase: r() * TAU }));
    this.blades = Array.from({ length: BLADES }, () => ({ bearing: r() * TAU - Math.PI, depth: r() ** 1.6, lean: r() * 2 - 1 }));
  }

  /** Paints the whole backdrop for a head facing `yaw`; `level` (0..1) lifts the ground mist. */
  draw(ctx: CanvasRenderingContext2D, w: number, h: number, yaw: number, clock: number, level: number): void {
    const focal = focalFor(w, h);
    const hz = horizonFor(h);
    const cx = w / 2;
    const half = Math.atan(cx / focal) + 0.15;

    const sky = ctx.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, '#060b1d');
    sky.addColorStop(0.7, '#0e2236');
    sky.addColorStop(1, '#1b3a48');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, hz + 2);

    // The moon: a pale disc with a wide soft halo.
    const md = wrap(MOON_BEARING - yaw);
    if (Math.abs(md) < half + 0.4) {
      const mx = cx + Math.tan(Math.max(-1.4, Math.min(1.4, md))) * focal;
      const my = hz * 0.42;
      const mr = Math.max(9, focal * 0.045);
      const halo = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 7);
      halo.addColorStop(0, 'rgba(210, 228, 214, 0.22)');
      halo.addColorStop(1, 'rgba(210, 228, 214, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(mx - mr * 7, my - mr * 7, mr * 14, mr * 14);
      ctx.fillStyle = '#dfe9d6';
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, TAU);
      ctx.fill();
    }

    for (const s of this.stars) {
      const d = wrap(s.bearing - yaw);
      if (Math.abs(d) > half) continue;
      const sx = cx + Math.tan(d) * focal;
      const tw = 0.55 + 0.45 * Math.sin(clock * 0.9 + s.phase);
      ctx.fillStyle = `rgba(214, 232, 230, ${(0.18 + 0.5 * tw * s.rise).toFixed(3)})`;
      ctx.fillRect(sx, hz * (1 - s.rise), s.size, s.size);
    }

    // Ground first, then hills that stand a little above the horizon.
    const ground = ctx.createLinearGradient(0, hz, 0, h);
    ground.addColorStop(0, '#0d2230');
    ground.addColorStop(0.55, '#0a1b26');
    ground.addColorStop(1, '#07121b');
    ctx.fillStyle = ground;
    ctx.fillRect(0, hz - 1, w, h - hz + 1);
    for (const hill of HILLS) {
      ctx.fillStyle = hill.color;
      ctx.beginPath();
      ctx.moveTo(0, hz + 2);
      for (let x = 0; x <= w + 8; x += 8) {
        const b = yaw + Math.atan((x - cx) / focal);
        const y = hz - h * (hill.base + hill.amp[0] * (0.5 + 0.5 * Math.sin(b * hill.freq[0] + hill.shift[0])) + hill.amp[1] * Math.sin(b * hill.freq[1] + hill.shift[1]));
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, hz + 2);
      ctx.closePath();
      ctx.fill();
    }

    // Mist hugging the ground, breathing a little with the sound.
    const mist = ctx.createLinearGradient(0, hz - h * 0.02, 0, hz + h * 0.2);
    mist.addColorStop(0, 'rgba(120, 170, 160, 0)');
    mist.addColorStop(0.3, `rgba(120, 170, 160, ${(0.07 + 0.2 * Math.min(1, level * 4)).toFixed(3)})`);
    mist.addColorStop(1, 'rgba(120, 170, 160, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, hz - h * 0.02, w, h * 0.22);

    this.grass(ctx, w, h, yaw, clock, focal, hz, half);
  }

  private grass(ctx: CanvasRenderingContext2D, w: number, h: number, yaw: number, clock: number, focal: number, hz: number, half: number): void {
    const cx = w / 2;
    const span = h - hz;
    ctx.lineCap = 'round';
    for (let layer = 0; layer < 3; layer++) {
      const lo = layer / 3;
      const hi = (layer + 1) / 3;
      ctx.strokeStyle = ['#143636', '#0e2a2b', '#08191c'][layer]!;
      ctx.lineWidth = 1 + layer * 0.9;
      ctx.beginPath();
      for (const b of this.blades) {
        if (b.depth < lo || b.depth >= hi) continue;
        const d = wrap(b.bearing - yaw);
        if (Math.abs(d) > half) continue;
        const x = cx + Math.tan(d) * focal;
        const y = hz + span * (0.08 + 0.95 * b.depth ** 1.4);
        const len = (6 + 70 * b.depth ** 1.2) * (h / 320) ** 0.6;
        const sway = Math.sin(clock * 0.9 + b.bearing * 5) * (2 + 5 * b.depth) + b.lean * len * 0.3;
        ctx.moveTo(x, y + 4);
        ctx.quadraticCurveTo(x + sway * 0.3, y - len * 0.5, x + sway, y - len);
      }
      ctx.stroke();
    }
  }
}
