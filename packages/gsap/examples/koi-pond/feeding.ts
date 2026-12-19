// Feeding: pooled ripples (DrawSVG rings) and pellets; the nearest free koi leaves its route, eats, then resumes
import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import type { Live } from '../../shared/live.ts';
import type { Pond } from './geometry.ts';
import type { Koi } from './koi.ts';
import { sv } from './svg.ts';
import type { Swim } from './swim.ts';

gsap.registerPlugin(DrawSVGPlugin);

const POOL = 8;
const RINGS = 3;
const SINK_SECONDS = 16;

interface Ripple {
  g: SVGGElement;
  rings: SVGEllipseElement[];
  tl: gsap.core.Timeline | null;
}

type PelletState = 'free' | 'fall' | 'ready' | 'claimed';
interface Pellet {
  el: SVGCircleElement;
  x: number;
  y: number;
  state: PelletState;
  born: number;
  tl: gsap.core.Timeline | null;
}

export interface Feeder {
  /** Food at a point: a big ripple and a pellet. */
  tap(x: number, y: number): void;
  claimFor(k: Koi): boolean;
  /** Takes every pellet out of the water (the pond was resized). */
  clear(): void;
}

export function createFeeder(layer: SVGGElement, live: Live, kois: Koi[], swim: Swim, getPond: () => Pond, onFirst: () => void): Feeder {
  const ripples: Ripple[] = Array.from({ length: POOL }, () => {
    const g = sv('g', { class: 'ripple' }, layer);
    const rings = Array.from({ length: RINGS }, () => sv('ellipse', { cx: 0, cy: 0, rx: 100, ry: 100, class: 'ring' }, g));
    gsap.set(g, { svgOrigin: '0 0' });
    gsap.set(rings, { svgOrigin: '0 0', opacity: 0 });
    return { g, rings, tl: null };
  });
  const pellets: Pellet[] = Array.from({ length: POOL }, () => {
    const el = sv('circle', { cx: 0, cy: 0, r: 3.4, class: 'pellet' }, layer);
    gsap.set(el, { svgOrigin: '0 0', opacity: 0 });
    return { el, x: 0, y: 0, state: 'free', born: 0, tl: null };
  });
  let nextRipple = 0;
  let fed = false;

  /** `size` is the final radius in pixels; a ring or two for a gulp, three for a tap. */
  function ripple(x: number, y: number, size: number, rings = RINGS): void {
    const r = ripples[nextRipple++ % POOL]!;
    r.tl?.kill();
    gsap.set(r.rings, { opacity: 0 });
    gsap.set(r.g, { x, y });
    const use = r.rings.slice(0, rings);
    r.tl = live.add(
      gsap
        .timeline()
        .fromTo(use, { scale: 0.12, drawSVG: '50% 50%', opacity: 1 }, { scale: size / 100, drawSVG: '0% 100%', duration: 2.1, ease: 'power2.out', stagger: 0.22 }, 0)
        .to(use, { opacity: 0, duration: 1.1, ease: 'power1.in', stagger: 0.22 }, 0.8),
    );
  }

  const free = (p: Pellet): void => {
    p.tl?.kill();
    p.tl = null;
    p.state = 'free';
    gsap.set(p.el, { opacity: 0 });
  };

  const dist = (k: Koi, p: Pellet): number =>
    Math.hypot((gsap.getProperty(k.proxy, 'x') as number) - p.x, (gsap.getProperty(k.proxy, 'y') as number) - p.y);

  function assign(k: Koi, p: Pellet): void {
    p.state = 'claimed';
    swim.hunt(k, p.x, p.y, () => eat(k, p));
  }

  function eat(k: Koi, p: Pellet): void {
    k.mode = 'eat';
    k.route = null;
    // A gulp: the head swells twice, the pellet goes at the first peak and a small ripple marks the spot
    k.route = live.add(
      gsap
        .timeline({ onComplete: () => swim.free(k) })
        .to(k.pulse, { scale: 1.34, duration: 0.12, ease: 'power2.out' })
        .call(() => {
          free(p);
          ripple(p.x, p.y, getPond().u * 0.14, 2);
        })
        .to(k.pulse, { scale: 0.92, duration: 0.14, ease: 'power1.inOut' })
        .to(k.pulse, { scale: 1.22, duration: 0.11, ease: 'power2.out' })
        .to(k.pulse, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.5)' })
        .to({}, { duration: 0.35 }),
    );
  }

  /** The pellet has landed: the nearest koi that is just swimming goes for it, else it waits. */
  function offer(p: Pellet): void {
    p.state = 'ready';
    let best: Koi | null = null;
    let bestD = Infinity;
    for (const k of kois) {
      const d = k.mode === 'swim' ? dist(k, p) : Infinity;
      if (d < bestD) {
        best = k;
        bestD = d;
      }
    }
    if (best) assign(best, p);
  }

  return {
    tap(x, y) {
      const p = pellets.find((q) => q.state === 'free') ?? pellets.filter((q) => q.state === 'ready').sort((a, b) => a.born - b.born)[0];
      if (!p) return;
      if (!fed) {
        fed = true;
        onFirst();
      }
      const pond = getPond();
      free(p);
      p.state = 'fall';
      p.x = x;
      p.y = y;
      p.born = performance.now();
      const base = gsap.utils.clamp(2.4, 4.6, pond.u * 0.024) / 3.4;
      ripple(x, y, gsap.utils.clamp(40, 150, pond.u * 0.42));
      gsap.set(p.el, { x, y, scale: base * 2.4, opacity: 0 });
      p.tl = live.add(
        gsap
          .timeline()
          .to(p.el, { scale: base, opacity: 1, duration: 0.55, ease: 'power2.in' })
          .call(() => offer(p))
          // Unclaimed food slowly sinks from view
          .to(p.el, { opacity: 0.5, scale: base * 0.8, duration: SINK_SECONDS, ease: 'none' })
          .call(() => {
            if (p.state === 'ready') free(p);
          }),
      );
    },
    claimFor(k) {
      let best: Pellet | null = null;
      let bestD = Infinity;
      for (const p of pellets) {
        const d = p.state === 'ready' ? dist(k, p) : Infinity;
        if (d < bestD) {
          best = p;
          bestD = d;
        }
      }
      if (!best) return false;
      assign(k, best);
      return true;
    },
    clear() {
      for (const p of pellets) free(p);
    },
  };
}
