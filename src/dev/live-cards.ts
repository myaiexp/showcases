// Card check page: caps how many cards stay mounted by cleaning up the oldest
import type { Cleanup } from '../types.ts';

/**
 * Mounted cards and their cleanups, in mount order. With a cap, `makeRoom()` runs the
 * oldest cleanups before the next mount, so a data-heavy or WebGL gallery can be checked
 * in one page without the browser holding every card at once.
 */
export class LiveCards<K> {
  readonly #live = new Map<K, Cleanup>();
  readonly #keep: number | null;
  readonly #onThrow: (key: K, err: unknown) => void;

  /** `keep: null` keeps every card mounted until `releaseAll()`. */
  constructor(keep: number | null, onThrow: (key: K, err: unknown) => void) {
    this.#keep = keep;
    this.#onThrow = onThrow;
  }

  get size(): number {
    return this.#live.size;
  }

  add(key: K, cleanup: Cleanup): void {
    this.#live.set(key, cleanup);
  }

  /** Cleans up the oldest cards until one more fits under the cap; returns the ones released. */
  makeRoom(): K[] {
    if (this.#keep === null) return [];
    const released: K[] = [];
    for (const key of this.#live.keys()) {
      if (this.#live.size < this.#keep) break;
      this.#release(key);
      released.push(key);
    }
    return released;
  }

  /** Cleans up every card still mounted, oldest first. */
  releaseAll(): K[] {
    const keys = [...this.#live.keys()];
    for (const key of keys) this.#release(key);
    return keys;
  }

  #release(key: K): void {
    const cleanup = this.#live.get(key);
    this.#live.delete(key);
    try {
      cleanup?.();
    } catch (err) {
      this.#onThrow(key, err);
    }
  }
}
