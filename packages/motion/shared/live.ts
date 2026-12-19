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
export type LiveMotion = Pick<typeof Motion, 'animate' | 'animateLayout' | 'scopeMotion' | 'flushLayoutSnapshots'>;

export interface Slot {
  /** `animate(...)` run outside any scope; the result replaces (and stops) this slot's animation. */
  animate: LiveMotion['animate'];
  /**
   * `animateLayout(...)` run outside any scope. Chain `.shared(...)` on it synchronously. Unlike `animate`, a
   * newer layout on the slot does not stop this one: Motion hands each element over to the newer animation.
   */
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
  /**
   * Stops every animation (and any that arrive later), clears timers, runs onDispose callbacks, then removes
   * the layout-animated elements under every root passed to `layout(root, …)` in one instant layout update,
   * so Motion releases their nodes. Pass the piece's root as the first argument of every `layout` call, and
   * remove a layout-animated element only inside a layout update: one removed outside stays held by Motion.
   */
  kill(): void;
  /** Stored animations plus ones still on their way; for tests. */
  readonly size: number;
}

/**
 * Set this attribute on an element while it is taken out of layout animations by removing its `data-layout`
 * (a row held by a drag), and remove it when the attribute goes back: kill() can then still find and release it.
 */
export const LIFTED = 'data-layout-lifted';
const HELD = `[data-layout], [data-layout-id], [${LIFTED}]`;

export function createLive(M: LiveMotion = Motion, onError: (err: unknown) => void = console.error): Live {
  // A private scope whose only use is ignore(): it runs a function with no active scope, so a
  // gesture callback's scope does not collect what the function starts.
  const outside = M.scopeMotion(() => undefined);
  const current = new Map<string, Controls>();
  const pending = new Map<string, symbol>();
  const timers = new Set<number>();
  const disposers: (() => void)[] = [];
  const layoutRoots = new Set<Element>();
  let dead = false;

  // `interrupt` is false for layout animations: Motion already hands an interrupted layout animation over to the
  // next one node by node, and stopping the superseded group afterwards freezes whatever node it still owns
  // part-way (seen: a filmstrip thumbnail left at translate3d(0, 65px) after a drag crossed two slots quickly).
  const store = (key: string, c: Controls, interrupt = true): void => {
    if (dead) return c.stop();
    const prev = current.get(key);
    // Re-tracking what the slot already holds (a replayed timeline) must not add another finished handler.
    if (prev === c) return;
    if (prev && interrupt) prev.stop();
    pending.delete(key);
    current.set(key, c);
    const drop = (): void => {
      if (current.get(key) === c) current.delete(key);
    };
    c.finished.then(drop, drop);
  };

  const later = (key: string, p: Thenable<Controls | undefined>, interrupt = true): void => {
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
        if (dead || (!mine && interrupt)) c.stop();
        else if (mine) store(key, c, interrupt);
      },
      (err) => {
        settle();
        if (!dead) onError(err);
      },
    );
  };

  // nodeType, not instanceof: an iframe piece's elements come from another realm.
  const isElement = (x: unknown): x is Element => (x as Node | null)?.nodeType === 1;

  // animateLayout() mounts a projection node for every [data-layout] / [data-layout-id] element it sees, on
  // a page-wide root, and only a later layout update that removes the element unmounts it. A piece that
  // unmounts would leave every such element reachable from that root (measured: 66 per photo-library card).
  // So kill() runs one last, instant update per layout root that removes them, and Motion drops their nodes.
  const releaseLayout = (): void => {
    const roots = [...layoutRoots].filter((r) => ![...layoutRoots].some((o) => o !== r && o.contains(r)));
    layoutRoots.clear();
    for (const root of roots) {
      const adopted = [...root.querySelectorAll(HELD)];
      if (root.matches(HELD)) adopted.push(root);
      // A lifted element (out of layout during a drag) gets its attribute back, so the update tracks and drops it.
      for (const e of adopted) if (e.hasAttribute(LIFTED)) e.setAttribute('data-layout', '');
      if (!adopted.length) continue;
      const builder = outside.ignore(() =>
        (M.animateLayout as (...a: unknown[]) => Thenable<Controls>)(root, () => adopted.forEach((e) => e.remove()), { duration: 0 }),
      );
      builder.then(() => undefined, onError);
    }
    // Builders normally run on a microtask, when the piece's own cleanup has already emptied its DOM and the
    // builder would find nothing to release. Flushing runs them now, while the elements are still in place.
    if (roots.length) M.flushLayoutSnapshots();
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
      if (isElement(args[0])) layoutRoots.add(args[0]);
      const builder = outside.ignore(() => (M.animateLayout as (...a: unknown[]) => Thenable<Controls>)(...args));
      later(key, builder, false);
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
      // Before the dispose callbacks, which may clear the piece's DOM.
      releaseLayout();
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
