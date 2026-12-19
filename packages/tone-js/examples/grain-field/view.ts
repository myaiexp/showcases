// The grain field's canvas: the recording as stalks, a glowing scanner and window per finger, grain sparks
import type { Fit } from '../../shared/canvas.ts';
import type { Ears } from '../../shared/ears.ts';
import { PALETTE } from './data.ts';
import { advance, GRAIN_MAX, GRAIN_MIN, newScanner, SOURCE_SECONDS, type Scanner } from './grains.ts';
import { Sparks } from './sparks.ts';

export interface Scene {
  scanners: readonly Scanner[];
  duration: number;
  /** The tape player's place in the recording, or null when it is silent. */
  tape: number | null;
  /** Whether a faint wandering scanner keeps the field alive while nobody touches it. */
  ghost: boolean;
}

export interface View {
  /** The stalk heights (0..1), or null while the recording is still being made. */
  setPeaks(p: Float32Array | null): void;
  reset(): void;
  draw(dt: number, ears: Ears, scene: Scene): void;
  dispose(): void;
}

const GLOW = ['rgba(255, 196, 107, 1)', 'rgba(196, 166, 255, 1)', 'rgba(150, 230, 200, 1)'];

export function createView(fit: Fit): View {
  const { ctx } = fit;
  const sparks = new Sparks();
  const ghost = newScanner();
  ghost.grain = 0.2;
  let peaks: Float32Array | null = null;
  let clock = 0;
  let lit = 0;

  const draw = (dt: number, ears: Ears, scene: Scene): void => {
    const w = fit.w;
    const h = fit.h;
    if (w === 0 || h === 0) return;
    clock += dt;
    const D = scene.duration || SOURCE_SECONDS;
    const level = ears.level();
    lit += (Math.min(1, level * 5) - lit) * Math.min(1, dt * 6);
    const base = h - Math.max(30, h * 0.12);
    const reach = base * 0.8;

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, PALETTE.sky[0]);
    sky.addColorStop(0.7, PALETTE.sky[1]);
    sky.addColorStop(1, PALETTE.sky[2]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // The scanners to draw: the real ones, or a ghost wandering when nobody plays.
    const shown: { s: Scanner; hue: number; faint: boolean }[] = scene.scanners.flatMap((s, i) => (s.down ? [{ s, hue: i, faint: false }] : []));
    if (scene.ghost && shown.length === 0) {
      const u = 0.5 + 0.5 * Math.sin(clock * 0.21);
      ghost.start = Math.max(0, Math.min(D - ghost.width, u * D - ghost.width / 2));
      advance(ghost, dt);
      shown.push({ s: ghost, hue: 2, faint: true });
    }

    // Windows: a pale band with edges.
    for (const { s, hue, faint } of shown) {
      const x0 = (s.start / D) * w;
      const x1 = ((s.start + s.width) / D) * w;
      ctx.globalAlpha = faint ? 0.05 : 0.1 + lit * 0.06;
      ctx.fillStyle = GLOW[hue]!;
      ctx.fillRect(x0, 0, x1 - x0, base);
      ctx.globalAlpha = faint ? 0.18 : 0.4;
      ctx.fillRect(x0, 0, 1, base);
      ctx.fillRect(x1 - 1, 0, 1, base);
    }
    ctx.globalAlpha = 1;

    // Stalks: one per slice of the recording, tall where it is loud, leaning and brightening near a scanner.
    const n = Math.max(48, Math.min(220, Math.round(w / 5)));
    const heights = (i: number): number => {
      if (!peaks) return 0.07 + 0.05 * Math.sin(clock * 1.6 + i * 0.5);
      const a = Math.floor((i / n) * peaks.length);
      const b = Math.max(a + 1, Math.floor(((i + 1) / n) * peaks.length));
      let m = 0;
      for (let k = a; k < b; k++) m = Math.max(m, peaks[k]!);
      return 0.06 + 0.94 * m;
    };
    const tops = new Float32Array(n);
    ctx.lineCap = 'round';
    const dim = new Path2D();
    const litPaths = [new Path2D(), new Path2D(), new Path2D()];
    const tips: { x: number; y: number; hue: number }[] = [];
    for (let i = 0; i < n; i++) {
      const sec = ((i + 0.5) / n) * D;
      const x = ((i + 0.5) / n) * w;
      let hue = -1;
      let near = 0;
      for (const { s, hue: k, faint } of shown) {
        const d = Math.abs(sec - s.pos);
        if (!faint && sec >= s.start && sec <= s.start + s.width) hue = k;
        near = Math.max(near, Math.max(0, 1 - d / 0.6));
      }
      const hi = heights(i) * reach * (1 + 0.05 * Math.sin(clock * 1.3 + i * 0.7) + near * (0.12 + lit * 0.3));
      const lean = Math.sin(clock * 0.8 + i * 0.35) * (2 + lit * 5);
      tops[i] = base - hi;
      const path = hue >= 0 ? litPaths[hue]! : dim;
      path.moveTo(x, base);
      path.quadraticCurveTo(x, base - hi * 0.55, x + lean, base - hi);
      if (hue >= 0 && i % 3 === 0) tips.push({ x: x + lean, y: base - hi, hue });
    }
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = PALETTE.stalk;
    ctx.globalAlpha = 0.75;
    ctx.stroke(dim);
    ctx.lineWidth = 1.8;
    ctx.globalAlpha = 0.95;
    litPaths.forEach((p, k) => {
      ctx.strokeStyle = GLOW[k]!;
      ctx.stroke(p);
    });
    ctx.globalAlpha = 1;
    for (const t of tips) {
      ctx.fillStyle = GLOW[t.hue]!;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground and ruler.
    const ground = ctx.createLinearGradient(0, base, 0, h);
    ground.addColorStop(0, 'rgba(8, 14, 13, 0.95)');
    ground.addColorStop(1, 'rgba(6, 10, 9, 1)');
    ctx.fillStyle = ground;
    ctx.fillRect(0, base, w, h - base);
    ctx.fillStyle = 'rgba(120, 190, 165, 0.28)';
    ctx.fillRect(0, base, w, 1);
    ctx.font = '10px ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = PALETTE.ink;
    ctx.textBaseline = 'top';
    for (let s = 0; s <= Math.floor(D); s++) {
      const x = (s / D) * w;
      ctx.fillRect(x, base, 1, s % 2 === 0 ? 6 : 4);
      ctx.textAlign = s === 0 ? 'left' : x > w - 18 ? 'right' : 'center';
      if (s % 2 === 0 && s !== 0) ctx.fillText(`${s} s`, Math.min(w - 2, x), base + 9);
    }

    // Scanners: a glowing column each, and a spark for every grain the player starts.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const { s, hue, faint } of shown) {
      const x = (s.pos / D) * w;
      const a = (faint ? 0.25 : 0.55) + lit * 0.4;
      const g = ctx.createLinearGradient(x - 16, 0, x + 16, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.5, GLOW[hue]!.replace(', 1)', `, ${a * 0.55})`));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 16, 0, 32, base);
      ctx.fillStyle = GLOW[hue]!.replace(', 1)', `, ${Math.min(1, a + 0.2)})`);
      ctx.fillRect(x - 1, 0, 2, base);
    }
    ctx.restore();
    for (const { s, hue } of shown) {
      const count = s.burst;
      s.burst = 0;
      const i = Math.max(0, Math.min(n - 1, Math.floor((s.pos / D) * n)));
      const size = 1.1 + (2.6 * (s.grain - GRAIN_MIN)) / (GRAIN_MAX - GRAIN_MIN);
      for (let k = 0; k < count; k++) sparks.spawn((s.pos / D) * w + (Math.random() - 0.5) * 6, tops[i]!, size, hue, 0.6 + s.rate * 0.4);
    }
    sparks.draw(ctx, dt, GLOW, lit);

    if (scene.tape !== null) {
      const x = (scene.tape / D) * w;
      ctx.fillStyle = PALETTE.tape;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(x - 0.75, 0, 1.5, base);
      ctx.beginPath();
      ctx.moveTo(x - 5, 0);
      ctx.lineTo(x + 5, 0);
      ctx.lineTo(x, 7);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Fingertips with their grain size.
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    for (const { s, hue, faint } of shown) {
      if (faint) continue;
      const px = s.x * w;
      const py = s.y * h;
      ctx.strokeStyle = GLOW[hue]!;
      ctx.fillStyle = GLOW[hue]!.replace(', 1)', ', 0.16)');
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = GLOW[hue]!;
      ctx.fillText(`${Math.round(s.grain * 1000)} ms`, Math.max(26, Math.min(w - 26, px)), Math.max(14, py - 22));
    }
  };

  return {
    setPeaks: (p) => void (peaks = p),
    reset: () => {
      sparks.clear();
      lit = 0;
    },
    draw,
    dispose: () => sparks.clear(),
  };
}
