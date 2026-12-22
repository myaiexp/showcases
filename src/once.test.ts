// Loaders shared by a page: one load at a time, a failed one is retried
import { expect, it, vi } from 'vitest';
import { once, onceByKey } from './once.ts';

it('runs the load on first use and shares its result', async () => {
  const load = vi.fn(async () => ({ n: 1 }));
  const get = once(load);
  expect(load).not.toHaveBeenCalled();
  const [a, b] = await Promise.all([get(), get()]);
  expect(await get()).toBe(a);
  expect(b).toBe(a);
  expect(load).toHaveBeenCalledTimes(1);
});

it('fails every caller that was waiting, then loads again on the next call', async () => {
  const load = vi.fn<() => Promise<string>>().mockRejectedValueOnce(new Error('offline')).mockResolvedValue('ok');
  const get = once(load);
  const settled = await Promise.allSettled([get(), get()]);
  expect(settled.map((s) => s.status)).toEqual(['rejected', 'rejected']);
  expect(load).toHaveBeenCalledTimes(1);
  expect(await get()).toBe('ok');
  expect(await get()).toBe('ok');
  expect(load).toHaveBeenCalledTimes(2);
});

it('has forgotten the failure by the time a caller hears of it', async () => {
  const load = vi.fn<() => Promise<string>>().mockRejectedValueOnce(new Error('offline')).mockResolvedValue('ok');
  const get = once(load);
  expect(await get().catch(() => get())).toBe('ok');
});

it('retries when the load throws before returning a promise', async () => {
  let calls = 0;
  const get = once((): Promise<string> => {
    if (++calls === 1) throw new Error('no worker');
    return Promise.resolve('ok');
  });
  expect(() => get()).toThrow('no worker');
  expect(await get()).toBe('ok');
});

it('keeps keys apart: one failing leaves the others cached', async () => {
  const load = onceByKey();
  const good = vi.fn(async () => 'good');
  const bad = vi.fn<() => Promise<string>>().mockRejectedValueOnce(new Error('offline')).mockResolvedValue('back');
  expect(await load('a', good)).toBe('good');
  await expect(load('b', bad)).rejects.toThrow('offline');
  expect(await load('a', good)).toBe('good');
  expect(await load('b', bad)).toBe('back');
  expect(good).toHaveBeenCalledTimes(1);
  expect(bad).toHaveBeenCalledTimes(2);
});
