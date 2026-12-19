// The pane: standing shards, strikes that fracture them, loose shards in a World
import { Body, Group, Num, Polygon, Pt, World, type Particle } from 'pts';
import { breakChance, cellsTouching, crackCells, crackSites, cutOne, distanceTo, makeBand, rectBound, sheenOf, type Band } from './fracture-model.ts';

export interface Shard {
  pts: Group;
  c: Pt;
  area: number;
  /** The parts of the shard under the light strips: cut a few per frame after it is made, null till then. */
  sheen: Group[] | null;
}

/** A shard that broke loose: a Body in the world, with what the drawing and the cap need. */
export interface Loose {
  body: Body;
  name: string;
  angle0: number;
  /** Frames spent nearly still: at 45 the shard counts as resting on the floor. */
  calm: number;
  /** 1 while live, falling to 0 once retired; at 0 the body leaves the world. */
  life: number;
  retiring: boolean;
}

interface Strike {
  at: Pt;
  power: number;
  breakR: number;
  loosed: number;
}

interface Job {
  s: Shard;
  strike: Strike;
  cells: Group[];
  i: number;
  pieces: Group[];
}

export interface Layout {
  W: number;
  H: number;
  /** The glass opening, and the floor line loose shards land on. */
  x: number;
  y: number;
  w: number;
  h: number;
  floor: number;
  /** Frame thickness, and the pane's scale for crack radii. */
  frame: number;
  u: number;
}

const SLIDE_MS = 720;
const EXIT_MS = 760;

export function layoutFor(W: number, H: number): Layout {
  const h = H * 0.68;
  const w = Math.min(h * 0.6, W * 0.62);
  const frame = Math.max(8, w * 0.07);
  return { W, H, x: (W - w) / 2, y: H * 0.06 + frame, w, h, floor: H * 0.945, frame, u: w };
}

const centroidOf = (g: Group): Pt => Polygon.centroid(g);

export class Pane {
  layout!: Layout;
  shards: Shard[] = [];
  /** The previous pane while it drops out of the frame after a reglaze. */
  exit: { shards: Shard[]; t: number } | null = null;
  /** 0 to 1 while a fresh pane slides in; strikes wait for 1. */
  slide = 1;
  loose: Loose[] = [];
  world!: World;
  bands: Band[] = [];
  taps = 0;
  private serial = 0;
  private jobs: Job[] = [];
  private busy = new Set<Shard>();
  private unlit = false;

  /** `card` lowers every cap: fewer shards, fewer loose bodies, fewer solver passes. */
  private card: boolean;
  constructor(card: boolean) {
    this.card = card;
  }

  private get mountedCap(): number {
    return this.card ? 120 : 260;
  }
  private get softCap(): number {
    return this.card ? 32 : 48;
  }
  private get hardCap(): number {
    return this.card ? 40 : 60;
  }

  /** Lays the pane out for a space size and glazes it afresh: a resize starts the piece over. */
  resize(W: number, H: number): void {
    this.layout = layoutFor(W, H);
    const l = this.layout;
    this.world = new World(rectBound(0, 0, W, l.floor), 0.985, H * 2.2);
    this.world.damping = 0.35;
    this.world.iterations = this.card ? 1 : 2;
    this.world.substeps = this.card ? 2 : 3;
    this.loose = [];
    this.bands = [makeBand(l.x, l.y, l.w, l.h, 0.18, 0.16), makeBand(l.x, l.y, l.w, l.h, 0.5, 0.05)];
    this.reglaze(true);
  }

  reglaze(instant = false): void {
    const { x, y, w, h } = this.layout;
    this.exit = instant || !this.shards.length ? null : { shards: this.shards, t: 0 };
    this.slide = instant ? 1 : 0;
    this.taps = 0;
    this.jobs = [];
    this.busy.clear();
    this.shards = [this.shard(Group.fromArray([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]))];
  }

  private shard(pts: Group): Shard {
    this.unlit = true;
    return { pts, c: centroidOf(pts), area: Math.abs(Polygon.area(pts)), sheen: null };
  }

  /** Share of the original glass still in the frame, 0 to 1. */
  get intact(): number {
    const { w, h } = this.layout;
    return this.shards.reduce((s, k) => s + k.area, 0) / (w * h);
  }

  /** A point on standing glass, favouring the big pieces: where the ghost aims. */
  pick(): Pt | null {
    const idle = this.shards.filter((s) => !this.busy.has(s));
    const big = idle.sort((a, b) => b.area - a.area).slice(0, Math.max(1, Math.ceil(idle.length * 0.4)));
    const s = big[Math.floor(Num.random() * big.length)];
    return s ? new Pt(s.c) : null;
  }

  /** Cracks cut so far by strikes still being worked, drawn while the glass waits to break. */
  get cracking(): Group[] {
    return this.jobs.flatMap((j) => j.pieces);
  }

  /**
   * A strike at (x, y). The Voronoi cells are made now; the cutting of each shard to them runs a
   * few milliseconds per frame (`work`), nearest the blow first, so the crack visibly spreads
   * and a frame never stalls on a hundred `Path.intersect` calls.
   */
  hit(x: number, y: number, power = 1): boolean {
    if (this.slide < 1 || this.jobs.length >= 24) return false;
    const at = new Pt(x, y);
    if (!this.shards.some((s) => !this.busy.has(s) && Polygon.hasIntersectPoint(s.pts, at))) return false;
    const { u, x: px, y: py, w, h } = this.layout;
    const bound = rectBound(px, py, w, h);
    const cells = crackCells(crackSites(at, bound, u, this.card ? 4 : 5, this.card ? 60 : 80), bound);
    const reach = u * 0.75 * power;
    const minArea = u * u * 0.004;
    const strike: Strike = { at, power, breakR: u * 0.3 * power, loosed: this.card ? 22 : 40 }; // loosed: so one tap cannot flood the world

    const near: { s: Shard; d: number }[] = [];
    for (const s of this.shards) {
      const d = this.busy.has(s) ? Infinity : distanceTo(s.pts, at);
      if (d < reach) near.push({ s, d });
    }
    near.sort((a, b) => a.d - b.d);
    for (const { s } of near) {
      this.busy.add(s);
      this.jobs.push({ s, strike, cells: s.area > minArea ? cellsTouching(s.pts, cells, at) : [], i: 0, pieces: [] });
    }
    this.taps++;
    return true;
  }

  /** Runs queued cuts, then lights new shards, until `ms` of wall time is spent. */
  work(ms: number): void {
    const end = performance.now() + ms;
    while (this.jobs.length && performance.now() < end) {
      const job = this.jobs[0]!;
      if (job.i < job.cells.length) job.pieces.push(...cutOne(job.s.pts, job.cells[job.i++]!));
      else {
        this.jobs.shift();
        this.finish(job);
      }
    }
    if (!this.unlit) return;
    this.unlit = false;
    for (const s of this.shards) {
      if (s.sheen) continue;
      if (performance.now() > end) this.unlit = true;
      else s.sheen = this.bands.flatMap((b) => sheenOf(s.pts, b));
    }
  }

  /** A shard's cuts are all made: swap it for its pieces, and knock the ones nearest the blow loose. */
  private finish(job: Job): void {
    const { s, strike } = job;
    this.busy.delete(s);
    const i = this.shards.indexOf(s);
    if (i < 0) return; // the pane was reglazed while this waited
    let pieces = job.pieces;
    if (pieces.length < 2 || this.shards.length - 1 + pieces.length > this.mountedCap) pieces = [s.pts];
    this.shards.splice(i, 1);
    for (const piece of pieces) {
      const c = centroidOf(piece);
      if (strike.loosed > 0 && Num.random() < breakChance(c.$subtract(strike.at).magnitude(), strike.breakR)) {
        this.detach(piece, c, strike.at, strike.power);
        strike.loosed--;
      } else this.shards.push(piece === s.pts ? s : this.shard(piece));
    }
    this.capLoose();
  }

  private detach(piece: Group, c: Pt, impact: Pt, power: number): void {
    // a hair smaller, so neighbours that were cut from one cell do not start inside each other
    const g = Group.fromPtArray(piece.map((p) => p.$subtract(c).multiply(0.965).add(c)));
    const body = Body.fromGroup(g, 1);
    const name = `s${this.serial++}`;
    const kick = this.layout.u * 0.045 * power;
    for (const p of body as unknown as Particle[]) {
      const away = p.$subtract(impact);
      const d = away.magnitude() || 1;
      // nearer vertices get more, so a shard spins as well as flies
      const m = (kick / (1 + d / (this.layout.u * 0.6))) * Num.randomRange(0.75, 1.25);
      p.hit(away.divide(d).multiply(m).add(0, -m * 0.3));
    }
    const first = body[0]!;
    this.world.add(body, name);
    this.loose.push({ body, name, angle0: Math.atan2(first.y - c.y, first.x - c.x), calm: 0, life: 1, retiring: false });
  }

  /** Resting shards fade first once more than the soft cap are live; the hard cap drops the oldest. */
  private capLoose(): void {
    const live = this.loose.filter((l) => !l.retiring);
    let over = live.length - this.softCap;
    for (const l of live) {
      if (over <= 0) break;
      if (l.calm >= 45) {
        l.retiring = true;
        over--;
      }
    }
    for (const l of live) {
      if (over <= 0) break;
      if (!l.retiring) {
        l.retiring = true;
        over--;
      }
    }
    while (this.loose.length > this.hardCap) this.drop(this.loose[0]!);
  }

  private drop(l: Loose): void {
    this.world.removeBody(l.name);
    this.loose.splice(this.loose.indexOf(l), 1);
  }

  step(ms: number): void {
    if (this.slide < 1) this.slide = Math.min(1, this.slide + ms / SLIDE_MS);
    if (this.exit && (this.exit.t += ms) > EXIT_MS) this.exit = null;
    this.work(this.card ? 5 : 7);
    this.world.update(ms);
    for (const l of [...this.loose]) {
      if (l.retiring && (l.life -= ms / 700) <= 0) {
        this.drop(l);
        continue;
      }
      let speed = 0;
      for (const p of l.body as unknown as Particle[]) speed += p.changed.magnitude();
      l.calm = speed / l.body.length < 0.4 ? l.calm + 1 : 0;
    }
  }
}
