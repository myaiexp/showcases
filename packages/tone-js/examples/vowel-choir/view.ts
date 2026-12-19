// The choir's canvas: vowel chart with puck and trail, a spectrum marked with F1-F3, and the mouth
import type { Fit } from '../../shared/canvas.ts';
import type { Ears } from '../../shared/fft.ts';
import { BANDS, OUTLINE, VOWELS } from './data.ts';
import { formantsAt, mouthShape, nearestVowel, type Formants } from './formants.ts';
import { content, panes, type Rect } from './layout.ts';
import { drawMouth } from './mouth.ts';

const GOLD = '#ffc46b';
const INK = '#eadfcb';
const DIM = 'rgba(234,223,203,0.5)';
const MARK = ['#ffb86b', '#ff7a9a', '#8fd8ff'];
const SERIF = "'Iowan Old Style', Palatino, Georgia, serif";
const SANS = 'ui-sans-serif, system-ui, sans-serif';
const TRAIL = 40;
const RIPPLES = 6;
const MARGIN = 18;
const FMAX = 4000;

export interface View {
  /** Moves the puck's target to chart point (x, y), 0..1. */
  setPuck(x: number, y: number): void;
  /** A chord began: names it and sends a ripple out of the puck. */
  setChord(name: string): void;
  /** Whether the hint line shows in the chart's caption. */
  setHint(on: boolean): void;
  /** Chart point under a canvas pixel (CSS px), clamped to 0..1. */
  toChart(px: number, py: number): { x: number; y: number };
  reset(): void;
  draw(dt: number, ears: Ears): void;
  dispose(): void;
}

export function createView(fit: Fit): View {
  const { ctx } = fit;
  let tx = 0.5;
  let ty = 0.5;
  let sx = 0.5;
  let sy = 0.5;
  let now = 0;
  let chord = '';
  let hintOn = false;
  let hintA = 0;
  const trail = { x: new Float32Array(TRAIL), y: new Float32Array(TRAIL), t: new Float32Array(TRAIL), n: 0, head: 0 };
  const ripple = { x: new Float32Array(RIPPLES), y: new Float32Array(RIPPLES), t: new Float32Array(RIPPLES).fill(-9), head: 0 };

  const inner = (): Rect => {
    const c = content(panes(fit.w, fit.h).chart, 1.5);
    return { x: c.x + MARGIN, y: c.y + MARGIN * 0.6, w: Math.max(1, c.w - MARGIN * 2), h: Math.max(1, c.h - MARGIN * 1.2) };
  };

  const text = (s: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'left', face = SANS): void => {
    ctx.font = `${size}px ${face}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(s, x, y);
  };

  const pane = (r: Rect, title: string, right: string, rightColor = GOLD, hint = ''): void => {
    ctx.fillStyle = 'rgba(255,236,200,0.035)';
    ctx.strokeStyle = 'rgba(255,224,170,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 10);
    ctx.fill();
    ctx.stroke();
    ctx.letterSpacing = '1.6px';
    if (hint && hintA > 0.02) text(hint, r.x + 10, r.y + 13, 9.5, `rgba(255,196,107,${hintA})`);
    else text(title, r.x + 10, r.y + 13, 9.5, DIM);
    ctx.letterSpacing = '0px';
    if (right) text(right, r.x + r.w - 10, r.y + 14, 13, rightColor, 'right', SERIF);
  };

  const drawChart = (r: Rect): void => {
    pane(r, 'VOWEL CHART', chord, GOLD, r.w >= 300 ? 'DRAG THE PUCK \u00b7 HOLD A CHORD' : 'DRAG THE PUCK');
    const b = inner();
    const X = (x: number): number => b.x + x * b.w;
    const Y = (y: number): number => b.y + y * b.h;

    ctx.beginPath();
    OUTLINE.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,196,107,0.05)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,150,0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Trail, oldest first, fading with age.
    for (let k = 1; k < trail.n; k++) {
      const i = (trail.head - trail.n + k + TRAIL) % TRAIL;
      const j = (i + TRAIL - 1) % TRAIL;
      const a = Math.max(0, 1 - (now - trail.t[i]!) / 2.2) * 0.55;
      if (a <= 0.01) continue;
      ctx.strokeStyle = `rgba(255,196,107,${a})`;
      ctx.lineWidth = 1 + 3 * a;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(X(trail.x[j]!), Y(trail.y[j]!));
      ctx.lineTo(X(trail.x[i]!), Y(trail.y[i]!));
      ctx.stroke();
    }

    // Chord ripples.
    for (let i = 0; i < RIPPLES; i++) {
      const age = now - ripple.t[i]!;
      if (age < 0 || age > 1.4) continue;
      const p = age / 1.4;
      ctx.strokeStyle = `rgba(255,196,107,${0.5 * (1 - p)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(X(ripple.x[i]!), Y(ripple.y[i]!), 16 + p * 56, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Vowel letters glow as the puck nears them.
    const size = Math.max(16, Math.min(30, b.h * 0.2));
    for (const v of VOWELS) {
      const near = Math.max(0, 1 - Math.hypot(v.x - sx, v.y - sy) / 0.42);
      const px = X(v.x);
      const py = Y(v.y);
      if (near > 0.02) {
        const g = ctx.createRadialGradient(px, py, 0, px, py, size * 2.2);
        g.addColorStop(0, `rgba(255,196,107,${0.3 * near})`);
        g.addColorStop(1, 'rgba(255,196,107,0)');
        ctx.fillStyle = g;
        ctx.fillRect(px - size * 2.2, py - size * 2.2, size * 4.4, size * 4.4);
      }
      text(v.letter, px, py + size * 0.3, size, `rgba(255,${222 + 30 * near | 0},${190 + 40 * near | 0},${0.55 + 0.45 * near})`, 'center', SERIF);
      if (b.h > 90) text(v.say, px, py + size * 0.3 + 12, 9.5, `rgba(234,223,203,${0.35 + 0.3 * near})`, 'center');
    }

    // The puck: a halo wide enough for a thumb, and a core that lets the letter beneath show.
    const px = X(sx);
    const py = Y(sy);
    const R = 15;
    const halo = ctx.createRadialGradient(px, py, R * 0.4, px, py, R * 2.4);
    halo.addColorStop(0, 'rgba(255,196,107,0.38)');
    halo.addColorStop(1, 'rgba(255,196,107,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(px, py, R * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,205,125,0.42)';
    ctx.strokeStyle = '#ffd890';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  /** The formant filters' combined response, 0..1, at `hz`: what the spectrum should look like. */
  const response = (f: Formants, hz: number): number => {
    const c = [f.f1, f.f2, f.f3];
    let sum = 0;
    BANDS.forEach((band, i) => {
      const d = hz / c[i]! - c[i]! / hz;
      sum += band.gain / Math.sqrt(1 + band.q * band.q * d * d);
    });
    return sum / 2.4;
  };

  const drawSpectrum = (r: Rect, f: Formants, ears: Ears): void => {
    const fmax = Math.min(FMAX, ears.sampleRate / 2);
    pane(r, 'SPECTRUM', `${(fmax / 1000).toFixed(fmax % 1000 ? 1 : 0)} kHz`, DIM);
    const c = content(r);
    const rows = c.h >= 60 ? 3 : 2;
    const top = c.y + rows * 11 + 2;
    const base = c.y + c.h - 11;
    const hgt = Math.max(8, base - top);
    const X = (hz: number): number => c.x + (hz / fmax) * c.w;
    const spec = ears.spectrum();
    const binHz = ears.sampleRate / 2 / spec.length;

    // Frequency ticks.
    for (let k = 1; k * 1000 < fmax; k++) {
      ctx.strokeStyle = 'rgba(255,236,200,0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(X(k * 1000), top);
      ctx.lineTo(X(k * 1000), base);
      ctx.stroke();
      text(`${k}k`, X(k * 1000), base + 10, 9, 'rgba(234,223,203,0.35)', 'center');
    }

    const N = Math.max(24, Math.floor(c.w / 3));
    const level = (hz: number): number => {
      const p = hz / binHz;
      const i = Math.min(spec.length - 2, Math.floor(p));
      const a = Math.max(-100, spec[i]!);
      const b = Math.max(-100, spec[i + 1]!);
      return Math.min(1, Math.max(0, (a + (b - a) * (p - i) + 92) / 62));
    };
    ctx.beginPath();
    ctx.moveTo(c.x, base);
    for (let k = 0; k <= N; k++) ctx.lineTo(c.x + (k / N) * c.w, base - level((k / N) * fmax) * hgt);
    ctx.lineTo(c.x + c.w, base);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, top, 0, base);
    g.addColorStop(0, 'rgba(255,122,154,0.85)');
    g.addColorStop(1, 'rgba(255,196,107,0.2)');
    ctx.fillStyle = g;
    ctx.fill();

    // The filters' own response, dotted: the vowel's outline before and while it sounds.
    ctx.setLineDash([2, 3]);
    ctx.strokeStyle = 'rgba(234,223,203,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k <= N; k++) {
      const hz = Math.max(40, (k / N) * fmax);
      const y = base - Math.min(1, response(f, hz)) * hgt;
      if (k) ctx.lineTo(c.x + (k / N) * c.w, y);
      else ctx.moveTo(c.x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // F1-F3 markers, one label row each so close formants never overlap.
    [f.f1, f.f2, f.f3].forEach((hz, i) => {
      const x = X(hz);
      const row = Math.min(i, rows - 1);
      ctx.strokeStyle = MARK[i]!;
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, c.y + row * 11 + 4);
      ctx.lineTo(x, base);
      ctx.stroke();
      ctx.globalAlpha = 1;
      const label = `F${i + 1} ${Math.round(hz / 10) * 10}`;
      ctx.font = `10px ${SANS}`;
      const flip = x + ctx.measureText(label).width + 6 > c.x + c.w;
      text(label, flip ? x - 4 : x + 4, c.y + row * 11 + 10, 10, MARK[i]!, flip ? 'right' : 'left');
    });
  };

  const draw = (dt: number, ears: Ears): void => {
    now += dt;
    hintA += ((hintOn ? 1 : 0) - hintA) * Math.min(1, dt * 5);
    const k = Math.min(1, dt * 12);
    sx += (tx - sx) * k;
    sy += (ty - sy) * k;
    const last = (trail.head + TRAIL - 1) % TRAIL;
    if (trail.n === 0 || Math.hypot(sx - trail.x[last]!, sy - trail.y[last]!) > 0.006) {
      trail.x[trail.head] = sx;
      trail.y[trail.head] = sy;
      trail.t[trail.head] = now;
      trail.head = (trail.head + 1) % TRAIL;
      trail.n = Math.min(TRAIL, trail.n + 1);
    }

    const { w, h } = fit;
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1a1226');
    bg.addColorStop(1, '#0d0912');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    const p = panes(w, h);
    const f = formantsAt(sx, sy);
    drawChart(p.chart);
    drawSpectrum(p.spec, f, ears);
    pane(p.mouth, 'MOUTH', nearestVowel(sx, sy).say);
    drawMouth(ctx, content(p.mouth), mouthShape(f), ears.level());
  };

  return {
    setPuck(x, y) {
      tx = x;
      ty = y;
    },
    setChord(name) {
      chord = name;
      const i = ripple.head;
      ripple.x[i] = sx;
      ripple.y[i] = sy;
      ripple.t[i] = now;
      ripple.head = (i + 1) % RIPPLES;
    },
    setHint: (on) => void (hintOn = on),
    toChart(px, py) {
      const b = inner();
      return { x: Math.min(1, Math.max(0, (px - b.x) / b.w)), y: Math.min(1, Math.max(0, (py - b.y) / b.h)) };
    },
    reset() {
      trail.n = 0;
      ripple.t.fill(-9);
      chord = '';
    },
    draw,
    dispose() {},
  };
}
