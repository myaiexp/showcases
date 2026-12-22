// Starting a page-wide worker: a worker that cannot start fails the boot and is terminated
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { bootWorker } from './boot-worker.ts';

class FakeWorker extends EventTarget {
  static made: FakeWorker[] = [];
  terminate = vi.fn();
  readonly url: string;
  constructor(url: string) {
    super();
    this.url = url;
    FakeWorker.made.push(this);
  }
}

beforeEach(() => {
  FakeWorker.made = [];
  vi.stubGlobal('Worker', FakeWorker);
});
afterEach(() => vi.unstubAllGlobals());

it('hands the worker to boot and leaves it running', async () => {
  const got = await bootWorker('/w.js', async (worker) => (worker as unknown as FakeWorker).url);
  expect(got).toBe('/w.js');
  expect(FakeWorker.made[0]!.terminate).not.toHaveBeenCalled();
});

it('terminates the worker when boot fails, and passes the error on', async () => {
  await expect(bootWorker('/w.js', () => Promise.reject(new Error('wasm 404')))).rejects.toThrow('wasm 404');
  expect(FakeWorker.made[0]!.terminate).toHaveBeenCalledTimes(1);
});

it('fails when the worker script does not load, though boot never settles', async () => {
  const booting = bootWorker('/w.js', () => new Promise<never>(() => {}));
  FakeWorker.made[0]!.dispatchEvent(new Event('error'));
  await expect(booting).rejects.toThrow('/w.js');
  expect(FakeWorker.made[0]!.terminate).toHaveBeenCalledTimes(1);
});

it('leaves a worker alone that reports an error after it has booted', async () => {
  await bootWorker('/w.js', async () => 'up');
  FakeWorker.made[0]!.dispatchEvent(new Event('error'));
  await Promise.resolve();
  expect(FakeWorker.made[0]!.terminate).not.toHaveBeenCalled();
});
