// Undercroft floor generator: seeded rooms joined by corridors, doors, wall braziers, gold, a stair and wanderers
export const WALL = 0;
export const FLOOR = 1;
export const DOOR = 2;
export const STAIR = 3;
export const BRAZIER = 4;

export type MonsterKind = 'r' | 'g' | 's';
export interface Point {
  x: number;
  y: number;
}
export interface Room extends Point {
  w: number;
  h: number;
}
export interface Floor {
  w: number;
  h: number;
  /** Row-major tile ids. */
  tiles: Uint8Array;
  rooms: Room[];
  start: Point;
  stair: Point;
  braziers: Point[];
  gold: (Point & { amount: number })[];
  wanderers: (Point & { kind: MonsterKind })[];
}

/** A small seeded stream (mulberry32): the same seed rolls the same floor in node and in the browser. */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const idx = (f: { w: number }, x: number, y: number): number => y * f.w + x;
export const inside = (f: { w: number; h: number }, x: number, y: number): boolean => x >= 0 && y >= 0 && x < f.w && y < f.h;
export const tileAt = (f: Floor, x: number, y: number): number => (inside(f, x, y) ? f.tiles[idx(f, x, y)]! : WALL);
export const walkable = (tile: number): boolean => tile === FLOOR || tile === DOOR || tile === STAIR;
export const DIRS: readonly Point[] = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
];

const between = (rng: () => number, lo: number, hi: number): number => lo + Math.floor(rng() * (hi - lo + 1));
const centre = (r: Room): Point => ({ x: r.x + (r.w >> 1), y: r.y + (r.h >> 1) });

/** Rooms at random spots that keep a two-cell gap from each other. */
function placeRooms(rng: () => number, w: number, h: number, want: number): Room[] {
  const rooms: Room[] = [];
  for (let tries = 0; tries < 400 && rooms.length < want; tries++) {
    const rw = between(rng, 5, 12);
    const rh = between(rng, 4, 8);
    const r: Room = { x: between(rng, 2, w - rw - 3), y: between(rng, 2, h - rh - 3), w: rw, h: rh };
    const clash = rooms.some((o) => r.x - 3 < o.x + o.w && r.x + r.w + 3 > o.x && r.y - 3 < o.y + o.h && r.y + r.h + 3 > o.y);
    if (!clash) rooms.push(r);
  }
  return rooms;
}

function carve(f: Floor, x: number, y: number): void {
  if (x > 0 && y > 0 && x < f.w - 1 && y < f.h - 1 && f.tiles[idx(f, x, y)] === WALL) f.tiles[idx(f, x, y)] = FLOOR;
}

/** An L-shaped corridor, horizontal first or vertical first. */
function corridor(f: Floor, a: Point, b: Point, horizontalFirst: boolean): void {
  const hv = (from: Point, to: Point): void => {
    for (let x = Math.min(from.x, to.x); x <= Math.max(from.x, to.x); x++) carve(f, x, from.y);
  };
  const vv = (from: Point, to: Point): void => {
    for (let y = Math.min(from.y, to.y); y <= Math.max(from.y, to.y); y++) carve(f, from.x, y);
  };
  if (horizontalFirst) (hv(a, b), vv({ x: b.x, y: a.y }, b));
  else (vv(a, b), hv({ x: a.x, y: b.y }, b));
}

const inRing = (r: Room, x: number, y: number): boolean =>
  x >= r.x - 1 && x <= r.x + r.w && y >= r.y - 1 && y <= r.y + r.h && (x < r.x || x >= r.x + r.w || y < r.y || y >= r.y + r.h);

/** Where a corridor cuts through a room's wall ring it leaves a doorway: a door when both sides are wall. */
function placeDoors(f: Floor): void {
  for (const r of f.rooms) {
    for (let y = r.y - 1; y <= r.y + r.h; y++) {
      for (let x = r.x - 1; x <= r.x + r.w; x++) {
        if (!inRing(r, x, y) || tileAt(f, x, y) !== FLOOR) continue;
        const sideways = tileAt(f, x - 1, y) === WALL && tileAt(f, x + 1, y) === WALL;
        const lengthways = tileAt(f, x, y - 1) === WALL && tileAt(f, x, y + 1) === WALL;
        if (sideways !== lengthways) f.tiles[idx(f, x, y)] = DOOR;
      }
    }
  }
}

/** Wall cells on a room's ring, between two walls, facing the room's floor: a niche for a brazier. */
function brazierSpots(f: Floor, r: Room): Point[] {
  const spots: Point[] = [];
  for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
    spots.push({ x, y: r.y - 1 }, { x, y: r.y + r.h });
  }
  for (let y = r.y + 1; y < r.y + r.h - 1; y++) {
    spots.push({ x: r.x - 1, y }, { x: r.x + r.w, y });
  }
  return spots.filter((p) => tileAt(f, p.x, p.y) === WALL && [-1, 0, 1].every((d) => tileAt(f, p.x + d, p.y) !== DOOR && tileAt(f, p.x, p.y + d) !== DOOR));
}

/** Walkable distance from `from` to every reachable cell (-1 elsewhere). */
export function distances(f: Floor, from: Point): Int16Array {
  const dist = new Int16Array(f.w * f.h).fill(-1);
  const queue = [idx(f, from.x, from.y)];
  dist[queue[0]!] = 0;
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head]!;
    const cx = cur % f.w;
    const cy = (cur / f.w) | 0;
    for (const d of DIRS) {
      const nx = cx + d.x;
      const ny = cy + d.y;
      if (!inside(f, nx, ny) || !walkable(f.tiles[idx(f, nx, ny)]!) || dist[idx(f, nx, ny)] !== -1) continue;
      dist[idx(f, nx, ny)] = dist[cur]! + 1;
      queue.push(idx(f, nx, ny));
    }
  }
  return dist;
}

/** Every cell a walker can reach from `from`, as a sorted list of cell indices. */
export function reachable(f: Floor, from: Point): number[] {
  const dist = distances(f, from);
  return [...dist.keys()].filter((i) => dist[i]! >= 0);
}

/** Every walkable cell of the floor, as a sorted list of cell indices. */
export function allFloorCells(f: Floor): number[] {
  return [...f.tiles.keys()].filter((i) => walkable(f.tiles[i]!));
}

const KINDS: MonsterKind[][] = [['r'], ['r', 'r', 's'], ['r', 's', 'g'], ['r', 's', 'g', 'g']];

/** One floor of the crypt. The same seed and depth always give the same floor. */
export function generateFloor(seed: number, w = 72, h = 44, depth = 1): Floor {
  const rng = createRng(seed * 7919 + depth * 104729);
  const f: Floor = {
    w, h,
    tiles: new Uint8Array(w * h),
    rooms: placeRooms(rng, w, h, between(rng, 8, 11)),
    start: { x: 0, y: 0 }, stair: { x: 0, y: 0 },
    braziers: [], gold: [], wanderers: [],
  };
  // Order the rooms left to right so the chain of corridors reads as a walk through the crypt.
  f.rooms.sort((a, b) => a.x - b.x);
  for (const r of f.rooms) {
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) f.tiles[idx(f, x, y)] = FLOOR;
  }
  for (let i = 1; i < f.rooms.length; i++) corridor(f, centre(f.rooms[i - 1]!), centre(f.rooms[i]!), rng() < 0.5);
  // A few extra links make loops, so the crypt is not one long chain.
  for (let i = 0; i < 3; i++) {
    const a = between(rng, 0, f.rooms.length - 1);
    const b = between(rng, 0, f.rooms.length - 1);
    if (a !== b) corridor(f, centre(f.rooms[a]!), centre(f.rooms[b]!), rng() < 0.5);
  }
  placeDoors(f);

  const first = f.rooms[0]!;
  f.start = centre(first);
  const dist = distances(f, f.start);
  // The stair goes in the room whose middle is the longest walk from the start.
  let far = f.rooms[f.rooms.length - 1]!;
  for (const r of f.rooms) if (dist[idx(f, centre(r).x, centre(r).y)]! > dist[idx(f, centre(far).x, centre(far).y)]!) far = r;
  f.stair = centre(far);
  f.tiles[idx(f, f.stair.x, f.stair.y)] = STAIR;

  for (const r of f.rooms) {
    const spots = brazierSpots(f, r).sort(() => rng() - 0.5);
    for (const p of spots.slice(0, between(rng, 0, 2))) {
      f.tiles[idx(f, p.x, p.y)] = BRAZIER;
      f.braziers.push(p);
    }
  }
  if (f.braziers.length < 3) {
    for (const p of brazierSpots(f, first).slice(0, 3 - f.braziers.length)) (f.tiles[idx(f, p.x, p.y)] = BRAZIER, f.braziers.push(p));
  }

  const taken = new Set<number>([idx(f, f.start.x, f.start.y), idx(f, f.stair.x, f.stair.y)]);
  const freeIn = (r: Room): Point => {
    for (let n = 0; n < 40; n++) {
      const p = { x: between(rng, r.x, r.x + r.w - 1), y: between(rng, r.y, r.y + r.h - 1) };
      if (!taken.has(idx(f, p.x, p.y))) return (taken.add(idx(f, p.x, p.y)), p);
    }
    return centre(r);
  };
  const others = f.rooms.slice(1);
  for (let i = 0; i < between(rng, 6, 10); i++) f.gold.push({ ...freeIn(others[i % others.length]!), amount: between(rng, 3, 9) + depth });
  const count = Math.min(6, between(rng, 3, 4) + (depth > 2 ? 1 : 0) + (depth > 5 ? 1 : 0));
  const pool = KINDS[Math.min(KINDS.length - 1, depth - 1)]!;
  for (let i = 0; i < count; i++) {
    const p = freeIn(others[(i * 3 + 1) % others.length]!);
    f.wanderers.push({ ...p, kind: pool[Math.floor(rng() * pool.length)]! });
  }
  return f;
}
