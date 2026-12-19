// The mobile as one Physics Body in a World, with wind and grabbing (no DOM)
import { Body, Group, Particle, Pt, World } from 'pts';
import type { Rig } from './rig.ts';

/** Pixels per rig unit across (sx) and down (sy), and where the hook hangs. */
export interface Fit {
  sx: number;
  sy: number;
  ox: number;
  oy: number;
}

export interface Mobile {
  rig: Rig;
  fit: Fit;
  world: World;
  body: Body;
  /** The body's particles, in rig order (the hook is first). */
  ps: Particle[];
  /** Gravity in px/s², scaled to the size of the mobile so the swing looks the same at any size. */
  gravity: number;
  /** Rest length of every link, in px, in rig.links order. */
  rest: number[];
  /** The furthest each leaf's particle can be from the hook, in px (the taut chain). */
  reach: number[];
  /** Length of each shape's own string, in px: how far it can be eased aside without moving its rod. */
  strings: number[];
  time: number;
}

export interface Pointer {
  x: number;
  y: number;
  /** Velocity in px/s. */
  vx: number;
  vy: number;
}

/** Share of the width the rest pose may use (less on a phone, where rods swing out past the edge). */
const SWING_MARGIN = 0.8;
const NARROW_MARGIN = 0.7;
/**
 * Largest scale in px per unit: the rods are free to turn about their pivots, so a mobile much bigger
 * than the card's flails and tangles instead of swaying. A big space gets room around it instead.
 */
export const MAX_SCALE = 300;

/**
 * Scales the rig to the space: x and y separately, because the strings can stretch in a tall space
 * (up to 1.7×) and are kept short in a wide one. The hook is placed so the whole mobile is centred.
 */
export function fitRig(rig: Rig, width: number, height: number, padTop: number, padBottom: number): Fit {
  const availW = width * (width < 480 ? NARROW_MARGIN : SWING_MARGIN);
  const availH = Math.max(40, height - padTop - padBottom);
  const wu = Math.max(0.1, rig.maxX - rig.minX);
  const hu = Math.max(0.1, rig.drop);
  const shapes = Math.max(0, rig.shapeDrop - rig.drop);
  const sx = Math.max(4, Math.min(MAX_SCALE, availW / wu, availH / (0.8 * hu + shapes)));
  // A tall, narrow space (a phone) lets the strings stretch further so the mobile uses the height.
  const kMax = height > width * 1.3 ? 2.4 : 1.7;
  const k = Math.min(kMax, Math.max(0.8, (availH / sx - shapes) / hu));
  return { sx, sy: sx * k, ox: width / 2 - ((rig.minX + rig.maxX) / 2) * sx, oy: padTop };
}

/** Where the mobile sits in a space: the same numbers for the card, the full view and a phone. */
export function layoutFit(rig: Rig, width: number, height: number, preview: boolean): Fit {
  const side = preview ? 10 : 18;
  // On a phone the label and hint take two lines above the hook and the buttons wrap to two rows below.
  const narrow = !preview && width < 480;
  const top = preview ? 18 : narrow ? 82 : 26;
  const bottom = preview ? 26 : narrow ? 124 : 76;
  return fitRig(rig, width - side * 2, height, top, bottom);
}

/** Shortest chain of links from the hook to every particle: how far a dragged shape can be pulled. */
function chains(rig: Rig, rest: number[]): number[] {
  const dist = rig.particles.map((_, i) => (i === rig.hook ? 0 : Infinity));
  for (let pass = 0; pass < rig.particles.length; pass++) {
    rig.links.forEach(([a, b], i) => {
      dist[b] = Math.min(dist[b]!, dist[a]! + rest[i]!);
      dist[a] = Math.min(dist[a]!, dist[b]! + rest[i]!);
    });
  }
  return rig.leaves.map((l) => dist[l.particle]!);
}

/** Builds the Body at rest (balanced, so it hangs still until something moves it). */
export function hang(rig: Rig, fit: Fit, width: number, height: number): Mobile {
  const pts = rig.particles.map((p) => new Pt(fit.ox + p.x * fit.sx, fit.oy + p.y * fit.sy));
  const body = new Body().init(Group.fromPtArray(pts));
  const ps = body as unknown as Particle[];
  rig.particles.forEach((p, i) => (ps[i]!.mass = p.mass));
  const rest = rig.links.map(([a, b]) => {
    body.link(a, b, 1);
    return pts[a]!.$subtract(pts[b]!).magnitude();
  });
  ps[rig.hook]!.lock = true;

  // A safety net far outside the picture: particles have radius 0 and never meet the edge in play.
  const gravity = 1.9 * (rig.drop * fit.sy + 40);
  const world = new World([new Pt(-width, -height), new Pt(width * 2, height * 2)], 0.99, gravity);
  world.iterations = 12;
  world.substeps = 4;
  world.add(body);
  return { rig, fit, world, body, ps, gravity, rest, reach: chains(rig, rest), strings: rig.leaves.map((l) => pts[l.from]!.$subtract(pts[l.particle]!).magnitude()), time: 0 };
}

/** A slow, uneven breeze in -1..1; it varies with height so the levels swing out of step. */
function breezeAt(t: number, y: number): number {
  return 0.55 * Math.sin(t * 0.55 + y * 0.006) + 0.35 * Math.sin(t * 1.37 + 1.3 + y * 0.011) + 0.2 * Math.sin(t * 0.23);
}

/**
 * Advances the world by `ms`. `breeze` (0..1) is the strength of the ambient wind; a pointer sweeping
 * past pushes everything within `reach` px along its own motion, hardest at the centre.
 */
export function step(m: Mobile, ms: number, breeze: number, pointer?: Pointer, reach = 90): void {
  m.time += Math.min(ms, 50) / 1000;
  const g = m.gravity;
  // Pointer speed is judged against the mobile's own size, so a flick is as strong on a phone as on a wall.
  const top = m.fit.sx * 1.2;
  const speed = pointer ? Math.hypot(pointer.vx, pointer.vy) : 0;
  const shrink = speed > top ? top / speed : 1;
  for (let i = 1; i < m.ps.length; i++) {
    const p = m.ps[i]!;
    let ax = breeze * 0.06 * g * breezeAt(m.time, p.y);
    let ay = 0;
    if (pointer) {
      const d = Math.hypot(p.x - pointer.x, p.y - pointer.y);
      if (d < reach) {
        const k = 0.7 * (1 - d / reach) ** 2 * shrink;
        ax += pointer.vx * k;
        ay += pointer.vy * k;
      }
    }
    const mag = Math.hypot(ax, ay);
    const cap = 2 * g;
    if (mag > cap) {
      ax *= cap / mag;
      ay *= cap / mag;
    }
    p.addForce(ax, ay);
  }
  keepApart(m);
  m.world.update(ms);
}

/** Shapes are soft: two that come within half a combined size (at rest they never do) push apart, so none ever rests on another. */
function keepApart(m: Mobile): void {
  const ls = m.rig.leaves;
  for (let i = 0; i < ls.length; i++) {
    for (let j = i + 1; j < ls.length; j++) {
      const a = m.ps[ls[i]!.particle]!;
      const b = m.ps[ls[j]!.particle]!;
      const near = (ls[i]!.size + ls[j]!.size) * m.fit.sx * 0.5;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const d = Math.hypot(dx, dy);
      if (d >= near) continue;
      const f = (m.gravity * (1 - d / near) * 6) / Math.max(d, 1e-3);
      a.addForce(dx * f, dy * f);
      b.addForce(-dx * f, -dy * f);
    }
  }
}

/** The shape under a point: the nearest leaf whose centre is inside its own size (at least `slack` px). */
export function pickLeaf(m: Mobile, centres: readonly Pt[], x: number, y: number, slack = 30): number {
  let best = -1;
  let bd = Infinity;
  m.rig.leaves.forEach((l, i) => {
    const c = centres[i]!;
    const d = Math.hypot(c.x - x, c.y - y);
    if (d < Math.max(l.size * m.fit.sx * 1.2, slack) && d < bd) [best, bd] = [i, d];
  });
  return best;
}

export interface Grab {
  leaf: number;
  p: Particle;
  /** Where the shape's knot sits relative to the hand when it was taken, so grabbing never yanks it. */
  dx: number;
  dy: number;
}

/** Pins a shape's particle: from here it follows `dragTo` until `release`. */
export function grab(m: Mobile, leaf: number, handX?: number, handY?: number): Grab {
  const p = m.ps[m.rig.leaves[leaf]!.particle]!;
  p.lock = true;
  return { leaf, p, dx: handX === undefined ? 0 : p.x - handX, dy: handY === undefined ? 0 : p.y - handY };
}

/** Eases the held particle toward a point, never past what its strings can reach. */
export function dragTo(m: Mobile, g: Grab, x: number, y: number, ms: number): void {
  const hook = m.ps[m.rig.hook]!;
  const reach = m.reach[g.leaf]! * 0.97;
  let dx = x + g.dx - hook.x;
  let dy = y + g.dy - hook.y;
  const d = Math.hypot(dx, dy);
  if (d > reach) {
    dx *= reach / d;
    dy *= reach / d;
  }
  const follow = 1 - Math.exp(-ms / 40);
  g.p.position = new Pt(g.p.x + (hook.x + dx - g.p.x) * follow, g.p.y + (hook.y + dy - g.p.y) * follow);
}

/** Lets go, keeping the speed the hand had so the whole mobile is set swinging. */
export function release(g: Grab): void {
  const v = g.p.changed.clone();
  const speed = v.magnitude();
  if (speed > 20) v.multiply(20 / speed);
  g.p.lock = false;
  g.p.hit(v.multiply(Math.sqrt(g.p.mass)));
}

/** The worst relative stretch of any link: near 0 when the solver is holding the mobile together. */
export function maxStrain(m: Mobile): number {
  let worst = 0;
  m.rig.links.forEach(([a, b], i) => {
    const len = m.ps[a]!.$subtract(m.ps[b]!).magnitude();
    worst = Math.max(worst, Math.abs(len - m.rest[i]!) / m.rest[i]!);
  });
  return worst;
}
