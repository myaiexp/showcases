// Lily pads: Draggables with inertia, bounded to the pond, drifting slowly on their own and drawn over the koi
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import type { Live } from '../../shared/live.ts';
import type { Pond } from './geometry.ts';
import { sv } from './svg.ts';

gsap.registerPlugin(Draggable, InertiaPlugin);

const { random, clamp } = gsap.utils;

// Home positions as fractions of the pond's semi-axes; the first four always show, the fifth on a wide stage
const HOMES: [number, number, number, 'pink' | 'white' | null][] = [
  [-0.5, -0.28, 1, 'pink'],
  [0.46, 0.22, 0.85, null],
  [0.02, -0.52, 0.75, 'white'],
  [-0.2, 0.4, 1.1, null],
  [0.64, -0.3, 0.8, null],
];

interface Pad {
  el: SVGGElement;
  inner: SVGGElement;
  mul: number;
  nx: number;
  ny: number;
  placed: boolean;
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
  reach: number;
  drag: Draggable | null;
  drift: gsap.core.Tween | null;
  wait: gsap.core.Tween | null;
}

export interface Pads {
  /** Re-places the pads for a new pond; only the visible ones count. */
  layout(p: Pond): void;
}

function flower(parent: Element, tone: 'pink' | 'white'): void {
  const [outer, inner] = tone === 'pink' ? ['#f2a9bd', '#f9cfdb'] : ['#f6f0e6', '#fffaf0'];
  const g = sv('g', { transform: 'translate(-6 -4) scale(.6)' }, parent);
  for (let i = 0; i < 10; i++) sv('ellipse', { cx: 0, cy: -26, rx: 10, ry: 25, fill: outer, stroke: 'rgba(120,50,70,.18)', 'stroke-width': 1, transform: `rotate(${i * 36})` }, g);
  for (let i = 0; i < 8; i++) sv('ellipse', { cx: 0, cy: -16, rx: 7.5, ry: 16, fill: inner, transform: `rotate(${i * 45 + 22})` }, g);
  sv('circle', { r: 9, fill: '#f0c14a' }, g);
  sv('circle', { r: 4, fill: '#d99a2b' }, g);
}

function drawPad(inner: SVGGElement, tone: 'pink' | 'white' | null): void {
  sv('ellipse', { cx: 7, cy: 9, rx: 100, ry: 97, fill: 'rgba(0,18,22,.3)' }, inner);
  sv('path', { d: 'M0 0L97.8 20.8A100 100 0 1 1 97.8 -20.8Z', fill: '#2c8650', stroke: '#1d5b39', 'stroke-width': 2 }, inner);
  sv('path', { d: 'M0 0L97.8 20.8A100 100 0 1 1 97.8 -20.8Z', fill: '#3b9d5d', transform: 'scale(.82)' }, inner);
  for (let i = 0; i < 11; i++) {
    const a = ((22 + i * (316 / 10)) * Math.PI) / 180;
    sv('line', { x1: 0, y1: 0, x2: Math.cos(a) * 88, y2: Math.sin(a) * 88, stroke: 'rgba(18,70,42,.4)', 'stroke-width': 1.6 }, inner);
  }
  sv('ellipse', { cx: -20, cy: -26, rx: 52, ry: 34, fill: 'rgba(214,255,200,.13)', transform: 'rotate(-20)' }, inner);
  if (tone) flower(inner, tone);
}

export function createPads(layer: SVGGElement, ctx: gsap.Context, live: Live, interactive: boolean): Pads {
  const pads: Pad[] = HOMES.map(([nx, ny, mul, tone]) => {
    const el = sv('g', { class: 'pad' }, layer);
    const inner = sv('g', {}, el);
    drawPad(inner, tone);
    gsap.set(el, { svgOrigin: '0 0' });
    gsap.set(inner, { svgOrigin: '0 0', rotation: random(0, 360) });
    return { el, inner, mul, nx, ny, placed: false, bounds: { minX: 0, maxX: 0, minY: 0, maxY: 0 }, reach: 0, drag: null, drift: null, wait: null };
  });
  let last: Pond | null = null;

  const pos = (p: Pad): { x: number; y: number } => ({ x: gsap.getProperty(p.el, 'x') as number, y: gsap.getProperty(p.el, 'y') as number });

  /** A long, slow move to somewhere nearby; when it ends the next one starts. */
  function drift(p: Pad): void {
    p.drift?.kill();
    p.wait?.kill();
    const { x, y } = pos(p);
    const b = p.bounds;
    p.drift = live.add(
      gsap.to(p.el, {
        x: clamp(b.minX, b.maxX, x + random(-1, 1) * p.reach),
        y: clamp(b.minY, b.maxY, y + random(-1, 1) * p.reach),
        duration: random(10, 18),
        ease: 'sine.inOut',
        onComplete: () => drift(p),
      }),
    );
  }

  const settle = (p: Pad, after: number): void => {
    p.wait?.kill();
    p.wait = live.add(gsap.delayedCall(after, () => (p.drag?.isThrowing ? settle(p, 1) : drift(p))));
  };

  // Long-lived: the Draggables and each pad's slow spin belong to the context
  ctx.add(() => {
    for (const p of pads) {
      gsap.to(p.inner, { rotation: `+=${random(-14, 14)}`, duration: random(8, 14), ease: 'sine.inOut', yoyo: true, repeat: -1 });
      if (!interactive) continue;
      p.drag = Draggable.create(p.el, {
        type: 'x,y',
        inertia: true,
        bounds: p.bounds,
        minimumMovement: 3,
        onPress() {
          p.drift?.kill();
          p.wait?.kill();
        },
        onRelease() {
          settle(p, 3);
        },
      })[0]!;
    }
  });

  return {
    layout(pond) {
      pads.forEach((p, i) => {
        const on = i < 4 || pond.w >= 900;
        gsap.set(p.el, { display: on ? 'block' : 'none' });
        const r = clamp(15, 52, pond.u * 0.13 * p.mul);
        // Keep the pad where it was relative to the old pond, so a resize doesn't scatter them
        if (p.placed && last) {
          const { x, y } = pos(p);
          p.nx = (x - last.cx) / last.a;
          p.ny = (y - last.cy) / last.b;
        }
        const hw = Math.max(8, pond.a * 0.72 - r * 0.9);
        const hh = Math.max(8, pond.b * 0.72 - r * 0.9);
        p.bounds = { minX: pond.cx - hw, maxX: pond.cx + hw, minY: pond.cy - hh, maxY: pond.cy + hh };
        p.reach = pond.u * 0.35;
        p.drift?.kill();
        p.wait?.kill();
        gsap.set(p.inner, { scale: r / 100 });
        gsap.set(p.el, {
          x: clamp(p.bounds.minX, p.bounds.maxX, pond.cx + p.nx * pond.a),
          y: clamp(p.bounds.minY, p.bounds.maxY, pond.cy + p.ny * pond.b),
        });
        p.placed = true;
        p.drag?.applyBounds(p.bounds);
        if (on) settle(p, random(0.2, 2.5));
      });
      last = pond;
    },
  };
}
