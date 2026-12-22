// Tests for createOwnership: freeing order, late registration, forget and release
import { describe, expect, it, vi } from 'vitest';
import { createLifecycle } from './lifecycle.ts';
import { createOwnership } from './ownership.ts';

function setup(onError?: (err: unknown, what: string) => void) {
  const log: string[] = [];
  const life = createLifecycle({ label: 'test', onError });
  const owned = createOwnership<{ name: string }>(
    life,
    (thing) => {
      if (thing.name === 'bad') throw new Error('bad free');
      log.push(thing.name);
    },
    () => log.push('after'),
  );
  return { life, owned, log };
}

describe('createOwnership', () => {
  it('returns the thing and frees newest first, after every other cleanup, then runs after', () => {
    const { life, owned, log } = setup();
    const a = { name: 'a' };
    expect(owned.own(a)).toBe(a);
    owned.own({ name: 'b' });
    life.onDispose(() => log.push('cleanup'));
    life.dispose();
    expect(log).toEqual(['cleanup', 'b', 'a', 'after']);
  });

  it('reports a throwing free through the lifecycle and still frees the rest', () => {
    const onError = vi.fn();
    const { life, owned, log } = setup(onError);
    owned.own({ name: 'a' });
    owned.own({ name: 'bad' });
    life.dispose();
    expect(log).toEqual(['a', 'after']);
    expect(onError).toHaveBeenCalledExactlyOnceWith(expect.any(Error), 'cleanup');
  });

  it('frees things owned after dispose once the current synchronous setup is done, newest first', async () => {
    const { life, owned, log } = setup();
    life.dispose();
    owned.own({ name: 'late-1' });
    owned.own({ name: 'late-2' });
    expect(log).toEqual(['after']);
    await Promise.resolve();
    expect(log).toEqual(['after', 'late-2', 'late-1']);
    owned.own({ name: 'later' });
    await Promise.resolve();
    expect(log.at(-1)).toBe('later');
  });

  it('frees a thing owned twice only once', () => {
    const { life, owned, log } = setup();
    const a = { name: 'a' };
    owned.own(a);
    owned.own(a);
    life.dispose();
    expect(log).toEqual(['a', 'after']);
  });

  it('forget leaves the thing alive; release frees it now; neither is freed again', () => {
    const { life, owned, log } = setup();
    const a = owned.own({ name: 'a' });
    const b = owned.own({ name: 'b' });
    expect(owned.has(a)).toBe(true);
    expect(owned.forget(a)).toBe(true);
    expect(owned.forget(a)).toBe(false);
    expect(owned.release(b)).toBe(true);
    expect(owned.release(b)).toBe(false);
    expect(owned.has(b)).toBe(false);
    expect(log).toEqual(['b']);
    life.dispose();
    expect(log).toEqual(['b', 'after']);
  });
});
