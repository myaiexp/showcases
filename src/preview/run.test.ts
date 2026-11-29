// @vitest-environment happy-dom
// runExample: abort before and during a mount, late cleanups, and the error boundary

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Cleanup, Mount, MountContext } from '../types.ts';
import { runExample } from './run.ts';

/** A promise with its resolve/reject handles, to hold a load or mount pending. */
function deferred<T>(): { promise: Promise<T>; resolve: (v: T) => void; reject: (e: unknown) => void } {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

let stage: HTMLElement;
let errors: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  stage = document.createElement('div');
  document.body.append(stage);
  errors = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  stage.remove();
  vi.restoreAllMocks();
});

describe('runExample', () => {
  it('mounts into its own container and passes the preview flag and an abort signal', async () => {
    let seen: { el: HTMLElement; ctx: MountContext } | undefined;
    const mount: Mount = (el, ctx) => {
      seen = { el, ctx };
      return () => {};
    };
    const run = runExample(stage, 'pkg/demo', () => Promise.resolve(mount), true);
    await run.ready;

    const el = stage.querySelector<HTMLElement>('.sc-mount');
    expect(seen?.el).toBe(el);
    expect(el?.dataset['example']).toBe('pkg/demo');
    expect(seen?.ctx.preview).toBe(true);
    expect(seen?.ctx.signal.aborted).toBe(false);

    run.stop();
    expect(seen?.ctx.signal.aborted).toBe(true);
    expect(stage.querySelector('.sc-mount')).toBeNull();
  });

  it('runs a finished mount’s cleanup once on stop, and stop twice is harmless', async () => {
    const cleanup = vi.fn<Cleanup>();
    const run = runExample(stage, 'pkg/demo', () => Promise.resolve(() => cleanup), false);
    await run.ready;
    expect(cleanup).not.toHaveBeenCalled();

    run.stop();
    run.stop();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('never calls mount when stopped while load() is pending', async () => {
    const load = deferred<Mount>();
    const mount = vi.fn<Mount>(() => () => {});
    const run = runExample(stage, 'pkg/demo', () => load.promise, true);

    run.stop();
    load.resolve(mount);
    await run.ready;

    expect(mount).not.toHaveBeenCalled();
    expect(stage.childElementCount).toBe(0);
  });

  it('runs the cleanup of a mount that resolves after stop()', async () => {
    const pending = deferred<Cleanup>();
    const cleanup = vi.fn<Cleanup>();
    const run = runExample(stage, 'pkg/demo', () => Promise.resolve(() => pending.promise), true);
    // Let load() resolve and mount() start.
    await Promise.resolve();
    await Promise.resolve();

    run.stop();
    expect(cleanup).not.toHaveBeenCalled();
    pending.resolve(cleanup);
    await run.ready;

    expect(cleanup).toHaveBeenCalledTimes(1);
    run.stop();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('shows a rejected mount’s error in its container, and ready still resolves', async () => {
    const run = runExample(stage, 'pkg/demo', () => Promise.resolve(() => Promise.reject(new Error('no WebGL'))), true);
    await expect(run.ready).resolves.toBeUndefined();

    const box = stage.querySelector('.sc-mount .sc-example-error');
    expect(box?.textContent).toContain('no WebGL');
    expect(errors).toHaveBeenCalledWith('Example pkg/demo failed', expect.any(Error));
  });

  it('shows a synchronously thrown mount error and a failed load the same way', async () => {
    const thrown = runExample(
      stage,
      'pkg/throws',
      () =>
        Promise.resolve(() => {
          throw new Error('bad option');
        }),
      true,
    );
    const failedLoad = runExample(stage, 'pkg/missing', () => Promise.reject(new Error('chunk 404')), true);
    await Promise.all([thrown.ready, failedLoad.ready]);

    const boxes = [...stage.querySelectorAll('.sc-example-error')].map((b) => b.textContent);
    expect(boxes).toEqual([expect.stringContaining('bad option'), expect.stringContaining('chunk 404')]);
  });

  it('renders and logs nothing for a mount that rejects after stop()', async () => {
    const pending = deferred<Cleanup>();
    let el: HTMLElement | undefined;
    const run = runExample(
      stage,
      'pkg/demo',
      () =>
        Promise.resolve((target: HTMLElement) => {
          el = target;
          return pending.promise;
        }),
      true,
    );
    await Promise.resolve();
    await Promise.resolve();

    run.stop();
    pending.reject(new Error('aborted'));
    await run.ready;

    expect(el?.childElementCount).toBe(0);
    expect(stage.childElementCount).toBe(0);
    expect(errors).not.toHaveBeenCalled();
  });

  it('keeps going when a cleanup throws, and logs it', async () => {
    const run = runExample(
      stage,
      'pkg/demo',
      () =>
        Promise.resolve(() => () => {
          throw new Error('dispose failed');
        }),
      true,
    );
    await run.ready;

    expect(() => run.stop()).not.toThrow();
    expect(stage.childElementCount).toBe(0);
    expect(errors).toHaveBeenCalledWith('Example pkg/demo cleanup failed', expect.any(Error));
  });
});
