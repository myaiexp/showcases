// Hedgerow's waves: the beetle types and what wave n sends, when
export type BugKind = 'leaf' | 'armour' | 'dash';

export interface BugType {
  hp: number;
  /** Walking speed along the path, px per second. */
  speed: number;
  /** Taken off every thorn hit (a hit always does at least 1). */
  armour: number;
  reward: number;
  /** Lives lost when it reaches the vegetable patch. */
  bite: number;
}

export const BUGS: Record<BugKind, BugType> = {
  leaf: { hp: 10, speed: 52, armour: 0, reward: 6, bite: 1 },
  armour: { hp: 38, speed: 34, armour: 2, reward: 14, bite: 2 },
  dash: { hp: 7, speed: 92, armour: 0, reward: 8, bite: 1 },
};

export interface Spawn {
  kind: BugKind;
  hp: number;
  speed: number;
  /** Seconds after the wave starts. */
  at: number;
}

/** Health grows by this factor each wave. */
export const HP_GROWTH = 1.17;

const hpFactor = (n: number): number => HP_GROWTH ** (n - 1);
const speedFactor = (n: number): number => Math.min(1.45, 1 + 0.02 * (n - 1));

/** The beetles wave `n` (1, 2, …) sends, in spawn order. */
export function wave(n: number): Spawn[] {
  const count = Math.min(36, 5 + 2 * n);
  const gap = Math.max(0.55, 1.5 - 0.05 * n);
  const out: Spawn[] = [];
  let at = 0;
  for (let i = 0; i < count; i++) {
    const kind: BugKind = n >= 3 && i % 5 === 4 ? 'armour' : n >= 2 && i % 4 === 2 ? 'dash' : 'leaf';
    const t = BUGS[kind];
    out.push({ kind, hp: Math.round(t.hp * hpFactor(n)), speed: t.speed * speedFactor(n), at });
    at += kind === 'dash' ? gap * 0.6 : kind === 'armour' ? gap * 1.4 : gap;
  }
  return out;
}

export const totalHp = (n: number): number => wave(n).reduce((s, b) => s + b.hp, 0);
