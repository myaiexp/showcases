// Named animation slots kept outside Motion scopes, so cleanup can stop them
import * as Motion from 'motion';

// Why not just a scopeMotion: a scope keeps an animation until its `finished` resolves, and an
// animation interrupted by a later one on the same value (or stop()ped) never resolves it, so a
// piece that runs for minutes would collect one entry per interruption. delay() in a scope never
// removes itself either. An animation's `state` can't be used to prune: a staggered group reports
// its first element's state and an unplayed timeline reads 'idle'. So each animation goes on a
// named slot instead: a slot holds at most one, the next one on it stops the last, and a slot
// empties when its animation finishes. Slots come from fixed names, item ids or pool indices, so
// the store is bounded by the piece's own structure. See docs/plans/2026-12-19-motion-showcases-design.md.

/** What a slot stores: anything with `stop()` and a `finished` promise. */
export interface Controls {
  stop(): void;
  finished: PromiseLike<unknown>;
}

type Thenable<T> = { then(resolve: (value: T) => void, reject?: (error: unknown) => void): unknown };

/** The parts of Motion the tracker calls: the page's by default, an iframe's for frame pieces. */
export type LiveMotion = Pick<typeof Motion, 'animate' | 'animateLayout' | 'scopeMotion'>;

export interface Slot {
  /** `animate(...)` run outside any scope; the result replaces (and stops) this slot's animation. */
  animate: LiveMotion['animate'];
  /** `animateLayout(...)` run outside any scope. Chain `.shared(...)` on it synchronously. */
  layout: LiveMotion['animateLayout'];
  /** Stores controls made elsewhere, or the controls a thenable resolves to (animateView). */
  track(controls: Controls | Thenable<Controls | undefined>): void;
}

export interface Live {
  /** The slot named `key`. Name the element and the values it animates: 'sheet:y', `card-${i}:tilt`. */
  slot(key: string): Slot;
  /** Calls `fn` once after `seconds`, unless killed first. Returns a cancel. */
  after(seconds: number, fn: () => void): () => void;
  /** Calls `fn` every `seconds` until killed. Returns a cancel. */
  every(seconds: number, fn: () => void): () => void;
  /** Runs `fn` on kill(), last registered first: effect cancels, cancelFrame, value.destroy(). */
  onDispose(fn: () => void): void;
  /** Stops every animation (and any that arrive later), clears timers, runs onDispose callbacks. */
  kill(): void;
  /** Stored animations plus ones still on their way; for tests. */
  readonly size: number;
}

export function createLive(M: LiveMotion = Motion, onError: (err: unknown) => void = console.error): Live {
  // A private scope whose only use is ignore(): it runs a function with no active scope, so a
  // gesture callback's scope does not collect what the function starts.
  const outside = M.scopeMotion(() => undefined);
  const current = new Map<string, Controls>();
  const pending = new Map<string, symbol>();
  const timers = new Set<number>();
  const disposers: (() => void)[] = [];
  let dead = false;

  const store = (key: string, c: Controls): void => {
    if (dead) return c.stop();
    const prev = current.get(key);
    if (prev && prev !== c) prev.stop();
    pending.delete(key);
    current.set(key, c);
    const drop = (): void => {
      if (current.get(key) === c) current.delete(key);
    };
    c.finished.then(drop, drop);
  };

  const later = (key: string, p: Thenable<Controls | undefined>): void => {
    const token = Symbol(key);
    pending.set(key, token);
    const settle = (): boolean => {
      const mine = pending.get(key) === token;
      if (mine) pending.delete(key);
      return mine;
    };
    p.then(
      (c) => {
        const mine = settle();
        if (!c) return;
        // Killed, or a newer animation took the slot while this one was on its way.
        if (dead || !mine) c.stop();
        else store(key, c);
      },
      (err) => {
        settle();
        if (!dead) onError(err);
      },
    );
  };

  const isThenable = (x: unknown): x is Thenable<Controls | undefined> =>
    typeof (x as { then?: unknown }).then === 'function' && typeof (x as { stop?: unknown }).stop !== 'function';

  const slot = (key: string): Slot => ({
    animate: ((...args: unknown[]) => {
      const c = outside.ignore(() => (M.animate as (...a: unknown[]) => Controls)(...args));
      store(key, c);
      return c;
    }) as LiveMotion['animate'],
    layout: ((...args: unknown[]) => {
      const builder = outside.ignore(() => (M.animateLayout as (...a: unknown[]) => Thenable<Controls>)(...args));
      later(key, builder);
      return builder;
    }) as LiveMotion['animateLayout'],
    track(c) {
      if (isThenable(c)) later(key, c);
      else store(key, c);
    },
  });

  const timer = (seconds: number, fn: () => void, repeat: boolean): (() => void) => {
    if (dead) return () => undefined;
    const run = (): void => {
      if (!repeat) timers.delete(id);
      if (dead) return;
      try {
        fn();
      } catch (err) {
        onError(err);
      }
    };
    const id = repeat ? window.setInterval(run, seconds * 1000) : window.setTimeout(run, seconds * 1000);
    timers.add(id);
    return () => {
      // Timeout and interval ids share one pool, so clearTimeout clears either.
      window.clearTimeout(id);
      timers.delete(id);
    };
  };

  return {
    slot,
    after: (seconds, fn) => timer(seconds, fn, false),
    every: (seconds, fn) => timer(seconds, fn, true),
    onDispose(fn) {
      if (dead) fn();
      else disposers.push(fn);
    },
    kill() {
      if (dead) return;
      dead = true;
      for (const id of timers) window.clearTimeout(id);
      timers.clear();
      for (const c of current.values()) c.stop();
      current.clear();
      pending.clear();
      for (let i = disposers.length - 1; i >= 0; i--) {
        try {
          disposers[i]!();
        } catch (err) {
          onError(err);
        }
      }
      disposers.length = 0;
      outside.cancel();
    },
    get size() {
      return current.size + pending.size;
    },
  };
}
