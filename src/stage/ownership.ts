// What a stage's `own(thing)` does: hold library objects and free them on dispose
import type { Lifecycle } from './lifecycle.ts';

export interface Ownership<T> {
  /** Frees `thing` on dispose and returns it. */
  own<U extends T>(thing: U): U;
  /** Takes `thing` off the list without freeing it; false if it was not on it. */
  forget(thing: T): boolean;
  /** Frees `thing` now, for an example that rebuilds one; false if it was not owned. */
  release(thing: T): boolean;
  has(thing: T): boolean;
}

/**
 * On dispose, frees each owned thing with `free`, newest first, then runs `after` (usually
 * "remove the stage's DOM"). A throw goes to the lifecycle's `onError` and the rest still run.
 *
 * Create it before registering any other `onDispose`: cleanups run last registered first, so
 * the example's own cleanups then run while the owned things are still alive.
 */
export function createOwnership<T>(life: Lifecycle, free: (thing: T) => void, after?: () => void): Ownership<T> {
  const owned = new Set<T>();
  let draining = false;

  // onDispose runs its callback at once on a disposed lifecycle, inside the lifecycle's own
  // error report. Both callers below run after dispose, so each free is guarded by itself.
  const freeAll = (): void => {
    const things = [...owned].reverse();
    owned.clear();
    for (const thing of things) life.onDispose(() => free(thing));
  };
  life.onDispose(() => {
    freeAll();
    if (after) life.onDispose(after);
  });

  return {
    own(thing) {
      owned.add(thing);
      // A mount that awaited can get here after unmount. Its synchronous setup still has to run
      // on a live object, so late things are freed together on the next microtask.
      if (life.disposed && !draining) {
        draining = true;
        queueMicrotask(() => {
          draining = false;
          freeAll();
        });
      }
      return thing;
    },
    forget: (thing) => owned.delete(thing),
    release(thing) {
      if (!owned.delete(thing)) return false;
      free(thing);
      return true;
    },
    has: (thing) => owned.has(thing),
  };
}
