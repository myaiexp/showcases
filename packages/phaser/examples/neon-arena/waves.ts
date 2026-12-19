// Wave composition by number and a seeded spawn plan (no Phaser, tested in node)
export type Kind = 'drifter' | 'splitter' | 'dasher' | 'turret';

export interface Group {
  kind: Kind;
  count: number;
}

export interface Spawn {
  /** Milliseconds after the wave starts. */
  t: number;
  /** Portal index (0..portals-1); for a turret, its slot on the turret ring. */
  portal: number;
  kind: Kind;
}

/** What each kind costs in a wave's budget. */
export const COST: Record<Kind, number> = { drifter: 1, splitter: 3, dasher: 3, turret: 6 };

export const MAX_TURRETS = 10;

/** Small seeded generator (mulberry32): same seed, same sequence. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Total cost of wave n (n >= 1); strictly grows with n. */
export function budget(n: number): number {
  return 16 + 5 * n + Math.floor((n * n) / 4);
}

/** Turrets guard every fifth wave: a ring of them, more as the waves go on. */
export function turretCount(n: number): number {
  if (n % 5 !== 0) return 0;
  return Math.min(MAX_TURRETS, 2 + n / 5, Math.floor(budget(n) / 10));
}

/**
 * The enemies of wave n as groups. Splitters join from wave 2, dashers from wave 3, and the
 * rest of the budget (after any turrets) is drifters, so the costs always add up to `budget(n)`.
 */
export function waveSpec(n: number, seed: number): Group[] {
  const rand = rng(seed * 7919 + n * 104729);
  let left = budget(n);
  const turrets = turretCount(n);
  left -= turrets * COST.turret;
  let splitters = 0;
  let dashers = 0;
  const shareOf = (): number => 0.15 + rand() * 0.2;
  if (n >= 2) splitters = Math.max(1, Math.floor((left * shareOf()) / COST.splitter));
  left -= splitters * COST.splitter;
  if (n >= 3) dashers = Math.max(1, Math.floor((left * shareOf()) / COST.dasher));
  left -= dashers * COST.dasher;
  const out: Group[] = [{ kind: 'drifter', count: left }];
  if (splitters > 0) out.push({ kind: 'splitter', count: splitters });
  if (dashers > 0) out.push({ kind: 'dasher', count: dashers });
  if (turrets > 0) out.push({ kind: 'turret', count: turrets });
  return out;
}

/** Seconds of the spawning phase of wave n, in ms. */
export function spread(n: number): number {
  return Math.min(24000, 4000 + n * 600);
}

/**
 * When and where each enemy of wave n appears, sorted by time. Mobile enemies arrive in small
 * clusters at one portal; turrets take the ring slots in order, a quarter second apart.
 */
export function spawnPlan(n: number, seed: number, portals: number): Spawn[] {
  const rand = rng(seed * 31337 + n * 7);
  const plan: Spawn[] = [];
  const span = spread(n);
  const mobile: Kind[] = [];
  for (const g of waveSpec(n, seed)) {
    if (g.kind === 'turret') {
      for (let i = 0; i < g.count; i++) plan.push({ t: 600 + i * 250, portal: i, kind: 'turret' });
    } else {
      for (let i = 0; i < g.count; i++) mobile.push(g.kind);
    }
  }
  for (let i = mobile.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [mobile[i], mobile[j]] = [mobile[j]!, mobile[i]!];
  }
  let i = 0;
  while (i < mobile.length) {
    const size = Math.min(mobile.length - i, 1 + Math.floor(rand() * 4));
    const portal = Math.floor(rand() * portals);
    const t = 800 + Math.floor(rand() * span);
    for (let k = 0; k < size; k++) plan.push({ t: t + k * 160, portal, kind: mobile[i + k]! });
    i += size;
  }
  return plan.sort((a, b) => a.t - b.t);
}
