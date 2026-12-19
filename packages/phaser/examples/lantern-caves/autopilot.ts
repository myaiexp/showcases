// The autopilot: tours the crystals along the generator's hops, takes oil when low, then rides the lift
import type { Cave } from './cave.ts';
import { AIR, isStand, routeTo, search, tileAt, type Step } from './reach.ts';
import { NONE, TILE, type Intent } from './rules.ts';

export interface Memo {
  route: Step[];
  /** Index of the step being walked to. */
  i: number;
  /** The cell index the route ends in, or -1. */
  target: number;
  replan: boolean;
  stuck: number;
  lastX: number;
}

export const newMemo = (): Memo => ({ route: [], i: 1, target: -1, replan: true, stuck: 0, lastX: 0 });

export interface PilotView {
  cave: Cave;
  x: number;
  /** The y of the soles of the feet. */
  feet: number;
  vy: number;
  grounded: boolean;
  /** 0..100 */
  oil: number;
  got: boolean[];
  /** Oil left in each lamp. */
  stock: number[];
  open: boolean;
  dt: number;
  memo: Memo;
}

const OUT: Intent = { dir: 0, jump: false };
const LOW_OIL = 40;
const FULL_OIL = 96;

function choose(v: PilotView, here: number): number {
  const { cave } = v;
  const g = cave.grid;
  const s = search(cave.graph, here);
  const idx = (c: { x: number; y: number }): number => c.y * g.w + c.x;
  const nearest = (cells: { x: number; y: number }[], ok: (i: number) => boolean): number => {
    let best = -1;
    cells.forEach((c, i) => {
      const d = s.dist[idx(c)]!;
      if (ok(i) && d >= 0 && (best < 0 || d < s.dist[best]!)) best = idx(c);
    });
    return best;
  };
  if (v.open) return idx(cave.lift);
  if (v.oil < LOW_OIL) {
    const lamp = nearest(cave.lamps, (i) => (v.stock[i] ?? 0) > 0);
    if (lamp >= 0) return lamp;
  }
  const crystal = nearest(cave.crystals, (i) => !v.got[i]);
  return crystal >= 0 ? crystal : idx(cave.lift);
}

/** The y the feet must be above before drifting from `a` toward the higher `b`: the top of the lowest rock in the way. */
function liftOver(cave: Cave, a: Step, b: Step): number {
  const sgn = Math.sign(b.x - a.x);
  let top = (b.y + 1) * TILE;
  for (let x = a.x + sgn; x !== b.x + sgn; x += sgn) {
    for (let y = b.y; y <= a.y; y++) if (tileAt(cave.grid, x, y) !== AIR) top = Math.min(top, y * TILE);
  }
  return top;
}

export function think(v: PilotView): Intent {
  const m = v.memo;
  const { cave } = v;
  const g = cave.grid;
  const cy = Math.floor((v.feet - 1) / TILE);
  let cx = Math.floor(v.x / TILE);
  // Standing on an edge with the centre over a gap: the cell that holds you up counts.
  if (v.grounded && !isStand(g, cx, cy)) cx += v.x - cx * TILE < TILE / 2 ? -1 : 1;
  const here = cy * g.w + cx;
  const onNode = v.grounded && isStand(g, cx, cy);
  if (onNode && m.route.length) {
    const k = m.route.findIndex((s, j) => j >= m.i - 1 && s.y * g.w + s.x === here);
    if (k >= 0) m.i = Math.max(m.i, k + 1);
    else m.replan = true;
    if (m.i >= m.route.length) m.replan = true;
  }
  if (m.target === here && cave.lamps.some((l) => l.y * g.w + l.x === here)) {
    const k = cave.lamps.findIndex((l) => l.y * g.w + l.x === here);
    if (v.oil < FULL_OIL && (v.stock[k] ?? 0) > 0) return NONE;
  }
  const tk = cave.crystals.findIndex((c) => c.y * g.w + c.x === m.target);
  if (tk >= 0 && v.got[tk]) m.replan = true;
  if (m.replan && onNode) {
    m.target = choose(v, here);
    m.route = routeTo(cave.graph, search(cave.graph, here), m.target);
    m.i = 1;
    m.replan = false;
    m.stuck = 0;
  }
  const step = m.route[m.i];
  if (!step) return NONE;
  const prev = m.route[m.i - 1] ?? step;
  const dx = (step.x + 0.5) * TILE - v.x;
  const out = OUT;
  out.dir = Math.abs(dx) < 3 ? 0 : Math.sign(dx);
  out.jump = false;
  if (step.kind === 'jump') {
    const sgn = Math.sign(step.x - prev.x) || 1;
    const centre = (prev.x + 0.5) * TILE;
    if (prev.y > step.y) {
      // A climb: rise straight up the shaft, and drift over only once the feet clear every rock the
      // body would brush on the way (a descending miner is past that and just heads for the target).
      const clear = v.vy > 0 || v.feet <= liftOver(cave, prev, step) - 2;
      const aim = clear ? (step.x + 0.5) * TILE : centre;
      out.dir = Math.abs(aim - v.x) < 3 ? 0 : Math.sign(aim - v.x);
      out.jump = v.grounded ? Math.abs(v.x - centre) <= 5 : v.vy < 0;
    } else if (v.grounded) {
      // A hop across: run to the edge and leave from it.
      out.dir = sgn;
      out.jump = (v.x - centre) * sgn >= 7;
    } else out.jump = v.vy < 0;
  }
  if (v.grounded && out.dir !== 0 && !out.jump && Math.abs(v.x - m.lastX) < 0.4 * v.dt * 60) m.stuck += v.dt;
  else m.stuck = 0;
  m.lastX = v.x;
  if (m.stuck > 1.2) {
    m.replan = true;
    m.stuck = 0;
    out.jump = true;
  }
  return out;
}
