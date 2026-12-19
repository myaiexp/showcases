// Levels: move budgets, goals and sand layouts, six handmade then endless generated ones (no Phaser)
import { H, W } from './board.ts';
import { makeRng } from './rng.ts';
import type { Turn } from './turn.ts';

export type Goal = { type: 'collect'; kind: number; n: number } | { type: 'sand'; n: number };

export interface Level {
  n: number;
  name: string;
  moves: number;
  goals: Goal[];
  sand: number[];
  /** Seeds the opening board of a level. */
  seed: number;
}

export interface Progress {
  movesLeft: number;
  score: number;
  collected: number[];
  sandBroken: number;
}

const cell = (x: number, y: number): number => y * W + x;
const all = (f: (x: number, y: number) => boolean): number[] => {
  const out: number[] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (f(x, y)) out.push(cell(x, y));
  return out;
};

/** Sand layouts: a block in the middle, a checker, a ring, columns. */
const SAND = {
  none: [] as number[],
  core: all((x, y) => x >= 2 && x <= 5 && y >= 2 && y <= 5),
  checker: all((x, y) => (x + y) % 2 === 0 && y >= 1 && y <= 6),
  ring: all((x, y) => x === 0 || y === 0 || x === W - 1 || y === H - 1),
  stripes: all((x) => x % 3 === 1),
  wide: all((x, y) => y >= 2 && y <= 5),
};

const HANDMADE: Omit<Level, 'n' | 'seed'>[] = [
  { name: 'Shallows', moves: 18, goals: [{ type: 'collect', kind: 3, n: 14 }], sand: SAND.none },
  { name: 'Tide line', moves: 20, goals: [{ type: 'collect', kind: 1, n: 14 }, { type: 'collect', kind: 5, n: 10 }], sand: SAND.none },
  { name: 'Sandbar', moves: 22, goals: [{ type: 'sand', n: SAND.core.length }], sand: SAND.core },
  { name: 'Anemone bed', moves: 24, goals: [{ type: 'collect', kind: 4, n: 16 }, { type: 'sand', n: SAND.stripes.length }], sand: SAND.stripes },
  { name: 'Chequer flats', moves: 24, goals: [{ type: 'sand', n: SAND.checker.length }, { type: 'collect', kind: 0, n: 12 }], sand: SAND.checker },
  { name: 'Deep ring', moves: 26, goals: [{ type: 'sand', n: SAND.ring.length }, { type: 'collect', kind: 2, n: 12 }, { type: 'collect', kind: 3, n: 12 }], sand: SAND.ring },
];

/** Levels 1-6 are handmade; from 7 on they are generated from the level number, forever. */
export function levelFor(n: number): Level {
  const hand = HANDMADE[n - 1];
  if (hand) return { ...hand, n, seed: 1000 + n * 77 };
  const rng = makeRng(n * 9973);
  const layouts = [SAND.wide, SAND.ring, SAND.checker, SAND.core, SAND.stripes];
  const sand = layouts[rng.int(layouts.length)]!;
  const k = Math.min(n - 6, 10);
  const first = rng.int(6);
  const second = (first + 1 + rng.int(5)) % 6;
  return {
    n,
    name: `Open water ${n - 6}`,
    moves: Math.min(24 + k, 32),
    goals: [
      { type: 'collect', kind: first, n: 12 + k },
      { type: 'collect', kind: second, n: 10 + k },
      { type: 'sand', n: sand.length },
    ],
    sand,
    seed: 1000 + n * 77,
  };
}

export function startProgress(level: Level, score = 0): Progress {
  return { movesLeft: level.moves, score, collected: [0, 0, 0, 0, 0, 0], sandBroken: 0 };
}

/** Spends a move and tallies what the turn collected and scored. */
export function applyTurn(p: Progress, turn: Turn): Progress {
  const next: Progress = { ...p, collected: [...p.collected], movesLeft: p.movesLeft - 1 };
  for (const s of turn.steps) {
    next.score += s.clear.points;
    next.sandBroken += s.clear.sandBroken.length;
    s.clear.counts.forEach((n, k) => (next.collected[k]! += n));
  }
  return next;
}

export function goalValue(g: Goal, p: Progress): number {
  return Math.min(g.n, g.type === 'collect' ? p.collected[g.kind]! : p.sandBroken);
}

export type Status = 'play' | 'won' | 'lost';

export function status(level: Level, p: Progress): Status {
  if (level.goals.every((g) => goalValue(g, p) >= g.n)) return 'won';
  return p.movesLeft <= 0 ? 'lost' : 'play';
}

/** Points for moves left over when a level is cleared. */
export const winBonus = (p: Progress): number => p.movesLeft * 40;
