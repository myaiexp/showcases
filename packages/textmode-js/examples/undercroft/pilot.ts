// Walking aids: breadth-first paths over what the hero has seen, and the card's autopilot
import { DIRS, idx, inside, tileAt, walkable, type Point } from './dungeon.ts';
import { monsterAt, type Game } from './game.ts';

/** The shortest walk (cells after the start) to the nearest cell `goal` accepts, over seen ground. */
export function pathWhere(g: Game, goal: (x: number, y: number) => boolean, limit = 400): Point[] | null {
  const f = g.floor;
  const from = new Int32Array(f.w * f.h).fill(-2);
  const start = idx(f, g.x, g.y);
  from[start] = -1;
  const queue = [start];
  for (let head = 0; head < queue.length && head < limit * 8; head++) {
    const cur = queue[head]!;
    const cx = cur % f.w;
    const cy = (cur / f.w) | 0;
    if (cur !== start && goal(cx, cy)) {
      const path: Point[] = [];
      for (let c = cur; c !== start; c = from[c]!) path.push({ x: c % f.w, y: (c / f.w) | 0 });
      return path.reverse();
    }
    for (const d of DIRS) {
      const nx = cx + d.x;
      const ny = cy + d.y;
      if (!inside(f, nx, ny) || from[idx(f, nx, ny)] !== -2) continue;
      if (!g.seen[idx(f, nx, ny)] || !walkable(tileAt(f, nx, ny))) continue;
      // A wanderer in the way does not stop the search: stepping into it is an attack.
      from[idx(f, nx, ny)] = cur;
      queue.push(idx(f, nx, ny));
    }
  }
  return null;
}

export const pathTo = (g: Game, to: Point): Path | null =>
  g.seen[idx(g.floor, to.x, to.y)] && (walkable(tileAt(g.floor, to.x, to.y)) || monsterAt(g, to.x, to.y))
    ? pathWhere(g, (x, y) => x === to.x && y === to.y)
    : null;
type Path = Point[];

/** A seen walkable cell with an unseen neighbour: the edge of what the hero knows. */
function isFrontier(g: Game, x: number, y: number): boolean {
  return DIRS.some((d) => inside(g.floor, x + d.x, y + d.y) && !g.seen[idx(g.floor, x + d.x, y + d.y)]);
}

/**
 * The autopilot: strike what is adjacent, take gold in sight, explore, then the stair. It keeps its
 * chosen frontier until it is reached or no longer one, so two equally near edges cannot make it dither.
 */
export function createPilot(): { next(g: Game): Point | null } {
  let goal: Point | null = null;
  let depth = 0;
  return {
    next(g) {
      for (const d of DIRS) {
        const m = monsterAt(g, g.x + d.x, g.y + d.y);
        if (m) return { x: m.x, y: m.y };
      }
      const f = g.floor;
      if (depth !== g.depth) {
        goal = null;
        depth = g.depth;
      }
      const gold = pathWhere(g, (x, y) => g.goldAt.has(idx(f, x, y)), 14);
      if (gold) return gold[0]!;
      const stair = pathWhere(g, (x, y) => x === f.stair.x && y === f.stair.y);
      if (g.floorTurns > 320 && stair) return stair[0]!;
      if (goal && !(isFrontier(g, goal.x, goal.y) && (goal.x !== g.x || goal.y !== g.y))) goal = null;
      let path = goal ? pathWhere(g, (x, y) => x === goal!.x && y === goal!.y) : null;
      if (!path) {
        path = pathWhere(g, (x, y) => isFrontier(g, x, y));
        goal = path ? path[path.length - 1]! : null;
      }
      if (path) return path[0]!;
      return stair ? stair[0]! : null;
    },
  };
}
