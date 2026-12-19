// Hedgerow's three defenders: costs, upgrade prices and what each level does
export type Kind = 'thorn' | 'honey' | 'gust';
export const KINDS: Kind[] = ['thorn', 'honey', 'gust'];
export const MAX_LEVEL = 2;

export interface Stat {
  /** Reach of the range circle, world units. */
  range: number;
  /** Seconds between shots (thorn) or gusts (gust); unused by the honey pot. */
  every: number;
  /** Damage per thorn hit (armour is taken off it). */
  damage: number;
  /** Speed multiplier for beetles inside the circle (honey pot): 1 is no slow. */
  slow: number;
  /** Distance a gust pushes beetles back along the path, px. */
  push: number;
}

export interface Def {
  name: string;
  blurb: string;
  cost: number;
  /** Price of level 1 and level 2. */
  upgrades: [number, number];
  levels: [Stat, Stat, Stat];
}

const none = { every: 0, damage: 0, slow: 1, push: 0 };

export const DEFS: Record<Kind, Def> = {
  thorn: {
    name: 'Thorn bush',
    blurb: 'Fast single shots',
    cost: 50,
    upgrades: [40, 70],
    levels: [
      { ...none, range: 118, every: 0.62, damage: 4 },
      { ...none, range: 132, every: 0.46, damage: 5 },
      { ...none, range: 148, every: 0.32, damage: 7 },
    ],
  },
  honey: {
    name: 'Honey pot',
    blurb: 'Slows beetles nearby',
    cost: 60,
    upgrades: [50, 80],
    levels: [
      { ...none, range: 96, slow: 0.55 },
      { ...none, range: 110, slow: 0.42 },
      { ...none, range: 124, slow: 0.3 },
    ],
  },
  gust: {
    name: 'Gust flower',
    blurb: 'Blows beetles back',
    cost: 70,
    upgrades: [55, 90],
    levels: [
      { ...none, range: 100, every: 3.6, push: 40 },
      { ...none, range: 112, every: 3.0, push: 62 },
      { ...none, range: 126, every: 2.4, push: 88 },
    ],
  },
};

export const statOf = (kind: Kind, level: number): Stat => DEFS[kind].levels[Math.min(MAX_LEVEL, Math.max(0, level))]!;
