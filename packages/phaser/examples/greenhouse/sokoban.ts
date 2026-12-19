// Greenhouse rules: parse a map, step and push, undo, win check (no Phaser)

export type Dir = 'U' | 'D' | 'L' | 'R';
export const DIRS: readonly Dir[] = ['U', 'D', 'L', 'R'];
export const DELTA: Record<Dir, { dx: number; dy: number }> = {
  U: { dx: 0, dy: -1 },
  D: { dx: 0, dy: 1 },
  L: { dx: -1, dy: 0 },
  R: { dx: 1, dy: 0 },
};

/** The fixed part of a level: its size and which cells are floor, wall and target. */
export interface Layout {
  w: number;
  h: number;
  /** '#' wall, ' ' outside the glasshouse, '-' floor (targets count as floor). */
  wall: boolean[];
  floor: boolean[];
  target: boolean[];
}

export interface Push {
  /** Index into `pots` of the pot that moved. */
  pot: number;
  from: number;
  to: number;
}

/** An immutable state: `prev` links back to the state before the last step, so undo is exact. */
export interface State {
  layout: Layout;
  player: number;
  pots: readonly number[];
  moves: number;
  pushes: number;
  dir: Dir | null;
  push: Push | null;
  prev: State | null;
}

/**
 * Map characters: `#` wall, `-` floor, ` ` outside, `.` target, `$` pot, `*` pot on target,
 * `@` gardener, `+` gardener on target.
 */
export function parse(map: readonly string[]): State {
  const h = map.length;
  const w = Math.max(...map.map((r) => r.length));
  const wall: boolean[] = [];
  const floor: boolean[] = [];
  const target: boolean[] = [];
  const pots: number[] = [];
  let player = -1;
  for (let y = 0; y < h; y++) {
    const row = map[y]!.padEnd(w, ' ');
    for (let x = 0; x < w; x++) {
      const c = row[x]!;
      const i = y * w + x;
      wall.push(c === '#');
      floor.push(c !== '#' && c !== ' ');
      target.push(c === '.' || c === '*' || c === '+');
      if (c === '$' || c === '*') pots.push(i);
      if (c === '@' || c === '+') player = i;
    }
  }
  if (player < 0) throw new Error('map has no gardener');
  return { layout: { w, h, wall, floor, target }, player, pots, moves: 0, pushes: 0, dir: null, push: null, prev: null };
}

/** The cell one step from `i` in `d`, or -1 off the grid. */
export function neighbour(l: Layout, i: number, d: Dir): number {
  const x = (i % l.w) + DELTA[d].dx;
  const y = Math.floor(i / l.w) + DELTA[d].dy;
  return x < 0 || y < 0 || x >= l.w || y >= l.h ? -1 : y * l.w + x;
}

export const potAt = (s: State, i: number): number => s.pots.indexOf(i);

/** One step. Null when a wall blocks the gardener, or a pot would go into a wall or another pot. */
export function step(s: State, d: Dir): State | null {
  const l = s.layout;
  const to = neighbour(l, s.player, d);
  if (to < 0 || !l.floor[to]) return null;
  const p = potAt(s, to);
  if (p < 0) return { ...s, player: to, moves: s.moves + 1, dir: d, push: null, prev: s };
  const beyond = neighbour(l, to, d);
  if (beyond < 0 || !l.floor[beyond] || potAt(s, beyond) >= 0) return null;
  const pots = s.pots.slice();
  pots[p] = beyond;
  return {
    ...s,
    player: to,
    pots,
    moves: s.moves + 1,
    pushes: s.pushes + 1,
    dir: d,
    push: { pot: p, from: to, to: beyond },
    prev: s,
  };
}

/** The state before the last step (the same object), or null at the start. */
export const undo = (s: State): State | null => s.prev;

export const isSolved = (s: State): boolean => s.pots.every((p) => s.layout.target[p]);

/** How many pots sit on a target. */
export const potsHome = (s: State): number => s.pots.filter((p) => s.layout.target[p]).length;

/** The first state of the chain (a restart). */
export function root(s: State): State {
  let c = s;
  while (c.prev) c = c.prev;
  return c;
}

/** Steps through `dirs` in turn; null if any is refused (for replays and tests). */
export function play(s: State, dirs: readonly Dir[]): State | null {
  let c: State | null = s;
  for (const d of dirs) {
    c = c && step(c, d);
    if (!c) return null;
  }
  return c;
}
