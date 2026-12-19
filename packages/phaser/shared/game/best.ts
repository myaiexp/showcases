// Per-game best scores in localStorage, for human runs in the full view only

export type ScoreStore = Pick<Storage, 'getItem' | 'setItem'>;

const keyOf = (slug: string): string => `showcases:phaser:${slug}`;

/** The default store: localStorage where it exists and can be touched, else null. */
export function defaultStore(): ScoreStore | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    // Some private modes throw on the property itself.
    return null;
  }
}

export function readBest(slug: string, store: ScoreStore | null = defaultStore()): number | null {
  try {
    const raw = store?.getItem(keyOf(slug));
    const n = raw == null ? NaN : Number(raw);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

/** Stores `score` if it beats the stored best; true when it did. */
export function writeBest(slug: string, score: number, store: ScoreStore | null = defaultStore()): boolean {
  const best = readBest(slug, store);
  if (best != null && score <= best) return false;
  try {
    store?.setItem(keyOf(slug), String(score));
  } catch {
    // Full or refused storage: the best is kept for this visit only.
  }
  return true;
}
