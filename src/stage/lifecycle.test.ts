// @vitest-environment happy-dom
// Tests for the shared stage lifecycle: timers, waits, frames, scripts and disposal
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLifecycle, isStopped, STOPPED } from './lifecycle.ts';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const quiet = () => createLifecycle({ label: 'test', onError: vi.fn() });

describe('every / after', () => {
  it('every passes a tick count and stops on dispose', () => {
    const life = quiet();
    const seen: number[] = [];
    life.every(100, (i) => seen.push(i));
    vi.advanceTimersByTime(350);
    expect(seen).toEqual([0, 1, 2]);
    life.dispose();
    vi.advanceTimersByTime(500);
    expect(seen).toEqual([0, 1, 2]);
  });

  it('the returned cancel stops a timer', () => {
    const life = quiet();
    const fn = vi.fn();
    const cancel = life.every(100, fn);
    vi.advanceTimersByTime(100);
    cancel();
    vi.advanceTimersByTime(500);
    expect(fn).toHaveBeenCalledTimes(1);
    const late = vi.fn();
    life.after(50, late)();
    vi.advanceTimersByTime(100);
    expect(late).not.toHaveBeenCalled();
  });

  it('timers registered after dispose never run and cancel is a no-op', () => {
    const life = quiet();
    life.dispose();
    const fn = vi.fn();
    const cancelEvery = life.every(10, fn);
    const cancelAfter = life.after(10, fn);
    vi.advanceTimersByTime(100);
    expect(fn).not.toHaveBeenCalled();
    expect(() => {
      cancelEvery();
      cancelAfter();
    }).not.toThrow();
  });

  it('a callback disposed in the same tick it fires is not called', () => {
    const life = quiet();
    const fn = vi.fn();
    // Both fire at 100 ms; the first one disposes, so the second must see it.
    life.after(100, () => life.dispose());
    life.every(100, fn);
    vi.advanceTimersByTime(100);
    expect(fn).not.toHaveBeenCalled();
  });

  it('a throwing callback is reported and the interval keeps running', () => {
    const onError = vi.fn();
    const life = createLifecycle({ label: 'test', onError });
    const err = new Error('boom');
    let calls = 0;
    life.every(100, () => {
      calls++;
      throw err;
    });
    vi.advanceTimersByTime(300);
    expect(calls).toBe(3);
    expect(onError).toHaveBeenCalledWith(err, 'timer');
  });

  it('without onError, errors go to console.error with the label', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const life = createLifecycle({ label: 'my-lib' });
    const err = new Error('x');
    life.after(10, () => {
      throw err;
    });
    vi.advanceTimersByTime(10);
    expect(spy).toHaveBeenCalledWith('my-lib: timer failed', err);
  });
});

describe('wait', () => {
  it('resolves after the delay', async () => {
    const life = quiet();
    const done = vi.fn();
    void life.wait(100).then(done);
    await vi.advanceTimersByTimeAsync(99);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toHaveBeenCalled();
  });

  it('rejects STOPPED when disposed while pending', async () => {
    const life = quiet();
    const p = life.wait(1000);
    life.dispose();
    await expect(p).rejects.toBe(STOPPED);
  });

  it('rejects STOPPED at once after dispose', async () => {
    const life = quiet();
    life.dispose();
    await expect(life.wait(10)).rejects.toBe(STOPPED);
  });

  it('a settled wait is not rejected again by dispose', async () => {
    const life = quiet();
    const p = life.wait(10);
    await vi.advanceTimersByTimeAsync(10);
    await expect(p).resolves.toBeUndefined();
    expect(() => life.dispose()).not.toThrow();
  });
});

describe('frame', () => {
  // A hand-driven rAF, so frame timestamps are exact.
  let queued = new Map<number, FrameRequestCallback>();
  let next = 1;
  beforeEach(() => {
    queued = new Map();
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      queued.set(next, cb);
      return next++;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => queued.delete(id));
    vi.spyOn(performance, 'now').mockReturnValue(0);
  });
  afterEach(() => vi.unstubAllGlobals());
  const tick = (t: number): void => {
    const due = [...queued.values()];
    queued.clear();
    for (const cb of due) cb(t);
  };

  it('passes t in ms and unclamped dt in seconds', () => {
    const life = quiet();
    const seen: [number, number][] = [];
    life.frame((t, dt) => seen.push([t, dt]));
    tick(1000);
    tick(1016);
    tick(3016);
    expect(seen).toEqual([
      [1000, 0],
      [1016, 0.016],
      [3016, 2],
    ]);
  });

  it('a throw stops that loop and reports once', () => {
    const onError = vi.fn();
    const life = createLifecycle({ label: 'test', onError });
    const fn = vi.fn(() => {
      throw new Error('frame');
    });
    life.frame(fn);
    tick(0);
    tick(16);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0]![1]).toBe('frame');
  });

  it('never passes a time from before frame() was called, though the running frame may have begun earlier', () => {
    vi.spyOn(performance, 'now').mockReturnValue(100);
    const life = quiet();
    const seen: number[][] = [];
    life.frame((t, dt) => seen.push([t, dt]));
    tick(90);
    tick(116);
    expect(seen).toEqual([[100, 0], [116, 0.016]]);
  });

  it('cancel and dispose both stop a loop', () => {
    const life = quiet();
    const a = vi.fn();
    const b = vi.fn();
    const cancel = life.frame(a);
    life.frame(b);
    tick(0);
    cancel();
    tick(16);
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(2);
    life.dispose();
    tick(32);
    expect(b).toHaveBeenCalledTimes(2);
    expect(queued.size).toBe(0);
  });
});

describe('play', () => {
  it('swallows STOPPED, swallows errors after dispose, reports errors before', async () => {
    const onError = vi.fn();
    const life = createLifecycle({ label: 'test', onError });
    const early = new Error('early');
    life.play(() => Promise.reject(early));
    life.play(async () => {
      await life.wait(1000);
    });
    life.play(async () => {
      await new Promise((r) => setTimeout(r, 500));
      throw new Error('late');
    });
    await vi.advanceTimersByTimeAsync(100);
    life.dispose();
    await vi.advanceTimersByTimeAsync(1000);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(early, 'script');
  });

  it('reports a synchronous throw', () => {
    const onError = vi.fn();
    const life = createLifecycle({ label: 'test', onError });
    const err = new Error('sync');
    life.play(() => {
      throw err;
    });
    expect(onError).toHaveBeenCalledWith(err, 'script');
  });
});

describe('onDispose / dispose', () => {
  it('runs callbacks last-in first-out, once, with state already disposed', () => {
    const life = quiet();
    const order: string[] = [];
    const states: boolean[] = [];
    life.onDispose(() => order.push('first'));
    life.onDispose(() => {
      order.push('second');
      states.push(life.disposed, life.signal.aborted);
    });
    life.dispose();
    life.dispose();
    expect(order).toEqual(['second', 'first']);
    expect(states).toEqual([true, true]);
  });

  it('a throwing callback is reported and the rest still run', () => {
    const onError = vi.fn();
    const life = createLifecycle({ label: 'test', onError });
    const ran = vi.fn();
    life.onDispose(ran);
    life.onDispose(() => {
      throw new Error('cleanup');
    });
    life.dispose();
    expect(ran).toHaveBeenCalled();
    expect(onError.mock.calls[0]![1]).toBe('cleanup');
  });

  it('a callback registered after dispose runs at once', () => {
    const life = quiet();
    life.dispose();
    const fn = vi.fn();
    life.onDispose(fn);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('a parent abort disposes', () => {
    const parent = new AbortController();
    const life = createLifecycle({ label: 'test', parent: parent.signal });
    expect(life.disposed).toBe(false);
    parent.abort();
    expect(life.disposed).toBe(true);
  });

  it('an already-aborted parent disposes on the next microtask, after synchronous setup', async () => {
    const parent = new AbortController();
    parent.abort();
    const life = createLifecycle({ label: 'test', parent: parent.signal });
    // The stage finishes wiring first: a callback reading a later const, and an abort
    // listener added after creation, both see the dispose as if the abort came a tick later.
    expect(life.disposed).toBe(false);
    const order: string[] = [];
    life.onDispose(() => order.push(`cleanup reads ${stage.name}`));
    const stage = { name: 'stage' };
    life.signal.addEventListener('abort', () => order.push('abort listener'));
    await Promise.resolve();
    expect(life.disposed).toBe(true);
    expect(order).toEqual(['abort listener', 'cleanup reads stage']);
  });

  it('a parent aborted during an await after creation leaves it disposed', async () => {
    const parent = new AbortController();
    const life = createLifecycle({ label: 'test', parent: parent.signal });
    const cleanup = vi.fn();
    life.onDispose(cleanup);
    const pause = Promise.resolve().then(() => parent.abort());
    await pause;
    expect(life.disposed).toBe(true);
    expect(cleanup).toHaveBeenCalledTimes(1);
  });
});

describe('isStopped', () => {
  it('recognises only STOPPED', () => {
    expect(isStopped(STOPPED)).toBe(true);
    expect(isStopped(new Error('stopped'))).toBe(false);
    expect(isStopped(undefined)).toBe(false);
  });
});
