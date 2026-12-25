// Library-agnostic stage lifecycle: timers, waits, frames, scripts, disposal
//
// Every package's shared/stage.ts composes this and adds only its library-specific parts
// (own(), say(), ghosts, loop wrappers). Gallery cards mount and unmount as the reader
// scrolls, so anything a stage starts must stop on dispose; this is the one place that
// guarantees it. Design: docs/plans/2026-11-29-shared-stage-core-design.md.

/** What `wait()` rejects with once the stage is disposed. Compare with `===` or `isStopped`. */
export const STOPPED: unique symbol = Symbol('stage disposed');

export function isStopped(err: unknown): err is typeof STOPPED {
  return err === STOPPED;
}

export interface LifecycleOptions {
  /** Prefix for logged errors, e.g. 'cosmos.gl'. */
  label: string;
  /** Usually ctx.signal: its abort disposes the lifecycle. */
  parent?: AbortSignal;
  /**
   * Gets every error thrown by a timer, frame, script or cleanup, with which one it was
   * ('timer' | 'frame' | 'script' | 'cleanup'). Default: console.error(`${label}: ${what} failed`).
   */
  onError?: (err: unknown, what: string) => void;
}

export interface Lifecycle {
  /** Aborts on dispose: pass it to fetch, loaders and addEventListener. */
  readonly signal: AbortSignal;
  readonly disposed: boolean;
  /** Calls `fn(i)` every `ms` (i counts from 0) until disposed. Returns a cancel. */
  every(ms: number, fn: (i: number) => void): () => void;
  /** Calls `fn` once after `ms` unless disposed first. Returns a cancel. */
  after(ms: number, fn: () => void): () => void;
  /** Resolves after `ms`; rejects STOPPED on dispose, or at once if already disposed. */
  wait(ms: number): Promise<void>;
  /**
   * Calls `fn(t, dt)` every animation frame: `t` the rAF time in ms, `dt` the seconds since
   * the previous frame (0 on the first). A throw stops this loop. Returns a cancel.
   * `t` is never earlier than this call, so `t - start` is never negative for a `start` read before it.
   */
  frame(fn: (t: number, dt: number) => void): () => void;
  /** Runs a script that may `await wait()`; STOPPED and errors after dispose are silent. */
  play(script: () => unknown): void;
  /** Runs `fn` on dispose, last registered first; at once if already disposed. */
  onDispose(fn: () => void): void;
  /** Stops everything, then runs the onDispose callbacks. Safe to call twice. */
  dispose(): void;
}

export function createLifecycle(opts: LifecycleOptions): Lifecycle {
  const abort = new AbortController();
  const report =
    opts.onError ?? ((err: unknown, what: string) => console.error(`${opts.label}: ${what} failed`, err));
  const timeouts = new Set<ReturnType<typeof setTimeout>>();
  const intervals = new Set<ReturnType<typeof setInterval>>();
  const frames = new Map<object, number>();
  const waiters = new Set<(reason: unknown) => void>();
  const cleanups: (() => void)[] = [];
  const noop = (): void => {};

  const guarded = (what: string, fn: () => void): void => {
    try {
      fn();
    } catch (err) {
      report(err, what);
    }
  };

  const life: Lifecycle = {
    signal: abort.signal,
    get disposed() {
      return abort.signal.aborted;
    },
    every(ms, fn) {
      if (life.disposed) return noop;
      let i = 0;
      const id = setInterval(() => {
        if (!life.disposed) guarded('timer', () => fn(i++));
      }, ms);
      intervals.add(id);
      return () => {
        clearInterval(id);
        intervals.delete(id);
      };
    },
    after(ms, fn) {
      if (life.disposed) return noop;
      const id = setTimeout(() => {
        timeouts.delete(id);
        if (!life.disposed) guarded('timer', fn);
      }, ms);
      timeouts.add(id);
      return () => {
        clearTimeout(id);
        timeouts.delete(id);
      };
    },
    wait(ms) {
      return new Promise<void>((resolve, reject) => {
        if (life.disposed) {
          reject(STOPPED);
          return;
        }
        const id = setTimeout(() => {
          timeouts.delete(id);
          waiters.delete(reject);
          resolve();
        }, ms);
        timeouts.add(id);
        waiters.add(reject);
      });
    },
    frame(fn) {
      if (life.disposed) return noop;
      const key = {};
      let last: number | undefined;
      // rAF passes the time its frame began, which can be before this call when the page is busy.
      const from = performance.now();
      const tick = (began: number): void => {
        if (life.disposed) return;
        const t = Math.max(from, began);
        const dt = last === undefined ? 0 : (t - last) / 1000;
        last = t;
        try {
          fn(t, dt);
        } catch (err) {
          frames.delete(key);
          report(err, 'frame');
          return;
        }
        if (frames.has(key)) frames.set(key, requestAnimationFrame(tick));
      };
      frames.set(key, requestAnimationFrame(tick));
      return () => {
        const id = frames.get(key);
        if (id !== undefined) cancelAnimationFrame(id);
        frames.delete(key);
      };
    },
    play(script) {
      const fail = (err: unknown): void => {
        if (isStopped(err) || life.disposed) return;
        report(err, 'script');
      };
      try {
        Promise.resolve(script()).catch(fail);
      } catch (err) {
        fail(err);
      }
    },
    onDispose(fn) {
      if (life.disposed) guarded('cleanup', fn);
      else cleanups.push(fn);
    },
    dispose() {
      if (life.disposed) return;
      abort.abort();
      for (const id of timeouts) clearTimeout(id);
      for (const id of intervals) clearInterval(id);
      for (const id of frames.values()) cancelAnimationFrame(id);
      timeouts.clear();
      intervals.clear();
      frames.clear();
      for (const reject of waiters) reject(STOPPED);
      waiters.clear();
      while (cleanups.length > 0) guarded('cleanup', cleanups.pop()!);
    },
  };

  if (opts.parent) {
    // An already-aborted parent (a mount that awaited before creating its stage) disposes on
    // the next microtask, not here: the stage's synchronous setup still has to run, and its
    // teardown (an onDispose that reads the stage object, an abort listener added after
    // creation) only works once that setup exists. It is the same as an abort one tick later.
    if (opts.parent.aborted) queueMicrotask(() => life.dispose());
    else opts.parent.addEventListener('abort', () => life.dispose(), { once: true, signal: abort.signal });
  }
  return life;
}
