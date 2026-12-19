// The attract → play → over state machine every showcase game runs
import { defaultStore, readBest, writeBest, type ScoreStore } from './best.ts';

export type Phase = 'attract' | 'play' | 'over';

export interface Flow {
  readonly phase: Phase;
  /** True while the autopilot plays: every phase but 'play'. */
  readonly auto: boolean;
  readonly preview: boolean;
  /** Best human score so far (null in a card, or before any). */
  readonly best: number | null;
  /** Calls `fn` with each phase entered (and 'attract' again for every new autopilot round). */
  on(fn: (phase: Phase) => void): () => void;
  /** From 'attract' or 'over', starts a human run. A no-op in a card. */
  play(): void;
  /** Ends the current run with `score`. */
  over(score: number): { best: number | null; isNew: boolean };
  /** Back to the attract loop. */
  attract(): void;
}

export interface FlowOptions {
  slug: string;
  preview: boolean;
  /** Where bests live; defaults to localStorage in the full view, and is never used in a card. */
  storage?: ScoreStore | null;
}

/**
 * A card is the autopilot forever and never touches storage. In the full view only a human run
 * (after play()) records a best; an autopilot round that ends just starts the next one.
 */
export function createFlow(o: FlowOptions): Flow {
  const store = o.preview ? null : o.storage === undefined ? defaultStore() : o.storage;
  let phase: Phase = 'attract';
  let best = store ? readBest(o.slug, store) : null;
  const listeners = new Set<(p: Phase) => void>();
  const enter = (p: Phase): void => {
    phase = p;
    for (const fn of [...listeners]) fn(p);
  };

  return {
    get phase() {
      return phase;
    },
    get auto() {
      return phase !== 'play';
    },
    preview: o.preview,
    get best() {
      return best;
    },
    on(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    play() {
      if (o.preview || phase === 'play') return;
      enter('play');
    },
    over(score) {
      if (phase !== 'play') {
        enter('attract');
        return { best: null, isNew: false };
      }
      const isNew = store ? writeBest(o.slug, score, store) : best == null || score > best;
      if (isNew) best = score;
      enter('over');
      return { best, isNew };
    },
    attract() {
      enter('attract');
    },
  };
}
