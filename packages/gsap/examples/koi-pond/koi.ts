// A koi: head, eight tapered body segments, pectoral fins and a three-joint tail, placed along the head's recorded trail
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { CustomWiggle } from 'gsap/CustomWiggle';
import type { Pattern } from './patterns.ts';
import { sv } from './svg.ts';

gsap.registerPlugin(CustomEase, CustomWiggle);

// 0 -> +-1 -> 0 with equal swings, so a repeating tween on it flaps without a seam.
// The id is slug-prefixed (ids are page-wide) and the ease itself is passed to the tweens.
const WAG = CustomWiggle.create('koi-pond-wag', { wiggles: 5, type: 'uniform' });

type Setter = (v: number) => void;
const setter = (t: gsap.TweenTarget, prop: string, unit: string): Setter => gsap.quickSetter(t, prop, unit) as Setter;
interface Rig {
  x: Setter;
  y: Setter;
  r: Setter;
}
const rigOf = (t: gsap.TweenTarget): Rig => ({ x: setter(t, 'x', 'px'), y: setter(t, 'y', 'px'), r: setter(t, 'rotation', 'deg') });

export const SEGS = 8;
const POS0 = 11; // the first segment sits this far behind the head, in the koi's own units
const STEP = 8.4; // and each next one this much further
const RY = [9.5, 11, 11.2, 10.2, 8.6, 6.9, 5.3, 3.9]; // half-widths, tapering to the tail
const RX = 7.4;
export const KOI_UNITS = 129; // nose to tail tip

const TRAIL = 160;
const TRAIL_STEP = 1.2;
const RAD = 180 / Math.PI;
const TAU_RATE = gsap.utils.pipe(gsap.utils.clamp(0, 3.4), gsap.utils.mapRange(0, 3.4, 0.55, 2.6));

export type Mode = 'swim' | 'hunt' | 'eat';

export interface Koi {
  name: string;
  size: number;
  /** MotionPath drives this empty group; the ticker reads it back as the head. */
  proxy: SVGGElement;
  pulse: SVGGElement;
  s: number;
  cruise: number;
  mode: Mode;
  route: gsap.core.Animation | null;
  heading: number;
  speed: number;
  /** Starts the looping flap tweens; call it inside the context. */
  startFlap(): void;
  /** Places the koi at x, y facing `deg`, with its trail laid straight behind. */
  place(x: number, y: number, deg: number, len: number): void;
  tick(dt: number): void;
}

const ellipse = (parent: Element, x: number, y: number, rx: number, ry: number, fill: string, rot = 0): SVGEllipseElement =>
  sv('ellipse', { cx: x, cy: y, rx, ry, fill, ...(rot ? { transform: `rotate(${rot} ${x} ${y})` } : {}) }, parent);

const PX = new Float64Array(SEGS + 2);
const PY = new Float64Array(SEGS + 2);

export function createKoi(parent: SVGGElement, pat: Pattern): Koi {
  const root = sv('g', { class: 'koi' }, parent);
  const proxy = sv('g', {}, root);

  // Segments are drawn tail first so the head end lies on top; the tail hangs off the last one
  const bases: SVGGElement[] = [];
  let tailA!: SVGGElement;
  let tailB!: SVGGElement;
  let tailC!: SVGGElement;
  const fins: SVGGElement[] = [];
  for (let i = SEGS - 1; i >= 0; i--) {
    const g = sv('g', {}, root);
    bases[i] = g;
    if (i === 1) {
      // Pectoral fins: drawn before the body ellipse so the body covers their roots
      for (const sgn of [1, -1]) {
        const f = sv('g', {}, g);
        sv('path', { d: `M0 0C-2 ${-5 * sgn} -8 ${-10 * sgn} -14 ${-11 * sgn}C-12 ${-5 * sgn} -7 ${-1 * sgn} 0 0Z`, fill: pat.fin, 'fill-opacity': pat.finOpacity }, f);
        fins.push(f);
      }
    }
    if (i === SEGS - 1) {
      tailA = sv('g', {}, g);
      sv('path', { d: 'M0 -3.2L-11 -2.2L-11 2.2L0 3.2Z', fill: pat.base }, tailA);
      tailB = sv('g', {}, tailA);
      sv('path', { d: 'M0 -2.2L-10 -1.5L-10 1.5L0 2.2Z', fill: pat.base }, tailB);
      tailC = sv('g', {}, tailB);
      sv('path', { d: 'M0 -1.5C-5 -4 -10 -9 -20 -14C-18 -6 -20 -3 -25 0C-20 3 -18 6 -20 14C-10 9 -5 4 0 1.5Z', fill: pat.fin, 'fill-opacity': pat.finOpacity }, tailC);
    }
    ellipse(g, 0, 0, RX, RY[i]!, pat.base);
  }

  // Patches ride on a second layer above every body ellipse, so a neighbour's edge never cuts through one
  const patchGs: SVGGElement[] = [];
  const patchOf: (SVGGElement | undefined)[] = [];
  for (let i = SEGS - 1; i >= 0; i--) {
    const mine = pat.patches.filter((p) => p.seg === i);
    if (!mine.length) continue;
    const g = sv('g', {}, root);
    for (const p of mine) ellipse(g, p.x, p.y, p.rx, p.ry, p.c, p.rot);
    patchOf[i] = g;
    patchGs.push(g);
  }

  const headG = sv('g', {}, root);
  const pulse = sv('g', {}, headG);
  sv('path', { d: 'M13 0C13 -5.5 8 -9.5 0 -9.5C-6 -9.5 -9 -6 -9 0C-9 6 -6 9.5 0 9.5C8 9.5 13 5.5 13 0Z', fill: pat.base }, pulse);
  for (const p of pat.patches.filter((q) => q.seg === -1)) ellipse(pulse, p.x, p.y, p.rx, p.ry, p.c, p.rot);
  sv('path', { d: 'M-1 -8Q-3.5 0 -1 8', fill: 'none', stroke: 'rgba(0,0,0,.14)', 'stroke-width': 1 }, pulse);
  sv('path', { d: 'M12 -2.5l3.2 -2M12 2.5l3.2 2', fill: 'none', stroke: pat.base, 'stroke-width': 0.7, 'stroke-opacity': 0.7 }, pulse);
  ellipse(pulse, 5, -7.2, 1.7, 1.6, '#0d1217');
  ellipse(pulse, 5, 7.2, 1.7, 1.6, '#0d1217');

  // Every moving group turns about its own local origin; the segments and head also carry the size
  gsap.set([...bases, ...patchGs, headG, pulse, tailA, tailB, tailC, ...fins], { svgOrigin: '0 0' });
  gsap.set(tailA, { x: -3.5 });
  gsap.set(tailB, { x: -10.5 });
  gsap.set(tailC, { x: -9.5 });
  gsap.set(fins[0]!, { x: 2.5, y: -RY[1]! + 1.5 });
  gsap.set(fins[1]!, { x: 2.5, y: RY[1]! - 1.5 });

  const segRigs = bases.map((b, i) => rigOf(patchOf[i] ? [b, patchOf[i]!] : b));
  const headRig = rigOf(headG);
  const rotTail = [setter(tailA, 'rotation', 'deg'), setter(tailB, 'rotation', 'deg'), setter(tailC, 'rotation', 'deg')];
  const rotFin = fins.map((f) => setter(f, 'rotation', 'deg'));
  const getProxy = gsap.getProperty(proxy) as (prop: string) => number;

  // Four wag values (three tail joints and the fins) share one ease, each a little behind the one before
  const wag = [{ k: 0 }, { k: 0 }, { k: 0 }, { k: 0 }];
  let flap: gsap.core.Timeline | null = null;
  let rate = 1;

  const tx = new Float32Array(TRAIL);
  const ty = new Float32Array(TRAIL);
  let head = TRAIL - 1; // index of the newest sample
  let px = 0;
  let py = 0;

  const koi: Koi = {
    name: pat.name,
    size: pat.size,
    proxy,
    pulse,
    s: 1,
    cruise: 40,
    mode: 'swim',
    route: null,
    heading: 0,
    speed: 0,
    startFlap() {
      flap = gsap.timeline();
      wag.forEach((w, i) => flap!.to(w, { k: 1, duration: 1.7, ease: WAG, repeat: -1 }, i * 0.09));
    },
    place(x, y, deg, len) {
      const s = len / KOI_UNITS;
      koi.s = s;
      koi.cruise = len * 0.42;
      gsap.set([...bases, ...patchGs, headG], { scale: s });
      gsap.set(proxy, { x, y, rotation: deg });
      koi.heading = deg;
      px = x;
      py = y;
      const c = Math.cos(deg / RAD);
      const sn = Math.sin(deg / RAD);
      for (let i = 0; i < TRAIL; i++) {
        const back = (TRAIL - 1 - i) * TRAIL_STEP;
        tx[i] = x - c * back;
        ty[i] = y - sn * back;
      }
      head = TRAIL - 1;
    },
    tick(dt) {
      const hx = getProxy('x');
      const hy = getProxy('y');
      const dx = hx - px;
      const dy = hy - py;
      px = hx;
      py = hy;
      koi.speed += ((dt > 0 ? Math.hypot(dx, dy) / dt : 0) - koi.speed) * Math.min(1, dt * 3);
      // The head eases toward the heading autoRotate reports, so a new route never snaps it round
      koi.heading += gsap.utils.wrap(-180, 180, getProxy('rotation') - koi.heading) * (1 - Math.exp(-dt * 7));

      if (Math.hypot(hx - tx[head]!, hy - ty[head]!) >= TRAIL_STEP) {
        head = (head + 1) % TRAIL;
        tx[head] = hx;
        ty[head] = hy;
      }
      // Walk back along the trail, dropping a point at each segment's distance from the head
      PX[0] = hx;
      PY[0] = hy;
      let j = head;
      let ax = hx;
      let ay = hy;
      let bx = tx[j]!;
      let by = ty[j]!;
      let len = Math.hypot(bx - ax, by - ay);
      let acc = 0;
      let used = 0;
      for (let m = 1; m <= SEGS + 1; m++) {
        const target = (POS0 + STEP * (m - 1)) * koi.s;
        while (acc + len < target && used < TRAIL - 2) {
          acc += len;
          ax = bx;
          ay = by;
          j = (j - 1 + TRAIL) % TRAIL;
          bx = tx[j]!;
          by = ty[j]!;
          len = Math.hypot(bx - ax, by - ay);
          used++;
        }
        const t = len > 0 ? Math.min(1, (target - acc) / len) : 0;
        PX[m] = ax + (bx - ax) * t;
        PY[m] = ay + (by - ay) * t;
      }
      for (let i = 0; i < SEGS; i++) {
        const r = segRigs[i]!;
        r.x(PX[i + 1]!);
        r.y(PY[i + 1]!);
        r.r(Math.atan2(PY[i]! - PY[i + 2]!, PX[i]! - PX[i + 2]!) * RAD);
      }
      headRig.x(hx);
      headRig.y(hy);
      headRig.r(koi.heading);

      // A hurrying fish beats faster and swings wider
      const ratio = koi.speed / koi.cruise;
      const next = TAU_RATE(ratio);
      if (Math.abs(next - rate) > 0.03) {
        rate = next;
        flap?.timeScale(rate);
      }
      const amp = 0.7 + Math.min(ratio, 3) * 0.28;
      rotTail[0]!(wag[0]!.k * 13 * amp);
      rotTail[1]!(wag[1]!.k * 20 * amp);
      rotTail[2]!(wag[2]!.k * 26 * amp);
      const f = wag[3]!.k * 14 * amp;
      rotFin[0]!(8 + f);
      rotFin[1]!(-8 - f);
    },
  };
  return koi;
}
