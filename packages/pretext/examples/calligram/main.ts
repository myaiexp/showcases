// Calligram: text poured into an outline you can drag, morph and refit
import type { Mount } from '@/types.ts';
import { loadFonts, SERIF } from '../../shared/fonts.ts';
import { draw, makePaper, type Scene } from './paint.ts';
import { fitLeading, fitSize, pour, tiers, type Pt } from './pour.ts';
import { deform, dragHandle, handleAt, lerpPoly, noOffsets, ORDER, SHAPES, type ShapeName } from './shapes.ts';
import { PIECES } from './texts.ts';
import { attachDrag, buildBar } from './ui.ts';
import './style.css';

type Frame = { s: number; ox: number; oy: number };
type Morph = { from: Pt[]; to: Pt[]; a: Frame; b: Frame; t0: number };

/** Leading range: the size is fitted at the tightest, then the leading opens until the text fills the outline. */
const LEADING = { min: 1.3, max: 1.9 };
const MORPH_MS = 600;
const EASE_MS = 280;
const font = (px: number): string => `400 ${px}px ${SERIF}`;
const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Scale and offset that centre the polygon's bounding box in the rectangle, as large as fits. */
function frameFor(poly: Pt[], r: { x: number; y: number; w: number; h: number }): Frame {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const s = Math.min(r.w / (x1 - x0), r.h / (y1 - y0));
  return { s, ox: r.x + (r.w - (x1 - x0) * s) / 2 - x0 * s, oy: r.y + (r.h - (y1 - y0) * s) / 2 - y0 * s };
}
const toPx = (poly: Pt[], f: Frame): Pt[] => poly.map(([x, y]): Pt => [f.ox + x * f.s, f.oy + y * f.s]);

const mount: Mount = async (el, { preview, signal }) => {
  await loadFonts();
  if (signal.aborted) return () => {};

  const root = document.createElement('div');
  root.className = 'cg-root';
  const canvas = document.createElement('canvas');
  root.append(canvas);
  el.append(root);
  const ctx = canvas.getContext('2d')!;

  let name: ShapeName = 'heart';
  let base = SHAPES.heart;
  let offsets = noOffsets();
  let frame: Frame = { s: 1, ox: 0, oy: 0 };
  let size = 12;
  let ratio = LEADING.min;
  let w = 0, h = 0, dpr = 1;
  let paper: HTMLCanvasElement | null = null;
  let morph: Morph | null = null;
  let ramp: { from: number; to: number; t0: number } | null = null;
  let active = -1;
  let raf = 0;
  let timer = 0;

  const bar = preview ? null : buildBar(root, (n) => go(n), () => go(name));
  bar?.setActive(name);

  const rect = (): { x: number; y: number; w: number; h: number } => ({ x: 18, y: 52, w: w - 36, h: h - 52 - (preview ? 16 : 68) });
  const unit = (now: number): Pt[] => {
    if (!morph) return deform(base, offsets);
    return lerpPoly(morph.from, morph.to, ease(Math.min(1, (now - morph.t0) / MORPH_MS)));
  };
  const frameNow = (now: number): Frame => {
    if (!morph) return frame;
    const t = ease(Math.min(1, (now - morph.t0) / MORPH_MS));
    const { a, b } = morph;
    return { s: a.s + (b.s - a.s) * t, ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t };
  };

  /** Lays the text out at the current size in the current outline and paints it. */
  const render = (now: number): void => {
    if (!paper) return;
    const poly = toPx(unit(now), frameNow(now));
    const piece = PIECES[name];
    const { lines } = pour(tiers(piece.text, font, size, ratio), poly);
    const ys = poly.map((p) => p[1]);
    const still = !morph;
    draw(ctx, paper, {
      w, h, lines, piece,
      top: Math.min(...ys), bottom: Math.max(...ys),
      handles: !preview && still ? Array.from({ length: 8 }, (_, i) => handleAt(poly, i)) : null,
      active,
    } satisfies Scene, dpr);
  };

  const tick = (now: number): void => {
    raf = 0;
    if (morph && now - morph.t0 >= MORPH_MS) {
      offsets = noOffsets();
      frame = morph.b;
      morph = null;
      refit(true);
    }
    if (ramp) {
      const t = Math.min(1, (now - ramp.t0) / EASE_MS);
      size = Math.round(ramp.from + (ramp.to - ramp.from) * (1 - (1 - t) ** 3));
      if (t >= 1) ramp = null;
    }
    render(now);
    if (morph || ramp) request();
  };
  const request = (): void => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  /** Finds the size at which the text fills the outline once and eases the displayed size to it. */
  const refit = (animate: boolean): void => {
    const text = PIECES[name].text;
    const poly = toPx(deform(base, offsets), frame);
    const target = fitSize(text, font, poly, LEADING.min);
    ratio = fitLeading(text, font, poly, target, LEADING.min, LEADING.max);
    if (animate && target !== size) ramp = { from: size, to: target, t0: performance.now() };
    else {
      ramp = null;
      size = target;
    }
    request();
  };

  function go(next: ShapeName): void {
    if (!w) return;
    const now = performance.now();
    const from = unit(now);
    const a = frameNow(now);
    name = next;
    base = SHAPES[next];
    offsets = noOffsets();
    ramp = null;
    morph = { from, to: base, a, b: frameFor(base, rect()), t0: now };
    bar?.setActive(next);
    request();
  }

  const layout = (): void => {
    const nw = el.clientWidth;
    const nh = el.clientHeight;
    if (nw === 0 || nh === 0 || (nw === w && nh === h)) return;
    w = nw;
    h = nh;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    paper = makePaper(w, h, dpr);
    morph = null;
    base = SHAPES[name];
    frame = frameFor(base, rect());
    refit(false);
  };

  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(el);

  let detach = (): void => {};
  if (preview) {
    timer = window.setInterval(() => go(ORDER[(ORDER.indexOf(name) + 1) % ORDER.length]!), 3500);
  } else {
    root.tabIndex = 0;
    const key = (e: KeyboardEvent): void => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) go(ORDER[(ORDER.indexOf(name) + d + ORDER.length) % ORDER.length]!);
    };
    root.addEventListener('keydown', key);
    root.addEventListener('pointerdown', () => root.focus({ preventScroll: true }));
    const stop = attachDrag(canvas, {
      handles: () => (morph ? null : Array.from({ length: 8 }, (_, i) => handleAt(toPx(deform(base, offsets), frame), i))),
      onHover(i) {
        if (i !== active) {
          active = i;
          request();
        }
      },
      onMove(i, x, y) {
        offsets = dragHandle(base, offsets, i, [(x - frame.ox) / frame.s, (y - frame.oy) / frame.s]);
        ramp = null;
        request();
      },
      onEnd() {
        active = -1;
        refit(true);
      },
    });
    detach = () => {
      stop();
      root.removeEventListener('keydown', key);
    };
  }

  return () => {
    cancelAnimationFrame(raf);
    clearInterval(timer);
    ro.disconnect();
    detach();
    root.remove();
  };
};

export default mount;
