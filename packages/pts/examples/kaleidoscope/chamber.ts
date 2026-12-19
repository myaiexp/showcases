// The object cell: glass beads and shards tumbling under a turning gravity
import { Body, Create, Group, Num, Particle, Pt, World } from 'pts';
import { classify, clipToWedge, R, type Wedge } from './kaleido-model.ts';

/** Hard cap on glass pieces: every per-frame cost below is bounded by it. */
export const MAX_PIECES = 64;
/** Gravity in model units per second squared. */
const G = 540;
/** Tube turn when nobody is turning it, radians per second. */
export const AUTO_TURN = 0.3;
const MAX_TURN = 6;
const BEAD_SIDES = 12;

export interface Piece {
  kind: 'bead' | 'shard';
  /** Index into the palette. */
  tone: number;
  /** Bounding radius, for the wedge test. */
  r: number;
  bead?: Particle;
  body?: Body;
}

/** One piece's polygon, cut to the wedge if it straddles an edge. */
export interface Cut {
  ring: Group;
  tone: number;
}

/**
 * Pushes every particle back inside the round cell and damps its outward velocity. World's own
 * bound is a rectangle, so the circle is ours: positions go onto the rim, and the Verlet
 * previous position is rebuilt so the outward part of the velocity is reversed and softened.
 */
export function holdInside(ps: Iterable<Particle>, bounce = 0.25): void {
  for (const p of ps) {
    const lim = R - p.radius;
    const d = Math.hypot(p.x, p.y);
    if (d <= lim || d === 0) continue;
    const nx = p.x / d;
    const ny = p.y / d;
    const prev = p.previous;
    let vx = p.x - prev.x;
    let vy = p.y - prev.y;
    const out = vx * nx + vy * ny;
    if (out > 0) {
      vx -= (1 + bounce) * out * nx;
      vy -= (1 + bounce) * out * ny;
    }
    p.x = nx * lim;
    p.y = ny * lim;
    prev.x = p.x - vx;
    prev.y = p.y - vy;
  }
}

/** A convex polygon: points on a circle are always convex, stretched and turned for variety. */
function shardPoints(cx: number, cy: number, r: number): Group {
  const n = 3 + Math.floor(Num.randomRange(0, 4));
  const steps = Array.from({ length: n }, () => Num.randomRange(0.72, 1.28));
  const total = steps.reduce((a, b) => a + b, 0);
  const stretch = Num.randomRange(0.5, 1);
  const turn = Num.randomRange(0, Math.PI * 2);
  let a = Num.randomRange(0, Math.PI * 2);
  const pts: Pt[] = [];
  for (const s of steps) {
    const x = Math.cos(a) * r * stretch;
    const y = Math.sin(a) * r;
    pts.push(new Pt(cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn)));
    a += (s / total) * Math.PI * 2;
  }
  return Group.fromPtArray(pts);
}

export class Chamber {
  world!: World;
  pieces: Piece[] = [];
  /** Tube angle in radians; gravity points down when it is 0. */
  phi = 0;
  omega = AUTO_TURN;
  held = false;
  /** Milliseconds since the glass was poured, for the fade-in. */
  age = 0;
  private sinceKick = 0;

  readonly count: number;
  readonly light: boolean;

  constructor(count: number, light: boolean) {
    this.count = count;
    this.light = light;
    this.fresh();
  }

  /** Pours a new set of glass: biggest first, each placed clear of the ones before it. */
  fresh(): void {
    this.world = new World(Group.fromArray([[-R * 1.4, -R * 1.4], [R * 1.4, R * 1.4]]), 0.994, 0);
    this.world.damping = 0.3;
    this.world.iterations = this.light ? 1 : 2;
    this.world.substeps = this.light ? 2 : 3;
    this.pieces = [];
    this.age = 0;
    const n = Math.min(this.count, MAX_PIECES);
    const sizes = Array.from({ length: n }, (_, i) => (i % 5 < 3 ? Num.randomRange(13, 22) : Num.randomRange(16, 28))).sort((a, b) => b - a);
    const placed: { x: number; y: number; r: number }[] = [];
    const toneBase = Math.floor(Num.randomRange(0, 14));
    sizes.forEach((size, i) => {
      let x = 0;
      let y = 0;
      for (let tries = 0; tries < 50; tries++) {
        const a = Num.randomRange(0, Math.PI * 2);
        const d = Math.sqrt(Num.randomRange(0, 1)) * (R - size * 1.1);
        x = Math.cos(a) * d;
        y = Math.sin(a) * d;
        if (placed.every((q) => Math.hypot(q.x - x, q.y - y) > (q.r + size) * 0.92)) break;
      }
      placed.push({ x, y, r: size });
      const tone = (toneBase + i * 5 + Math.floor(Num.randomRange(0, 3))) % 14;
      if (i % 5 < 3) {
        const p = new Particle(x, y);
        p.radius = size;
        p.mass = (size / 18) ** 2;
        this.world.add(p, `b${i}`);
        this.pieces.push({ kind: 'bead', tone, r: size, bead: p });
      } else {
        const body = Body.fromGroup(shardPoints(x, y, size), 1);
        this.world.add(body, `s${i}`);
        this.pieces.push({ kind: 'shard', tone, r: size, body });
      }
    });
  }

  private particles(): Particle[] {
    const out: Particle[] = [];
    for (const pc of this.pieces) {
      if (pc.bead) out.push(pc.bead);
      else out.push(...(pc.body as unknown as Particle[]));
    }
    return out;
  }

  /** Turns the tube by an amount the reader dragged this frame; its speed is what a release keeps. */
  drag(dPhi: number, ms: number): void {
    this.held = true;
    this.phi += dPhi;
    const speed = ms > 0 ? (dPhi / ms) * 1000 : 0;
    this.omega = Math.max(-MAX_TURN, Math.min(MAX_TURN, this.omega + (speed - this.omega) * 0.4));
  }

  release(): void {
    this.held = false;
  }

  /** A flick: adds turning speed that eases back to the slow auto turn. */
  flick(dOmega: number): void {
    this.omega = Math.max(-MAX_TURN, Math.min(MAX_TURN, this.omega + dOmega));
  }

  /** Advances the tube and the glass by one frame. */
  step(ms: number): void {
    const dt = Math.min(ms, 50);
    this.age += dt;
    if (!this.held) {
      this.omega += (AUTO_TURN - this.omega) * (1 - Math.exp(-dt / 2600));
      this.phi += (this.omega * dt) / 1000;
    }
    // gravity is fixed to the room, so as the tube turns it swings round the cell's own frame
    const ga = Math.PI / 2 + this.phi;
    this.world.gravity = new Pt(Math.cos(ga) * G, Math.sin(ga) * G);
    // a nudge to a few pieces now and then keeps a settled heap from going dead
    if ((this.sinceKick += dt) > 2400 && this.pieces.length) {
      this.sinceKick = 0;
      for (let i = 0; i < 3; i++) {
        const pc = this.pieces[Math.floor(Num.randomRange(0, this.pieces.length))]!;
        const a = Num.randomRange(0, Math.PI * 2);
        const k = Num.randomRange(2, 4.5);
        if (pc.bead) pc.bead.hit(Math.cos(a) * k, Math.sin(a) * k);
        else for (const p of pc.body as unknown as Particle[]) p.hit(Math.cos(a) * k, Math.sin(a) * k);
      }
    }
    this.world.update(dt);
    holdInside(this.particles());
  }

  /** The piece's centre and bounding radius. */
  bounds(pc: Piece): { x: number; y: number; r: number } {
    if (pc.bead) return { x: pc.bead.x, y: pc.bead.y, r: pc.r };
    const ps = pc.body as unknown as Particle[];
    let x = 0;
    let y = 0;
    for (const p of ps) {
      x += p.x;
      y += p.y;
    }
    x /= ps.length;
    y /= ps.length;
    let r = 0;
    for (const p of ps) r = Math.max(r, Math.hypot(p.x - x, p.y - y));
    return { x, y, r };
  }

  /** A piece as a polygon: beads are 12-gons, shards are their body's vertices. */
  shape(pc: Piece): Group {
    if (pc.bead) return Create.radialPts(pc.bead, pc.r, BEAD_SIDES, 0);
    return Group.fromPtArray((pc.body as unknown as Particle[]).map((p) => new Pt(p.x, p.y)));
  }

  /** Every piece as a polygon, for the raw view. */
  all(): Cut[] {
    return this.pieces.map((pc) => ({ ring: this.shape(pc), tone: pc.tone }));
  }

  /**
   * What the wedge sees: pieces wholly inside as they are, pieces straddling an edge cut with
   * Path.intersect (at most MAX_PIECES cuts, once per frame), pieces outside skipped.
   */
  cuts(w: Wedge): Cut[] {
    const out: Cut[] = [];
    for (const pc of this.pieces) {
      const b = this.bounds(pc);
      const side = classify(w, b.x, b.y, b.r);
      if (side === 'outside') continue;
      const ring = this.shape(pc);
      if (side === 'inside') out.push({ ring, tone: pc.tone });
      else for (const piece of clipToWedge(w, ring)) out.push({ ring: piece, tone: pc.tone });
    }
    return out;
  }
}
