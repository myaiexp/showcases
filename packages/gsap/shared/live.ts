// Tracks a showcase's per-input animations so its cleanup can kill them
import type { gsap } from 'gsap';

export interface Live {
  /** Records a root animation (not one nested in a timeline) and returns it. */
  add<T extends gsap.core.Animation>(anim: T): T;
  /** Kills every animation still tracked. */
  kill(): void;
  /** How many are tracked; for tests. */
  readonly size: number;
}

/**
 * A `gsap.context` keeps every animation created inside it until `revert()`, finished or
 * not, so a showcase that runs for minutes creates its per-input tweens outside the context
 * and hands them here. A root animation that finished, was killed, or was fully overwritten
 * has no `parent` (the global timeline auto-removes it), so each `add` drops those first and
 * the set stays as small as what is actually running.
 */
export function createLive(): Live {
  const set = new Set<gsap.core.Animation>();
  return {
    add(anim) {
      for (const a of set) if (!a.parent) set.delete(a);
      set.add(anim);
      return anim;
    },
    kill() {
      for (const a of set) a.kill();
      set.clear();
    },
    get size() {
      return set.size;
    },
  };
}
